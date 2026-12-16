import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtemp,readFile,rm,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {serve} from '../skills/layout-tuner/scripts/serve.mjs';

const {chromium}=createRequire(import.meta.url)('playwright');
const web=fileURLToPath(new URL('../',import.meta.url));
const origin=process.cwd(),dir=await mkdtemp(join(tmpdir(),'layout-tuner-hud-'));
const browser=await chromium.launch({headless:true});
const servers=[],errors=[];
const wait=p=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done)))));
const view=async(url,width=1380,height=950)=>{
  const p=await browser.newPage({viewport:{width,height},locale:'ko-KR'});
  p.setDefaultTimeout(5000);
  p.on('pageerror',e=>errors.push(e.stack));
  await p.goto(url);
  await p.evaluate(()=>tuner.ready);await wait(p);
  return p;
};
try{
  process.chdir(dir);
  const pages=['woodland-camp'];
  const app=await serve({web,pages,port:0});servers.push(app.server);
  const url=app.url+'demo/workbench/',p=await view(url);
  const click=async s=>{await p.locator(s).first().click();await wait(p)};
  const act=name=>click('[data-act="'+name+'"]');
  const set=async (name,value)=>{
    const field=p.locator('[data-field="'+name+'"]');
    await field.fill(String(value));await field.press('Enter');await wait(p);
  };
  const css=(selector,prop)=>p.locator(selector).first().evaluate((el,prop)=>getComputedStyle(el)[prop],prop);
  const snapshot=()=>p.evaluate(()=>tuner.export());
  const diagnostics=()=>p.evaluate(()=>tuner.diagnostics());
  const title=()=>p.locator('.title strong').innerText();
  const resize=async(width,height)=>{await p.setViewportSize({width,height});await wait(p)};
  async function fit(){
    const {scene:s,layout:l,w,h}=await p.evaluate(()=>({
      scene:document.querySelector('#scene').getBoundingClientRect().toJSON(),
      layout:tuner.panelLayout(),w:innerWidth,h:innerHeight
    }));
    const i=l.insets;
    assert.ok(s.left>=i.left-1&&s.top>=i.top-1&&s.right<=w-i.right+1&&s.bottom<=h-i.bottom+1);
    assert.ok(s.width>=Math.min(w-55,300),JSON.stringify({s,l}));
    return l;
  }
  assert.equal(await title(),'주택');
  assert.ok((await fit()).layers);
  const house='[data-lt="build-house"]';
  await set('y',5);await click('[data-menu=research]');
  assert.deepEqual((await diagnostics()).missing,['build-house']);
  assert.equal(await css('[data-lt=research-map]','translate'),'none');
  await click('[data-filter=missing]');assert.match(await p.locator('.absent').innerText(),/build-house/);
  await click('[data-menu=build]');
  assert.equal(await css(house,'translate'),'0px 5px');
  await click('#duplicate');
  const d=await diagnostics();
  assert.deepEqual(d.duplicates.map(n=>n.id),['build-house','build-house']);
  assert.equal(d.temporary.length,1);assert.deepEqual(d.missing,[]);
  assert.equal(await css(house,'translate'),'none');
  await click('[data-filter=duplicates]');assert.equal(await p.locator('#tree .node').count(),2);
  await click('#tree .choose');assert.equal(await p.locator('[data-field=x]').count(),0);
  await click('#duplicate');assert.equal(await css(house,'translate'),'0px 5px');
  console.log('OK  Redraw, absent keys, duplicate isolation and automatic paths');

  const search=p.locator('#layerFind');
  await search.fill('gold');await click('#tree [data-node=gold] .choose');
  assert.equal(await title(),'금화 수치');
  assert.equal(await p.locator('textarea[data-field=text]').count(),0);
  await set('font-size',27);
  await p.evaluate(()=>{const data=tuner.export();data.variants.A.gold.text='stale';tuner.load(data)});
  await click('#add');assert.equal(await p.locator('#gold').innerText(),'1,290');
  assert.equal(await css('#gold','fontSize'),'27px');
  await act('lang-en');assert.equal(await title(),'Gold amount');
  await search.fill('');await act('lang-ko');
  const star=await p.locator('#star').boundingBox();
  const alt=async()=>{
    await p.keyboard.down('Alt');await p.mouse.click(star.x+star.width/2,star.y+star.height/2);
    await p.keyboard.up('Alt');await wait(p);
  };
  await alt();assert.equal(await title(),'별 장식');
  await alt();assert.notEqual(await title(),'별 장식');
  await click('[data-focus=clock]');assert.match(await p.locator('.tips').innerText(),/비율/);
  assert.equal(await p.locator('[data-act=earlier]').count(),0);
  await act('ratio');await set('w',108);assert.equal(await css('#clock','height'),'108px');
  await act('undo');await act('ratio');
  await click('[data-focus=hand]');
  const drawing=()=>p.locator('#clock').evaluate(el=>el.toDataURL());
  const before=await drawing();await set('x',6);
  assert.ok((await drawing())!==before);assert.equal(await css('#ring','translate'),'none');
  await act('undo');assert.ok((await drawing())===before);
  await act('redo');await act('clone');await set('x',12);
  await act('projectSave');await p.locator('[data-act=projectSave]:enabled').waitFor();
  const saved=JSON.parse(await readFile('ui-layouts/woodland-camp.json','utf8'));
  assert.equal(saved.variants.A.hand.x,6);assert.equal(saved.variants.B.hand.x,12);
  const fresh=await view(url,930,840);
  assert.deepEqual(await fresh.evaluate(()=>tuner.export()),saved);
  assert.equal(await fresh.locator('#gold').innerText(),'1,280');
  await fresh.close();
  console.log('OK  Layer search, live numbers, overlapping art, canvas redraw, undo and A/B saves');

  await resize(930,840);assert.equal((await fit()).layers,null);
  await act('layers');assert.ok((await fit()).layers);
  await act('closeLayers');assert.equal((await fit()).layers,null);
  await p.evaluate(()=>tuner.setPanel('inspector',false));await wait(p);
  assert.equal((await fit()).inspector,null);await act('inspector');
  await click('#full');await p.waitForFunction(()=>document.fullscreenElement);await wait(p);
  assert.ok((await fit()).fullscreen);
  assert.equal(await p.locator('#fullTools [data-layout-tuner]').count(),3);
  await p.locator('#toolbar').evaluate(el=>el.style.overflow='hidden');
  await act('files');
  const menu=await p.locator('.menu').boundingBox(),trigger=await p.locator('[data-act=files]').boundingBox();
  assert.ok(menu.y>0&&menu.y+menu.height<=trigger.y);
  await p.locator('[data-act=save]').click({trial:true});
  await p.keyboard.press('Escape');await click('#full');await p.waitForFunction(()=>!document.fullscreenElement);
  assert.equal(await p.locator('#fullTools [data-layout-tuner]').count(),0);
  for(const [w,h] of [[690,780],[390,844],[320,660]]){
    await resize(w,h);assert.ok((await fit()).inspector);
    await act('layers');assert.equal((await fit()).inspector,null);
    await click('[data-node=gold] .choose');assert.equal((await fit()).layers,null);
    assert.equal(await title(),'금화 수치');await act('layers');await act('closeLayers');
    assert.ok((await fit()).inspector);
  }
  await act('mode');assert.equal((await fit()).inspector,null);await click('#camp');
  assert.equal(await p.locator('#gold').innerText(),'1,300');
  assert.deepEqual(await snapshot(),saved);
  console.log('OK  Fit, mobile drawers, fullscreen, clipped toolbar and preview clicks');

  await mkdir('public/page',{recursive:true});await mkdir('public/private');
  await writeFile('public/page/index.html','nested');
  await writeFile('public/page/type.ttf','fixture');
  await writeFile('public/.hidden.json','{}');
  await writeFile('public/private/save.json','{}');
  const local=await serve({web:'public',dir:'public/private',pages,port:0});servers.push(local.server);
  const get=(path,options)=>fetch(local.url+path,options);
  const redirect=await get('page?lang=en',{redirect:'manual'});
  assert.equal(redirect.status,307);assert.equal(redirect.headers.get('location'),'/page/?lang=en');
  assert.equal(await (await get('page/')).text(),'nested');
  assert.equal((await get('page/type.ttf',{method:'HEAD'})).headers.get('content-type'),'font/ttf');
  for(const path of ['.hidden.json','private/save.json','page%2f..%2f..%2fui-layouts/woodland-camp.json']){
    assert.equal((await get(path)).status,404);
  }
  assert.deepEqual(errors,[]);
  console.log('OK  Nested index, TTF, private layouts and web root boundaries');
}finally{
  await browser.close();
  for(const s of servers){s.closeAllConnections();s.close()}
  process.chdir(origin);
  await rm(dir,{recursive:true,force:true});
}
