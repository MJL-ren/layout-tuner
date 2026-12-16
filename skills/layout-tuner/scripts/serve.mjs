// Local development only. Import createLayoutHandler into a Node server or run this file.
import {createServer} from 'node:http';
import {createHash,randomUUID} from 'node:crypto';
import {existsSync,lstatSync,mkdirSync,readFileSync,renameSync,rmSync,writeFileSync} from 'node:fs';
import {readFile,realpath,stat} from 'node:fs/promises';
import {extname,isAbsolute,join,relative,resolve,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';

const prefix='/__layout-tuner/',limit=1024*1024;
const pageKey=/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,95}$/;
const local=req=>/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host||'')&&
  (!req.headers.origin||req.headers.origin==='http://'+req.headers.host)&&
  !['cross-site','same-site'].includes(req.headers['sec-fetch-site']);
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const validKey=k=>k.length>0&&k.length<=2048&&!Object.hasOwn(Object.prototype,k)&&!/[\u0000-\u001f]/.test(k);
function validChange([key,patch]){
  if(!validKey(key)||!record(patch)||typeof patch.name!=='string')return false;
  return Object.entries(patch).every(([field,v])=>{
    if(field==='style')return record(v)&&Object.entries(v).every(([name,value])=>
      /^([a-z][\w-]*|--[\w-]+)$/.test(name)&&typeof value==='string'&&value.trim()&&value.length<=500&&
      !/[{};\\]|\/\*|\b(?:url|image|image-set|src|paint|element|attr)\s*\(/i.test(value));
    if(['x','y','scale'].includes(field))return Number.isFinite(v)&&Math.abs(v)<=100000&&(field!=='scale'||v>=1&&v<=1000);
    if(['locked','hidden'].includes(field))return typeof v==='boolean';
    return ['name','text'].includes(field)&&typeof v==='string'&&v.length<=20000;
  });
}
function valid(data,id){
  return record(data)&&data.format==='layout-tuner'&&data.version===1&&data.page===id&&
    ['A','B'].includes(data.active)&&record(data.variants)&&Object.keys(data.variants).length===2&&
    ['A','B'].every(k=>record(data.variants[k])&&Object.entries(data.variants[k]).every(validChange));
}

function readCurrent(file,id){
  if(!existsSync(file))return {snapshot:null,revision:'new',updatedAt:null};
  const stat=lstatSync(file);
  if(!stat.isFile()||stat.size>limit)throw Error('Invalid layout file');
  const bytes=readFileSync(file),snapshot=JSON.parse(bytes.toString('utf8'));
  if(!valid(snapshot,id))throw Error('Wrong layout');
  return {snapshot,revision:createHash('sha256').update(bytes).digest('hex'),updatedAt:stat.mtimeMs};
}

// The caller configures every writable filename. No client-supplied paths.
export function createLayoutHandler({pages,dir='ui-layouts'}){
  if(!Array.isArray(pages)||!pages.length||pages.some(id=>typeof id!=='string'||!pageKey.test(id))||
    new Set(pages.map(id=>id.toLowerCase())).size!==pages.length)throw Error('Provide distinct screen IDs with --pages hud,settings');
  const folder=resolve(dir);
  return async function handle(req,res){
    if(!req.url.startsWith(prefix))return false;
    const send=(code,data={})=>{
      res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
      res.end(JSON.stringify(data));return true;
    };
    if(!local(req))return send(403);
    const id=req.url.slice(prefix.length);
    if(!pages.includes(id))return send(404);
    const file=join(folder,id+'.json'),path=relative(process.cwd(),file).split(sep).join('/');
    try{
      if(existsSync(folder)&&!lstatSync(folder).isDirectory())return send(403);
      if(req.method==='GET')return send(200,{path,...readCurrent(file,id)});
      if(req.method!=='PUT')return send(405);
      if(!req.headers.origin||!/^application\/json\b/i.test(req.headers['content-type']||''))return send(403);
      let size=0;const chunks=[];
      for await(const chunk of req){
        size+=chunk.length;
        if(size>limit)return send(413);
        chunks.push(chunk);
      }
      let data;
      try{data=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{return send(400)}
      if(!valid(data,id))return send(400);
      const bytes=JSON.stringify(data,null,2)+'\n';
      if(Buffer.byteLength(bytes)>limit)return send(413);
      // One synchronous compare and replace per explicit save, including competing tabs.
      mkdirSync(folder,{recursive:true});
      if(!lstatSync(folder).isDirectory())return send(403);
      if(req.headers['x-layout-revision']!==readCurrent(file,id).revision)return send(409);
      const temp=join(folder,'.'+randomUUID()+'.tmp');
      try{writeFileSync(temp,bytes,{flag:'wx'});renameSync(temp,file)}
      finally{rmSync(temp,{force:true})}
      const {revision,updatedAt}=readCurrent(file,id);
      return send(200,{path,revision,updatedAt});
    }catch{return send(500)}
  };
}

const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css',
  '.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp',
  '.gif':'image/gif','.ico':'image/x-icon','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.json':'application/json'};

export async function serve({pages,dir='ui-layouts',web,port=4173}){
  const handle=createLayoutHandler({pages,dir});
  // Without --web, only the self-contained index.html is public.
  const root=await realpath(web||'.');
  const inside=(base,file)=>{
    const rel=relative(base,file);
    return !isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep);
  };
  const publicPath=file=>inside(root,file)&&!inside(resolve(dir),file)&&
    !relative(root,file).split(sep).some(part=>part.startsWith('.'));
  const server=createServer(async(req,res)=>{
    const end=code=>{res.writeHead(code);res.end()};
    if(!local(req))return end(403);
    if(await handle(req,res))return;
    if(!['GET','HEAD'].includes(req.method))return end(405);
    try{
      const raw=req.url.split('?')[0],path=decodeURIComponent(raw);
      if(!path.startsWith('/')||path.includes('//')||/[\\:\0]/.test(path)||path.split('/').some(x=>x.startsWith('.')))return end(404);
      const name=path.slice(1)+(path.endsWith('/')?'index.html':'');
      if(!web&&name!=='index.html')return end(404);
      const file=await realpath(join(root,name));
      if(!publicPath(file))return end(404);
      if(web&&(await stat(file)).isDirectory()){
        if(path.endsWith('/')||!publicPath(await realpath(join(file,'index.html'))))return end(404);
        res.writeHead(307,{Location:raw+'/'+req.url.slice(raw.length)});return res.end();
      }
      const type=types[extname(file).toLowerCase()];
      if(!type)return end(404);
      const body=await readFile(file);
      res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
      res.end(req.method==='HEAD'?undefined:body);
    }catch{end(404)}
  });
  await new Promise((ok,fail)=>{server.once('error',fail);server.listen(port,'127.0.0.1',ok)});
  return {server,url:'http://127.0.0.1:'+server.address().port+'/'};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {values}=parseArgs({options:{pages:{type:'string'},web:{type:'string'},dir:{type:'string'},port:{type:'string'}}});
  const pages=values.pages?.split(','),dir=values.dir||'ui-layouts';
  const {url}=await serve({pages,web:values.web,dir,port:Number(values.port??4173)});
  console.log('Layout Tuner  '+url+'\nLayouts       '+resolve(dir)+'\nScreens       '+pages.join(', ')+'\nCtrl+C to stop');
}
