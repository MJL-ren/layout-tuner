import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,resolve,dirname} from 'node:path';
import assert from 'node:assert/strict';

const {chromium}=createRequire(import.meta.url)('playwright');
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const browser=await chromium.launch({headless:true});
const errors=[];
async function page(locale,file='index.html') {
  const p=await browser.newPage({locale,viewport:{width:1440,height:840}});
  p.on('pageerror',error=>errors.push(error.message));
  p.on('requestfailed',r=>errors.push(r.url().slice(0,100)));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('External request')});
  p.setDefaultTimeout(4000);
  await p.goto(pathToFileURL(join(root,file)).href);
  return p;
}
const frame=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
try {
  const p=await page('en-US');
  const q=s=>p.locator(s).first();
  const act=async cmd=>{await q('[data-act="'+cmd+'"]').click();await frame(p)};
  const field=k=>q('[data-field="'+k+'"]');
  const draft=()=>p.evaluate(()=>localStorage.getItem('layout-tuner:v1:fox-forest'));
  const bag='[data-lt="bag"] span';
  async function english(){
    const leftover=await p.evaluate(()=>{
      const text=[document.body.innerText,document.title,document.getElementById('guide').textContent];
      for(const host of document.querySelectorAll('[data-layout-tuner]')){
        for(const el of host.shadowRoot.querySelectorAll('*')){
          if(el.tagName==='STYLE'||el.closest('.languages'))continue;
          text.push(...[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent));
          for(const k of ['title','aria-label','placeholder'])text.push(el.getAttribute(k)||'');
        }
      }
      return text.filter(v=>/[가-힣]/.test(v));
    });
    assert.deepEqual(leftover,[]);
  }
  assert.equal(await q('html').getAttribute('lang'),'en');
  assert.equal(await q('[data-act=closeLayers]').getAttribute('aria-label'),'Close layers');
  await english();
  await q(bag).click({modifiers:['Control']});
  assert.equal(await field('text').inputValue(),'Bag');
  assert.equal(await field('letter-spacing').getAttribute('aria-label'),'Letter spacing');
  await field('letter-spacing').fill('2');await field('letter-spacing').press('Enter');
  await field('text').fill('My bag');await field('text').press('Tab');
  await q('#property').fill('color');await q('#value').fill('#000');
  const before=await draft();
  await act('lang-ko');
  assert.equal(await q('html').getAttribute('lang'),'ko');
  assert.equal(await field('letter-spacing').getAttribute('aria-label'),'자간');
  assert.equal(await field('text').inputValue(),'My bag');
  assert.equal(await q('#property').inputValue(),'color');
  assert.equal(await q('#value').inputValue(),'#000');
  assert.equal(await draft(),before);
  await act('undo');assert.equal(await q(bag).innerText(),'가방');
  await act('redo');assert.equal(await q(bag).innerText(),'My bag');
  await act('B');assert.equal(await q(bag).innerText(),'가방');
  await act('lang-en');assert.equal(await q(bag).innerText(),'Bag');
  await act('A');assert.equal(await q(bag).innerText(),'My bag');
  await act('original');await act('lang-ko');assert.equal(await q(bag).innerText(),'가방');
  await act('original');assert.equal(await q(bag).innerText(),'My bag');
  await act('mode');await q('#feed').click();await frame(p);await act('lang-en');
  assert.equal(await q('#place').textContent(),'Treat given');
  assert.equal(await q('#energy').textContent(),'82 / 100');
  await act('mode');await english();
  console.log('OK  Language change preserves edits, selection, undo, A/B, comparison and preview state');
  await q('[data-scene="app"]').click();await frame(p);
  await english();await act('mode');
  await q('#addTask').click();await q('#day1').click();await frame(p);
  await act('lang-ko');assert.equal(await q('#task5 span').innerText(),'새 일정 5');
  assert.match(await q('.paper header small').innerText(),/화요일/);
  await act('lang-en');assert.equal(await q('#task5 span').innerText(),'New task 5');
  await act('mode');await english();await act('lang-ko');
  await p.reload();await frame(p);
  assert.equal(await q('html').getAttribute('lang'),'ko');
  assert.equal(await q(bag).innerText(),'My bag');
  assert.equal(await q(bag).evaluate(el=>getComputedStyle(el).letterSpacing),'2px');
  await act('lang-en');
  for(const width of [1440,980,768,390,360]){
    await p.setViewportSize({width,height:840});await frame(p);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert.ok(await q('[data-act="lang-ko"]').isVisible());
  }
  console.log('OK  Language persistence, sample app actions and English toolbar at five widths');

  const s=await page('de-DE','tests/retrofit.html');
  // A real integration must leave host language, app text, and design keys untouched.
  assert.equal(await s.evaluate(()=>window.edit.locale),'en');
  await s.evaluate(()=>{
    const button=document.querySelector('[data-resource=gold]');
    button.textContent='글자';window.edit.refresh();
  });
  await frame(s);
  await s.locator('[data-resource=gold]').click();
  await s.locator('[data-field=w]').fill('115');await s.locator('[data-field=w]').press('Enter');
  const snapshot=await s.evaluate(()=>window.edit.export());
  await s.locator('[data-act=lang-ko]').click();
  assert.equal(await s.evaluate(()=>window.edit.locale),'ko');
  assert.equal(await s.locator('html').getAttribute('lang'),'en');
  assert.equal(await s.locator('[data-resource=gold]').innerText(),'글자');
  assert.deepEqual(await s.evaluate(()=>window.edit.export()),snapshot);
  assert.equal(await s.evaluate(()=>localStorage.getItem('layout-tuner:locale')),null);
  await s.evaluate(()=>{window.edit.destroy();window.edit=LayoutTuner.mount(document.querySelector('main'),{locale:'ko',storage:false})});
  assert.equal(await s.evaluate(()=>window.edit.locale),'ko');
  await s.evaluate(()=>window.edit.setLocale('en'));
  assert.equal(await s.locator('.panel .sideHead strong').textContent(),'Properties');
  assert.deepEqual(errors,[]);
  console.log('OK  Standalone editor, explicit locale, fallback, unchanged host text and storage opt-out');
} finally {await browser.close()}
