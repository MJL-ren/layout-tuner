// Prepare local assets for the current commit. Tagging and publishing stay explicit.
import {execFileSync} from 'node:child_process';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const run=(cmd,args)=>execFileSync(cmd,args,{cwd:root,windowsHide:true,encoding:'utf8'});
const git=(...args)=>run('git',args);
const commit=git('rev-parse','HEAD').trim();
if(git('status','--porcelain','--','LICENSE','CHANGELOG.md','index.html','skills/layout-tuner','demo')){
  throw Error('Commit the editor, demos, license and changelog before packaging.');
}
run(process.execPath,['tools/build.mjs','--check']);
const [log,editor,html]=await Promise.all(['CHANGELOG.md','skills/layout-tuner/assets/layout-tuner.js','index.html']
  .map(path=>readFile(new URL('../'+path,import.meta.url),'utf8')));
const [title,...notes]=(log.split(/^## /m,2)[1]||'').split('\n');
const version=title.match(/^(\d+\.\d+\.\d+) - \d{4}-\d{2}-\d{2}$/)?.[1];
if(!version||!notes.join('').trim()||!editor.includes("version:'"+version+"'")){
  throw Error('Match LayoutTuner.version to the newest CHANGELOG.md entry.');
}

const out=new URL('../dist/',import.meta.url);
await mkdir(out,{recursive:true});
git('archive','--format=zip','--prefix=layout-tuner/','--add-file=LICENSE',
  '--output=dist/layout-tuner-skill.zip',commit+':skills/layout-tuner');
await Promise.all([
  writeFile(new URL('index.html',out),html),
  writeFile(new URL('release-notes.md',out),notes.join('\n').trim()+'\n')
]);
console.log('Prepared v'+version+' from '+commit+' in dist/');
