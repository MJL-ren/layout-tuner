import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {copyFile,mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {serve,createLayoutHandler} from '../skills/layout-tuner/scripts/serve.mjs';

const {chromium}=createRequire(import.meta.url)('playwright');
const dir=await mkdtemp(join(tmpdir(),'layout-tuner-test-'));
const origin=process.cwd(),browser=await chromium.launch({headless:true});
const errors=[],servers=[];
const screen='fox-forest',route='/__layout-tuner/'+screen;
async function page(locale='en-US'){
  const p=await browser.newPage({locale,viewport:{width:1360,height:860}});
  p.setDefaultTimeout(4500);p.on('pageerror',e=>errors.push(e.message));return p;
}
const ready=p=>p.evaluate(()=>editor.ready);
const snapshot=p=>p.evaluate(()=>editor.export());
const click=(p,key)=>p.locator('[data-act="'+key+'"]').first().click();
const set=async(p,key,n)=>{
  const field=p.locator('[data-field="'+key+'"]');
  await field.fill(String(n));await field.press('Tab');
};
const finished=p=>p.locator('[data-act=projectSave]:enabled').waitFor();
const status=p=>p.locator('#projectStatus').textContent();
const read=async id=>JSON.parse(await readFile(join('ui-layouts',id+'.json'),'utf8'));
try{
  await copyFile(new URL('../index.html',import.meta.url),join(dir,'index.html'));
  process.chdir(dir);
  const {url,server}=await serve({pages:[screen,'daybook'],port:0});servers.push(server);
  const a=await page('ko-KR'),b=await page();
  await Promise.all([a.goto(url),b.goto(url)]);
  await Promise.all([ready(a),ready(b)]);
  assert.match(await status(a),/ui-layouts\/fox-forest\.json/);
  await set(a,'column-gap',22);
  await click(a,'clone');await a.locator('[data-lt=bag]').click();
  await set(a,'w',164);await set(a,'x',12);
  await assert.rejects(read(screen),{code:'ENOENT'});
  await click(a,'projectSave');await finished(a);
  assert.match(await status(a),/프로젝트 저장됨/);
  const data=await read(screen);
  assert.equal(data.active,'B');assert.equal(data.variants.A.actions.style['column-gap'],'22px');
  assert.equal(data.variants.B.bag.style.width,'164px');assert.equal(data.variants.B.bag.x,12);
  assert.deepEqual(data,await snapshot(a));
  await set(b,'column-gap',48);
  await click(b,'projectSave');await finished(b);
  assert.match(await status(b),/changed/);
  assert.deepEqual(await read(screen),data);
  await click(b,'projectSave');await finished(b);
  assert.deepEqual(await snapshot(b),data);
  await click(b,'files');await click(b,'recover');
  assert.equal((await snapshot(b)).variants.A.actions.style['column-gap'],'48px');
  await b.reload();await ready(b);assert.deepEqual(await snapshot(b),data);
  assert.equal(await b.locator('[data-lt=bag]').evaluate(el=>getComputedStyle(el).translate),'12px');
  await click(b,'files');await click(b,'recover');
  assert.equal((await snapshot(b)).variants.A.actions.style['column-gap'],'48px');
  await a.locator('[data-scene=app]').click();await ready(a);
  await set(a,'w',211);await click(a,'projectSave');await finished(a);
  assert.equal((await read('daybook')).variants.A.addTask.style.width,'211px');
  assert.deepEqual(await read(screen),data);
  await a.locator('[data-scene=hud]').click();await ready(a);
  assert.deepEqual(await snapshot(a),data);
  console.log('OK  Explicit local save, A/B, two profiles, stale save, recovery and screen isolation');

  const app=createLayoutHandler({pages:[screen]});
  const existing=createServer(async(req,res)=>{
    if(await app(req,res))return;
    res.end('app route');
  });
  servers.push(existing);existing.listen(0,'127.0.0.1');await once(existing,'listening');
  const base='http://127.0.0.1:'+existing.address().port;
  assert.equal(await (await fetch(base)).text(),'app route');
  const saved=await (await fetch(base+route)).json();
  assert.deepEqual(saved.snapshot,data);
  const put=(body,from=base)=>fetch(base+route,{method:'PUT',body:JSON.stringify(body),
    headers:{'Content-Type':'application/json',Origin:from,'X-Layout-Revision':saved.revision}});
  assert.equal((await put({...data,page:'daybook'})).status,400);
  assert.equal((await put({...data,variants:{A:{bad:{style:{left:'1px'}}},B:{}}})).status,400);
  assert.equal((await put(data,'https://example.org')).status,403);
  assert.equal((await fetch(base+'/__layout-tuner/other')).status,404);
  assert.equal((await fetch(url+'ui-layouts/fox-forest.json')).status,404);
  assert.equal((await put({...data,active:'A'})).status,200);
  assert.equal((await read(screen)).active,'A');
  await writeFile('ui-layouts/fox-forest.json','invalid data');
  assert.equal((await put(data)).status,500);
  assert.equal(await readFile('ui-layouts/fox-forest.json','utf8'),'invalid data');
  await a.reload();assert.equal(await ready(a),false);
  assert.match(await status(a),/읽지 못했어요/);
  console.log('OK  Existing Node routes, wrong origin, invalid data and unreadable project protection');

  const c=await page();
  await c.goto(new URL('./retrofit.html',import.meta.url).href);
  await c.evaluate(async()=>{
    window.edit.destroy();
    const current={format:'layout-tuner',page:'app',version:1,active:'A',variants:{A:{gold:{name:'Gold',x:7}},B:{}}};
    window.model={title:'Plan 1',layout:current};
    const root=document.querySelector('main');
    root.children[1].dataset.lt='gold';
    window.edit=LayoutTuner.mount(root,{id:'app',storage:false,selected:'gold',project:{
      path:'Plan 1',load:async()=>model.layout,save:async s=>{
        if(window.failSave)throw Error('offline');
        await new Promise(resolve=>window.finishSave=resolve);
        model.layout=s;
      }
    }});
    await edit.ready;
  });
  assert.equal(await c.locator('[data-field=x]').inputValue(),'7');
  await set(c,'x',18);await click(c,'projectSave');
  await set(c,'x',21);await c.evaluate(()=>finishSave());await finished(c);
  assert.deepEqual(await c.evaluate(()=>[model.title,model.layout.variants.A.gold.x,edit.export().variants.A.gold.x]),['Plan 1',18,21]);
  assert.match(await status(c),/Unsaved/);
  await c.evaluate(()=>window.failSave=true);await click(c,'projectSave');await finished(c);
  assert.match(await status(c),/failed/);
  assert.equal(await c.evaluate(()=>model.layout.variants.A.gold.x),18);
  console.log('OK  Host callbacks, pending edits and failed save');

  // A browser-backed file implements the real handle/write/close and IndexedDB path.
  // Only the native chooser is replaced. The static site has no project API.
  const d=await page();
  await d.route('**/__layout-tuner/*',route=>route.fulfill({status:404}));
  await d.addInitScript(()=>{
    window.showSaveFilePicker=async({suggestedName})=>{
      if(window.cancelPicker)throw new DOMException('cancel','AbortError');
      return (await navigator.storage.getDirectory()).getFileHandle(suggestedName,{create:true});
    };
  });
  await d.goto(url);await ready(d);await set(d,'column-gap',33);
  await d.evaluate(()=>window.cancelPicker=true);await click(d,'projectSave');await finished(d);
  assert.match(await status(d),/Unsaved/);
  await d.evaluate(()=>window.cancelPicker=false);await click(d,'projectSave');await finished(d);
  assert.match(await status(d),/File saved/);
  await d.evaluate(()=>localStorage.clear());await d.reload();await ready(d);
  assert.equal((await snapshot(d)).variants.A.actions.style['column-gap'],'33px');
  await set(d,'column-gap',40);await click(d,'projectSave');await finished(d);
  assert.equal(await d.evaluate(async()=>{
    const h=await (await navigator.storage.getDirectory()).getFileHandle('fox-forest.json');
    return JSON.parse(await (await h.getFile()).text()).variants.A.actions.style['column-gap'];
  }),'40px');
  await d.addInitScript(()=>{FileSystemHandle.prototype.queryPermission=async()=> 'prompt'});
  await d.reload();await ready(d);
  assert.match(await status(d),/Reconnect/);
  await click(d,'projectSave');await finished(d);assert.match(await status(d),/File saved/);
  console.log('OK  File write, cancellation, handle persistence, reload and permission reconnection');

  const e=await page();
  await e.addInitScript(()=>{window.showSaveFilePicker=undefined});
  await e.goto(pathToFileURL(join(dir,'index.html')).href);await ready(e);
  await set(e,'column-gap',31);
  const [download]=await Promise.all([e.waitForEvent('download'),click(e,'projectSave')]);
  assert.equal(download.suggestedFilename(),'fox-forest.json');
  assert.deepEqual(JSON.parse(await readFile(await download.path(),'utf8')),await snapshot(e));
  assert.doesNotMatch(await status(e),/Project saved|File saved/);
  console.log('OK  Standalone download with the expected filename and no false save');
  const blocked=await page();
  await blocked.addInitScript(()=>{window.showSaveFilePicker=async()=>{throw new DOMException('blocked','SecurityError')}});
  await blocked.goto(pathToFileURL(join(dir,'index.html')).href);await ready(blocked);
  await set(blocked,'column-gap',32);await click(blocked,'projectSave');await finished(blocked);
  assert.equal(await blocked.locator('[data-act=projectSave]').getAttribute('aria-label'),'Download JSON');
  assert.equal((await snapshot(blocked)).variants.A.actions.style['column-gap'],'32px');
  console.log('OK  Blocked file picker switches to download and keeps the draft');
  assert.deepEqual(errors,[]);
}finally{
  await browser.close();
  for(const server of servers)server.close();
  process.chdir(origin);
  await rm(dir,{recursive:true,force:true});
}
