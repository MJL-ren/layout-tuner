/*!
MIT License

Copyright (c) 2026 MJL-ren

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
/* Layout Tuner — local HTML editor. No framework, network or build requirement. */
(() => {
  'use strict';
  const source = document.currentScript;
  const stylesheet = source?.src ? new URL('layout-tuner.css',source.src).href : '';
  const cssText = document.getElementById('layout-tuner-css')?.textContent;
  const esc = s => String(s).replace(/[&"<>']/g,c=>({'&':'&amp;','"':'&quot;','<':'&lt;','>':'&gt;',"'":'&#39;'}[c]));
  const rect = el => el.getBoundingClientRect();
  const css = el => getComputedStyle(el);
  const round = n => Math.round(n*100)/100;
  const clamp = (n,min,max) => Math.min(max,Math.max(min,n));
  const json = JSON.stringify;
  const empty = () => ({active:'A', variants:{A:{},B:{}}});
  const plain = v => !!v && typeof v==='object' && Object.getPrototypeOf(v)===Object.prototype;
  const safeKey = s => typeof s==='string' && s.length>0 && s.length<=2048 && !Object.hasOwn(Object.prototype,s) && !/[\u0000-\u001f]/.test(s);
  const px = n => round(n)+'px';
  const textNodes = el => [...el.childNodes].filter(n=>n.nodeType===3 && n.nodeValue.trim());
  const family = el => !!el && /flex|grid/.test(css(el).display);
  const floatingItem = el => ['absolute','fixed'].includes(css(el).position);
  const flowItem = el => family(el.parentElement)&&!floatingItem(el);
  const liveText = el => !!el.closest('[data-lt-live]');
  // Count only indistinguishable siblings. Inserting a different item must not retarget a patch.
  function fingerprint(el) {
    const token=[...el.attributes].find(a=>/^data-(?:[\w-]+-)?(?:key|id|name|action|field|target|resource|item|testid|role|slot)$/.test(a.name)&&a.value);
    const hint=token?token.name+'='+token.value:el.getAttribute('name')||el.getAttribute('aria-label')||el.getAttribute('title');
    const classes=[...el.classList].filter(c=>!/^(?:is-|has-|active$|on$|selected$|disabled$|checked$|hidden$)/.test(c)).slice(0,3);
    return el.localName+(hint?'@'+encodeURIComponent(hint):classes.map(c=>'.'+encodeURIComponent(c)).join(''));
  }
  const allowed = (key,val) => /^([a-z][\w-]*|--[\w-]+)$/.test(key) && typeof val==='string' && val.trim().length>0 &&
    val.length<=500 && !/[{};\\]|\/\*|\b(?:url|image|image-set|src|paint|element|attr)\s*\(/i.test(val) && CSS.supports(key,val);
  const symbols = {
    back:'M9 5 3 11l6 6M4 11h11a5 5 0 0 1 0 10h-4',
    forward:'M15 5l6 6-6 6m5-6H9a5 5 0 0 0 0 10h4',
    select:'M4 3 20 11l-7 2-3 7Z', play:'M6 4v16l14-8Z',
    reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6', out:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
    save:'M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v6h7V3M7 21v-8h10v8',
    down:'M6 9l6 6 6-6', up:'M6 15l6-6 6 6', right:'m9 5 7 7-7 7', parent:'M19 19V9H6M11 4 6 9l5 5',
    copy:'M8 8h12v12H8zM15 5V3H3v12h2', more:'M4 12h1m6 0h1m6 0h1',
    box:'M4 4h16v16H4z', type:'M4 8V4h16v4m-8-4v16m-4 0h8',
    image:'M3 4h18v16H3zM3 16l6-6 6 6 2-2 4 4M16 8h.1',
    rows:'M3 5h18v5H3zM3 14h18v5H3z', columns:'M5 3h5v18H5zM14 3h5v18h-5z',
    eye:'M2 12Q12-3 22 12 12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    hidden:'M3 3l18 18M3 9l-1 3q6 8 13 6M8 6q8-3 14 6l-3 4',
    lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
    open:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0M12 14v3',
    link:'M9 15l6-6M7 12l-2 2a4 4 0 0 0 6 6l3-3M10 7l3-3a4 4 0 0 1 6 6l-2 2',
    layers:'m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',
    panel:'M3 4h18v16H3zM14 4v16', close:'M5 5l14 14M5 19 19 5',
    snap:'M12 2v20M3 6h6v5H3zM15 12h6v6h-6z',
    left:'M4 3v18M8 7h12v3H8zM8 14h7v3H8z', center:'M12 2v20M3 6h18v4H3zM7 14h10v4H7z',
    end:'M20 3v18M4 7h12v3H4zM9 14h7v3H9z', spread:'M3 4v16M21 4v16M10 7h4v10h-4z'
  };
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+symbols[name]+'"/></svg>';
  const button = (cmd,title,ico,label='',klass='') => '<button type="button" class="'+klass+'" data-act="'+cmd+'" aria-label="'+esc(title)+'" title="'+esc(title)+'">'+(ico?icon(ico):'')+esc(label)+'</button>';
  const tagNamesEN={BUTTON:'Button',IMG:'Image',SVG:'Graphic',A:'Link',INPUT:'Input',SECTION:'Section',HEADER:'Header',DIV:'Group',SPAN:'Text',P:'Paragraph',H1:'Heading',H2:'Heading',H3:'Heading',MAIN:'Screen'};
  const tagNames={BUTTON:'버튼',IMG:'이미지',SVG:'그림',A:'링크',INPUT:'입력',SECTION:'영역',HEADER:'머리말',DIV:'묶음',SPAN:'글자',P:'문단',H1:'제목',H2:'제목',H3:'제목',MAIN:'화면'};
  function label(el,t) {
    return (el.dataset.ltName || el.getAttribute('aria-label') || el.title || el.alt ||
      ((el.children.length<2||el.matches('a,button')) && el.textContent.trim()) || el.dataset.lt ||
      el.id || t(tagNamesEN,tagNames)[el.tagName] || el.localName).replace(/\s+/g,' ').slice(0,42);
  }
  function dimensions(el) {
    const s=css(el), r=rect(el), num=k=>parseFloat(s[k])||0;
    const w=num('width')+(s.boxSizing==='border-box'?0:num('paddingLeft')+num('paddingRight')+num('borderLeftWidth')+num('borderRightWidth'));
    const h=num('height')+(s.boxSizing==='border-box'?0:num('paddingTop')+num('paddingBottom')+num('borderTopWidth')+num('borderBottomWidth'));
    const width=el.offsetWidth && Math.abs(w-el.offsetWidth)<1?w:el.offsetWidth||r.width;
    const height=el.offsetHeight && Math.abs(h-el.offsetHeight)<1?h:el.offsetHeight||r.height;
    return {w:round(width),h:round(height),fx:r.width/width||1,fy:r.height/height||1,r};
  }

  const languageKey='layout-tuner:locale';
  function preferredLocale({locale,storage}) {
    if(locale==='ko'||locale==='en')return locale;
    if(storage!==false)try{
      const saved=localStorage.getItem(languageKey);
      if(saved==='ko'||saved==='en')return saved;
    }catch{/* The editor can also run without storage. */}
    return /^ko(?:-|$)/i.test(navigator.language)?'ko':'en';
  }
  // A file handle is a browser permission, never part of the portable layout.
  async function fileHandle(key,value){
    let db;
    try{
      db=await new Promise((resolve,reject)=>{
        const req=indexedDB.open('layout-tuner-files',1);
        req.onupgradeneeded=()=>req.result.createObjectStore('files');
        req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
      });
      return await new Promise((resolve,reject)=>{
        const tx=db.transaction('files',value?'readwrite':'readonly'),store=tx.objectStore('files');
        const req=value?store.put(value,key):store.get(key);
        tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error);
      });
    }catch{/* File access can still work for the current tab. */}
    finally{db?.close()}
  }

  function projectStorage(id,options){
    const config=options.project;
    if(!config)return null;
    const name=id.replace(/[^\w가-힣-]/g,'-')+'.json',path='ui-layouts/'+name;
    if(typeof config==='object'){
      return {kind:'app',path:config.path||id,read:()=>config.load(),write:data=>config.save(data)};
    }
    const key=json([location.pathname,id]),access={mode:'readwrite'};
    let handle,contents,revision;
    const fileMode=()=>typeof window.showSaveFilePicker==='function'?'file':'download';
    const local=config==='local'||(config==='auto'&&location.protocol==='http:'&&['127.0.0.1','localhost'].includes(location.hostname));
    const target={kind:local?'server':fileMode(),name,path};
    async function server(data){
      const request=data?{method:'PUT',headers:{'Content-Type':'application/json','X-Layout-Revision':revision},body:json(data)}:{};
      const res=await fetch('/__layout-tuner/'+encodeURIComponent(id),{...request,mode:'same-origin',cache:'no-store',redirect:'error'});
      if(!revision&&config==='auto'&&([404,405].includes(res.status)||res.ok&&res.headers.get('content-type')?.includes('text/html'))){
        target.kind=fileMode();return target.read();
      }
      if(res.status===409)throw Error('conflict');
      if(!res.ok)throw Error('server');
      const result=await res.json();
      if(typeof result.revision!=='string'||!result.revision||!data&&!Object.hasOwn(result,'snapshot'))throw Error('server');
      revision=result.revision;target.path=result.path||path;target.time=result.updatedAt;
      return result.snapshot;
    }
    target.read=async manual=>{
      if(target.kind==='server')return server();
      if(target.kind==='download')return null;
      if(!handle&&options.storage!==false)handle=await fileHandle(key);
      if(!handle)return null;
      target.path=handle.name;
      const permission=manual?await handle.requestPermission(access):await handle.queryPermission({mode:'read'});
      if(permission!=='granted')throw Error('permission');
      const file=await handle.getFile();
      contents=await file.text();target.time=file.lastModified;
      return JSON.parse(contents);
    };
    target.write=async (snapshot,as)=>{
      if(target.kind==='server')return server(snapshot);
      const pick=as||!handle;
      let file=handle;
      if(pick){
        try{file=await window.showSaveFilePicker({suggestedName:name,types:[{description:'Layout Tuner',accept:{'application/json':['.json']}}]})}
        catch(e){
          if(!handle&&['SecurityError','NotSupportedError','NotAllowedError'].includes(e.name)){
            target.kind='download';throw Error('picker');
          }
          throw e;
        }
      }else if(await file.requestPermission(access)!=='granted')throw Error('permission');
      const existing=await (await file.getFile()).text();
      if(!pick&&existing!==contents)throw Error('conflict');
      if(pick&&existing){
        let data;
        try{data=JSON.parse(existing)}catch{throw Error('wrong-file')}
        if(data?.format!=='layout-tuner'||data.page!==id||data.version!==1)throw Error('wrong-file');
      }
      const text=json(snapshot,null,2)+'\n',writer=await file.createWritable();
      try{await writer.write(text);await writer.close()}
      catch(error){await writer.abort().catch(()=>{});throw error}
      handle=file;contents=text;target.path=file.name;target.time=Date.now();
      if(options.storage!==false)await fileHandle(key,handle);
    };
    return target;
  }

  function mount(root, options={}) {
    let locale=preferredLocale(options);
    const t=(en,ko)=>locale==='ko'?ko:en;
    if(typeof root==='string') root=document.querySelector(root);
    if(!(root instanceof HTMLElement))throw Error(t('Select an HTML root to edit.','편집할 HTML 영역이 필요해요.'));
    const id=options.id||root.id||location.pathname, storeKey='layout-tuner:v1:'+id;
    const project=projectStorage(id,options);
    const controller=new AbortController(), clean=controller.signal, hosts=[];
    const on=(el,name,fn,capture=false)=>el.addEventListener(name,fn,{capture,signal:clean});
    function surface(container,name,html) {
      const host=document.createElement('div');host.dataset.layoutTuner=name;
      if(!container)host.style.display='contents';
      (container||options.toolsParent||document.body).append(host);hosts.push(host);
      const shadow=host.attachShadow({mode:'open'});
      shadow.innerHTML=(cssText?'<style>'+cssText+'</style>':'<link rel="stylesheet" href="'+esc(options.stylesheet||stylesheet)+'">')+html;
      return shadow;
    }
    const bar=surface(options.toolbar,'toolbar','<div class="toolbar '+(options.toolbar?'':'floating')+'"></div>');
    const side=surface(options.inspector,'inspector','<aside class="panel '+(options.inspector?'':'fixed')+'">'+
      '<div class="sideHead"></div><div id="fields"></div></aside>');
    const tree=surface(options.layers,'layers','<aside class="layers '+(options.layers?'':'fixed left')+'">'+
      '<div class="sideHead"></div><input type="search" id="layerFind" autocomplete="off" spellcheck="false">'+
      '<div id="keyNotes"></div><div id="tree"></div><div id="changes"></div>'+
      (project?'<div id="projectStatus" role="status"></div>':'')+'</aside>');
    const glass=surface(null,'overlay','<div class="glass"><div id="hover" hidden></div><div id="extra"></div><div id="gaps"></div><div id="guides"></div><div id="frame" hidden>'+
      ['nw','n','ne','e','se','s','sw','w'].map(d=>'<b data-dir="'+d+'"></b>').join('')+'<span id="badge"></span></div></div><div class="toast" role="status" hidden></div>');
    function chrome() {
      for(const host of hosts)host.lang=locale;
      const langButton=(code,name,short)=>'<button type="button" lang="'+code+'" data-act="lang-'+code+'" title="'+name+'" aria-label="'+name+'" aria-pressed="'+(code===locale)+'">'+short+'</button>';
      q('.toolbar',bar).innerHTML=
        '<div class="languages" role="group" aria-label="'+t('Language','언어')+'">'+langButton('en','English','EN')+langButton('ko','한국어','한<span>국어</span>')+'</div><i></i>'+
        (!docks.layers?'':button('layers',t('Toggle layers','레이어 열기·닫기'),'layers'))+
        (!docks.inspector?'':button('inspector',t('Toggle properties','속성 열기·닫기'),'panel'))+
        button('undo',t('Undo','실행 취소')+' · Ctrl+Z','back')+button('redo',t('Redo','다시 실행')+' · Ctrl+Shift+Z','forward')+
        '<i></i>'+button('original',t('Compare with original','원본 대조'),'eye',t('Original','원본'),'hasLabel')+
        button('mode',t('Switch between editing and preview','편집과 미리보기 전환'),'play','','hasLabel')+
        (project?button('projectSave','','save','','primary hasLabel'):'')+
        '<div class="files">'+button('files',t('Export options','저장과 내보내기'),'out',t('Export','내보내기'),project?'export':'primary')+
        '<div class="menu" hidden>'+(project?'<div id="saveInfo"></div>'+
          [['projectRead','reset',t('Reload saved layout','저장한 배치 다시 열기')],['fileAs','save',t('Save file as…','다른 파일에 저장…')],
           ['recover','back',t('Restore browser draft','브라우저 초안 복원')]]
          .map(([cmd,ico,name])=>button(cmd,name,ico,name)).join(''):'')+[
          ['save','out',t('Save JSON','JSON으로 저장')],['load','box',t('Load JSON','JSON 불러오기')],
          ['copy','copy',t('Copy changes','변경 내용 복사')],['resetAll','reset',t('Reset this variant','현재 시안 초기화')]
        ].map(([cmd,ico,name])=>button(cmd,name,ico,name)).join('')+'<input hidden type="file" accept=".json,application/json"></div></div>';
      q('.sideHead').innerHTML='<strong>'+t('Properties','속성')+'</strong><div class="variants">'+
        ['A','B'].map(k=>button(k,t('Variant ','시안 ')+k,null,k)).join('')+'</div>'+
        button('clone',t('Copy to the other variant','현재 시안을 반대쪽에 복제'),'copy');
      q('.sideHead',tree).innerHTML='<strong>'+t('Layers','레이어')+'</strong>'+
        button('snap',t('Snap to edges and centers · Hold Alt to bypass','가장자리와 중심에 맞추기 · Alt로 잠시 해제'),'snap')+
        (docks.layers||options.onCloseLayers?button('closeLayers',t('Close layers','레이어 닫기'),'close'):'');
      const search=q('#layerFind',tree);
      search.placeholder=t('Search layers or IDs','레이어 이름 또는 ID 검색');
      search.setAttribute('aria-label',search.placeholder);
      q('#badge',glass).title=t('Move selection','선택한 묶음 이동');
      q('.toast',glass).hidden=true;
    }
    const q=(s,host=side)=>host.querySelector(s);
    const act=(key,host=side)=>q('[data-act="'+key+'"]',host);
    const frame=q('#frame',glass), hover=q('#hover',glass), guides=q('#guides',glass);
    let state=empty(), selection=[], compare=false, editing=true, snap=true, keep=false, scaleMode=false;
    let nodes=new Map(), keys=new WeakMap(), baseNames=new Map(), parents=new Map(), children=new Map();
    const temporary=new Set(),duplicates=new Map();
    let keyFilter='';
    const collapsed=new Set(), originals=new Map(), words=new Map(), previous=[], future=[], closed=new Set();
    let gesture=null, pending=null, raf=0, rebuild=false, destroyed=false, first=true, note='', popTimer;
    let busy='',problem='',baseline='',recoverDraft,edited=false,hasDraft=false;
    const homes=new Map(hosts.map(host=>[host,host.parentNode]));
    const docks={},panes={layers:q('.layers',tree),inspector:q('.panel',side)};
    const compact=matchMedia('(max-width:1150px)'),stacked=matchMedia('(max-width:680px)');
    const narrow=matchMedia('(max-width:850px)');
    const drawer=()=>narrow.matches&&docks.layers&&docks.inspector&&shown.layers;
    const shown={layers:!compact.matches,inspector:true,...options.panels};
    const tools=q('.toolbar',bar),workspace=options.workspace;
    const resetHosts=new Map();
    const oldInsets=workspace?['top','right','bottom','left'].map(edge=>{
      const prop='--lt-'+edge;
      return [prop,workspace.style.getPropertyValue(prop),workspace.style.getPropertyPriority(prop)];
    }):[];
    let lastLayout='',layoutFrame=0;
    const oldTouch=[root.style.touchAction,root.style.getPropertyPriority('touch-action')];
    const restoreTouch=()=>root.style.setProperty('touch-action',...oldTouch);
    // Keep the preview in place. Only the editor hosts follow a fullscreen ancestor.
    function placeTools(){
      const full=document.fullscreenElement;
      const target=full?.contains(root)?full:null;
      const parent=target&&(typeof options.fullscreenParent==='function'?options.fullscreenParent(target):options.fullscreenParent);
      const dest=target?.contains(parent)?parent:target;
      for(const [host,home] of homes){
        const name=host.dataset.layoutTuner;
        const away=dest&&!target.contains(home);
        const container=away?dest:home;
        if(host.parentNode!==container)container.append(host);
        const floating=!options[name]||!!away;
        host.style.display=floating?'contents':'';
        if(name==='toolbar')tools.classList.toggle('floating',floating);
        if(panes[name]){
          docks[name]=floating?panes[name]:null;
          panes[name].classList.toggle('fixed',floating);
          if(name==='layers')panes[name].classList.toggle('left',floating);
          panes[name].removeAttribute('style');
        }
      }
    }
    function panelLayout(){
      const bounds=el=>{
        const {width,height,top,left,right,bottom}=rect(el);
        return width&&height?{width,height,top,left,right,bottom}:null;
      };
      const toolbar=bounds(tools),layers=bounds(panes.layers),inspector=bounds(panes.inspector);
      const insets={top:0,right:0,bottom:0,left:0};
      if(tools.classList.contains('floating')&&toolbar)insets.top=Math.ceil(toolbar.bottom)+10;
      for(const [name,r] of Object.entries({layers,inspector})){
        if(!r||!docks[name])continue;
        // A movable panel can be dragged across the preview. Reserve the nearer edge.
        const near=stacked.matches?r.top:r.left,far=stacked.matches?innerHeight-r.bottom:innerWidth-r.right;
        const edge=stacked.matches?(near<far?'top':'bottom'):(near<far?'left':'right');
        const size=stacked.matches?r.height:r.width;
        insets[edge]=Math.max(insets[edge],Math.ceil(Math.min(near,far)+size)+10);
      }
      return {editing,fullscreen:!!document.fullscreenElement?.contains(root),toolbar,layers,inspector,insets};
    }
    function updatePanels(){
      layoutFrame=0;
      const r=rect(tools);
      const top=r.bottom>0&&r.top<90?Math.ceil(r.bottom)+10:12;
      const bottom=r.top<innerHeight&&r.bottom>innerHeight-90?Math.ceil(innerHeight-r.top)+10:10;
      for(const pane of Object.values(docks))if(pane){
        pane.style.setProperty('--lt-bar-top',px(top));
        pane.style.setProperty('--lt-bar-bottom',px(bottom));
      }
      const layout=panelLayout(),key=json(layout);
      if(lastLayout!==key){
        lastLayout=key;
        if(workspace)for(const [edge,value] of Object.entries(layout.insets))workspace.style.setProperty('--lt-'+edge,px(value));
        options.onPanelsChange?.(layout);
      }
      if(!q('.menu',bar).hidden)placeMenu();
    }
    function queuePanels(){
      if(!destroyed&&!layoutFrame)layoutFrame=requestAnimationFrame(updatePanels);
    }
    function positionDocks(){
      for(const [name,pane] of Object.entries(panes)){
        const visible=editing&&shown[name]&&!(name==='inspector'&&drawer());
        pane.classList.toggle('minimized',!!docks[name]&&!visible);
        const toggle=act(name,bar);
        if(toggle){
          toggle.setAttribute('aria-pressed',visible);toggle.disabled=!editing;
        }
      }
      queuePanels();
    }
    function setPanel(name,visible){
      if(!Object.hasOwn(panes,name))throw Error('Expected layers or inspector');
      if(docks[name]){
        if(name==='inspector'&&drawer()&&visible!==false){shown.layers=false;shown.inspector=true}
        else shown[name]=visible??!shown[name];
      }else{
        const host=options[name];
        if(!resetHosts.has(host))resetHosts.set(host,host.hidden);
        host.hidden=!(visible??host.hidden);
      }
      positionDocks();
      return docks[name]?shown[name]:!options[name].hidden;
    }
    function closeMenu(){
      const menu=q('.menu',bar);
      if(!menu||menu.hidden)return;
      menu.hidePopover?.();menu.hidden=true;
      act('files',bar).setAttribute('aria-expanded','false');
    }
    function placeMenu(){
      const menu=q('.menu',bar),r=rect(act('files',bar));
      const above=r.top-14,below=innerHeight-r.bottom-14;
      const up=below<menu.scrollHeight&&above>below;
      menu.style.maxHeight=px(Math.max(48,up?above:below));
      menu.style.left=px(clamp(r.right-menu.offsetWidth,6,innerWidth-menu.offsetWidth-6));
      menu.style.top=px(clamp(up?r.top-menu.offsetHeight-6:r.bottom+6,6,innerHeight-menu.offsetHeight-6));
    }
    function openMenu(menu){
      menu.hidden=false;
      if(menu.showPopover){menu.popover='manual';menu.showPopover()}
      act('files',bar).setAttribute('aria-expanded','true');placeMenu();
    }
    on(compact,'change',()=>{shown.layers=!compact.matches;positionDocks()});
    function resetDocks(){
      for(const pane of Object.values(docks))pane?.removeAttribute('style');
      queuePanels();
    }
    on(narrow,'change',positionDocks);
    on(window,'resize',resetDocks);
    on(window,'scroll',queuePanels,true);
    on(document,'fullscreenchange',()=>{
      closeMenu();placeTools();chrome();positionDocks();render();schedule();
    });
    const panelResize=new ResizeObserver(queuePanels);
    for(const el of [tools,...Object.values(panes)])panelResize.observe(el);
    const active=()=>state.variants[state.active], now=()=>compare?{}:active(), key=el=>keys.get(el);
    const current=()=>nodes.get(selection[0]), get=(k)=>now()[k]||{};
    const data=k=>active()[k]??=( {name:baseNames.get(k)||k} );
    const group=()=>selection.map(k=>nodes.get(k)).filter(Boolean);
    const editable=()=>editing&&!compare;
    function tell(msg) {
      const toast=q('.toast',glass);toast.textContent=msg;toast.hidden=false;
      clearTimeout(popTimer);popTimer=setTimeout(()=>toast.hidden=true,2600);
    }
    const skip='script,style,link,template,noscript,meta,br,wbr,option,source,defs,[data-layout-tuner],[data-lt-skip]';
    function scan() {
      nodes=new Map();children=new Map();parents=new Map();baseNames=new Map();
      const rows=[],ids=new Map(),oldTemporary=new Set(temporary);
      temporary.clear();duplicates.clear();
      function walk(parent,depth) {
        const counts=new Map();
        for(const el of parent.children) {
          if(el.matches(skip)||!(el instanceof HTMLElement||el instanceof SVGSVGElement))continue;
          const signature=fingerprint(el),idx=counts.get(signature)||0;
          counts.set(signature,idx+1);
          const id=el.dataset.lt||el.id;
          if(safeKey(id))ids.set(id,(ids.get(id)||0)+1);
          rows.push({el,parent,depth,id,suffix:'/'+signature+'['+idx+']'});
          if(!el.matches('svg,select,textarea,canvas,video,audio,iframe'))walk(el,depth+1);
        }
      }
      walk(root,0);
      // Reserve every explicit key first. An ambiguous saved ID must not bind to the first match.
      children.set('',[]);
      for(const {el,parent,depth,id,suffix} of rows){
        const pk=parent===root?'':keys.get(parent);
        let k=id;
        if(ids.get(id)!==1){
          const old=keys.get(el);
          k=!id&&oldTemporary.has(old)?old:(pk||'~')+suffix;
          while(nodes.has(k)||ids.has(k))k+='~';
          if(ids.get(id)>1)duplicates.set(k,id);
          else temporary.add(k);
        }
        keys.set(el,k);nodes.set(k,el);children.get(pk).push(k);parents.set(k,pk);children.set(k,[]);
        baseNames.set(k,label(el,t));
        if(first&&depth>=(options.expandDepth??1))collapsed.add(k);
      }
      first=false;
    }
    function diagnostics(){
      const duplicatesById=new Set(duplicates.values());
      const missing=Object.keys(active()).filter(k=>!nodes.has(k)&&!duplicatesById.has(k));
      return {duplicates:[...duplicates].map(([key,id])=>({key,id})),temporary:[...temporary],missing};
    }
    function restore() {
      for(const [el,props] of originals){
        for(const [prop,[value,priority]] of props) {
          if(value)el.style.setProperty(prop,value,priority);else el.style.removeProperty(prop);
        }
      }
      originals.clear();
      for(const [node,[old,newValue]] of words)if(node.nodeValue===newValue)node.nodeValue=old;
      words.clear();
    }
    function put(el,prop,val) {
      if(!originals.has(el))originals.set(el,new Map());
      const map=originals.get(el);
      if(!map.has(prop))map.set(prop,[el.style.getPropertyValue(prop),el.style.getPropertyPriority(prop)]);
      el.style.setProperty(prop,val,'important');
    }
    function apply() {
      restore();
      for(const [k,p] of Object.entries(now())) {
        const el=nodes.get(k);if(!el?.parentElement||duplicates.has(k))continue;
        const style=p.style||{};
        const resizing=!!(style.width||style.height);
        if((resizing||p.x||p.y||p.scale)&&css(el).display==='inline'&&el instanceof HTMLElement)put(el,'display','inline-block');
        if(resizing)put(el,'box-sizing','border-box');
        for(const axis of ['width','height'])if(style[axis]){
          put(el,'min-'+axis,'0px');put(el,'max-'+axis,'none');
          const parent=css(el.parentElement);
          if(parent.display.includes('flex')&&((axis==='width')===parent.flexDirection.startsWith('row')))put(el,'flex','0 0 auto');
        }
        if(p.x||p.y) {
          const t=css(el).translate;
          const parts=t==='none'?[]:t.split(/\s+(?![^()]*\))/);
          put(el,'translate','calc('+(parts[0]||'0px')+' + '+px(p.x||0)+') calc('+(parts[1]||'0px')+' + '+px(p.y||0)+')');
        }
        if(p.scale!=null){
          const scales=css(el).scale.split(' ').map(x=>Number(x)||1);
          put(el,'scale',scales.map(n=>n*p.scale/100).join(' '));
        }
        for(const [prop,val] of Object.entries(style))put(el,prop,val);
        if(p.hidden)put(el,'visibility','hidden');
        if(p.text!=null&&!liveText(el)) {
          const n=textNodes(el)[0];
          if(n){words.set(n,[n.nodeValue,p.text]);n.nodeValue=p.text}
        }
      }
      options.onLayout?.(now(),state.active);
      overlay();
    }
    function pack() {return {format:'layout-tuner',version:1,page:id,...structuredClone(state)}}
    function parse(input) {
      const obj=typeof input==='string'?JSON.parse(input):structuredClone(input);
      const fail=()=>{throw Error(t('Choose a layout file for this screen.','이 화면에 맞는 조정 파일을 선택하세요.'))};
      if(!plain(obj)||obj.format!=='layout-tuner'||obj.page!==id||obj.version!==1||!['A','B'].includes(obj.active)||!plain(obj.variants)||Object.keys(obj.variants).length!==2)fail();
      for(const a of ['A','B']){
        const map=obj.variants[a];if(!plain(map))fail();
        for(const [k,p] of Object.entries(map)){
          if(!safeKey(k)||!plain(p)||typeof p.name!=='string')fail();
          for(const [f,v] of Object.entries(p)){
            if(f==='style'){if(!plain(v)||!Object.entries(v).every(([name,x])=>allowed(name,x)))fail()}
            else if(['x','y','scale'].includes(f)){if(!Number.isFinite(v)||Math.abs(v)>100000||(f==='scale'&&(v<1||v>1000)))fail()}
            else if(['locked','hidden'].includes(f)){if(typeof v!=='boolean')fail()}
            else if(!['name','text'].includes(f)||typeof v!=='string'||v.length>20000)fail();
          }
        }
      }
      return {active:obj.active,variants:obj.variants};
    }
    function store() {
      edited=true;note='';const snapshot=pack();
      if(options.storage!==false)try{localStorage.setItem(storeKey,json(snapshot))}catch{note='write'}
      options.onChange?.(snapshot);
    }
    function trim() {
      for(const [k,p] of Object.entries(active())){
        if(p.style&&!Object.keys(p.style).length)delete p.style;
        for(const name of ['x','y','hidden','locked'])if(!p[name])delete p[name];
        if(p.scale===100)delete p.scale;
        if(Object.keys(p).every(f=>f==='name'))delete active()[k];
      }
    }
    function finish(before,redraw=true) {
      trim();
      if(before!==json(state)) {
        previous.push(before);if(previous.length>100)previous.shift();future.length=0;store();
      }
      if(redraw)render();else{treeView();sync()}
    }
    function flush() {
      if(!pending)return;
      const {before}=pending;pending=null;finish(before,false);
    }
    function change(fn){flush();const before=json(state);fn();finish(before)}
    function undo(from,to) {
      flush();if(!from.length)return;
      to.push(json(state));state=JSON.parse(from.pop());compare=false;store();render();
    }
    function setStyle(k,name,value) {
      const p=data(k);p.style??={};
      if(value==null||value==='')delete p.style[name];else p.style[name]=value;
    }
    function ancestor(k,predicate) {
      for(let x=k;x;x=parents.get(x))if(predicate(get(x),x))return true;
      return false;
    }
    const locked=k=>duplicates.has(k)||ancestor(k,p=>p.locked||p.hidden);
    function choose(k,multi=false) {
      const rescanned=syncNodes();
      if(!nodes.has(k)){if(rescanned)render();return}
      flush();
      if(duplicates.has(k))multi=false;
      if(multi && selection.includes(k))selection=selection.filter(x=>x!==k);
      else if(multi&&!locked(k)) {
        const el=nodes.get(k);
        selection=selection.filter(x=>nodes.has(x)&&!locked(x)&&!nodes.get(x).contains(el)&&!el.contains(nodes.get(x)));
        selection.push(k);
      }else selection=[k];
      q('.panel').scrollTop=0;
      for(let up=parents.get(k);up;up=parents.get(up))collapsed.delete(up);
      render();
      q('.node.selected',tree)?.scrollIntoView({block:'nearest',inline:'nearest'});
    }
    const listFor=pk=>[...(children.get(pk)||[])].sort((a,b)=>Number(css(nodes.get(a)).order)-Number(css(nodes.get(b)).order));
    const flowPeers=pk=>{
      const peers=listFor(pk).filter(k=>!floatingItem(nodes.get(k)));
      return peers.some(k=>duplicates.has(k))?[]:peers;
    };
    function reorder(k,to) {
      const parent=nodes.get(k)?.parentElement;
      if(!parent||!flowItem(nodes.get(k))||locked(k))return;
      const list=flowPeers(parents.get(k)),i=list.indexOf(k);
      if(to<0||to>=list.length||i===to)return;
      list.splice(i,1);list.splice(to,0,k);
      change(()=>list.forEach((x,n)=>setStyle(x,'order',String(n))));
    }

    const search=q('#layerFind',tree),notes=q('#keyNotes',tree);
    on(search,'input',()=>{keyFilter='';treeView()});
    on(search,'keydown',e=>{
      if(e.key==='Escape'){e.preventDefault();search.value='';keyFilter='';treeView()}
    });
    on(notes,'click',e=>{
      const kind=e.target.closest('button')?.dataset.filter;if(!kind)return;
      keyFilter=kind===keyFilter?'':kind;search.value='';treeView();
    });
    function treeView() {
      const container=q('#tree',tree),term=search.value.trim().toLowerCase();
      const filterId=json([term,keyFilter]),scroll=container.dataset.filterId===filterId?container.scrollTop:0;
      container.dataset.filterId=filterId;
      const report=diagnostics(),missing=report.missing.length;
      const groups=[
        ['duplicates',t('Duplicate','중복'),t('Give each item a unique ID. Saved edits for a shared ID are paused.','같은 ID가 여러 개예요. 구별될 때까지 해당 ID의 저장값은 적용하지 않아요.')],
        ['temporary',t('Auto','자동 경로'),t('These paths can change after a redraw. Use stable IDs for lists.','다시 그리면 경로가 바뀔 수 있어요. 목록에는 고유 ID를 붙여 주세요.')],
        ['missing',t('Absent','미표시'),t('These saved items are absent. Their edits return when the items do.','지금 화면에 없는 항목이에요. 다시 열면 저장한 값이 돌아와요.')]
      ];
      if(!report[keyFilter]?.length)keyFilter='';
      notes.innerHTML=groups.map(([kind,label,hint])=>!report[kind].length?'':'<button data-filter="'+kind+
        '" title="'+hint+'" aria-pressed="'+(keyFilter===kind)+'">'+label+' '+report[kind].length+'</button>').join('');
      const matches=(k,name)=>[name,k,duplicates.get(k)||''].some(s=>s.toLowerCase().includes(term));
      function node(k,depth,flat){
        const el=nodes.get(k),has=!flat&&children.get(k)?.length>0,folded=collapsed.has(k),p=get(k);
        const type=el.matches('img,svg,canvas')?'image':has?(family(el)?'rows':'box'):textNodes(el).length?'type':'box';
        const name=baseNames.get(k),id=duplicates.get(k)||k;
        return '<div class="node '+(selection.includes(k)?'selected ':'')+(locked(k)?'muted':'')+(flat?' detail':'')+'" style="--d:'+depth+'" data-node="'+esc(k)+'" draggable="'+(!flat&&editable()&&flowItem(el)&&!locked(k))+'">'+
          (has?button('fold',folded?t('Expand','펼치기'):t('Collapse','접기'),folded?'right':'down'):(flat?'':'<i></i>'))+
          '<button class="choose" title="'+esc(name+' · '+id)+'" data-act="choose">'+icon(type)+'<span>'+esc(name)+(flat?'<small>'+esc(id)+'</small>':'')+'</span>'+
          (duplicates.has(k)?'<b class="warn">!</b>':'')+(now()[k]?'<em></em>':'')+'</button>'+
          (duplicates.has(k)?'':button('lock',p.locked?t('Unlock','잠금 풀기'):t('Lock position','위치 잠금'),p.locked?'lock':'open','',p.locked?'pin':'reveal')+
          button('hide',p.hidden?t('Show','다시 표시'):t('Hide','숨기기'),p.hidden?'hidden':'eye','',p.hidden?'pin':'reveal'))+
          '</div>'+(has&&!folded?branch(k,depth+1):'');
      }
      function branch(pk,depth){
        return listFor(pk).map(k=>node(k,depth,false)).join('');
      }
      const filter=groups.find(([kind])=>kind===keyFilter);
      if(term||filter){
        const found=[...nodes.keys()].filter(k=>{
          if(keyFilter==='missing')return false;
          if(keyFilter==='temporary')return temporary.has(k);
          if(keyFilter==='duplicates')return duplicates.has(k);
          return matches(k,baseNames.get(k));
        }).map(k=>node(k,0,true));
        if(!keyFilter||keyFilter==='missing')for(const k of report.missing){
          const name=active()[k].name;
          if(matches(k,name))found.push('<div class="absent">'+esc(name)+'<small>'+esc(k)+'</small></div>');
        }
        container.innerHTML=(filter?'<p class="keyHint">'+filter[2]+'</p>':'')+
          (found.join('')||'<p class="keyHint">'+t('No matching layers.','일치하는 레이어가 없어요.')+'</p>');
      }else container.innerHTML=branch('',0);
      container.scrollTop=scroll;
      const status=note==='read'?t('Could not open the saved draft.','저장한 초안을 열 수 없어요.'):
        note==='write'?t('Autosave unavailable. Save JSON.','자동 저장 불가 · JSON으로 저장하세요.'):'';
      const count=Object.keys(active()).length;
      const message=[t('Variant ','시안 ')+state.active,t(count+' edited',count+'개 수정')];
      if(missing)message.push(t(missing+' unavailable','화면 밖 '+missing+'개'));
      else if(options.storage!==false)message.push(project?t('Local draft','초안 자동 저장'):t('Autosave','자동 저장'));
      q('#changes',tree).textContent=status||message.join(' · ');
      if(project)projectView();
    }
    const labels={
      x:['Horizontal offset','가로 이동'],y:['Vertical offset','세로 이동'],w:['Width','너비'],h:['Height','높이'],
      scale:['Scale','전체 배율'],opacity:['Opacity','불투명도'],'font-size':['Font size','글자 크기'],
      'letter-spacing':['Letter spacing','자간'],'line-height':['Line height','줄 높이'],'border-radius':['Corner radius','모서리'],
      'border-width':['Border width','선 두께'],'column-gap':['Column gap','가로 간격'],'row-gap':['Row gap','세로 간격'],'z-index':['Stack order','쌓임 순서'],
      'padding-top':['Top padding','위 안쪽 여백'],'padding-right':['Right padding','오른쪽 안쪽 여백'],
      'padding-bottom':['Bottom padding','아래 안쪽 여백'],'padding-left':['Left padding','왼쪽 안쪽 여백'],
      'margin-top':['Top margin','위 바깥 여백'],'margin-right':['Right margin','오른쪽 바깥 여백'],
      'margin-bottom':['Bottom margin','아래 바깥 여백'],'margin-left':['Left margin','왼쪽 바깥 여백']
    };
    const num=(k,name,unit='')=>{
      const caption=t(...labels[k]),tip=t('Drag the label to adjust · Right-click to reset','숫자 옆을 끌어 조절 · 우클릭으로 복원');
      return '<label class="num" title="'+caption+' · '+tip+'"><span data-scrub="'+k+'">'+name+'</span><input type="number" step="any" aria-label="'+caption+'" data-field="'+k+'"><small>'+unit+'</small></label>';
    };
    const select=(k,name,opts)=>'<select data-field="'+k+'" aria-label="'+name+'" title="'+name+'">'+Object.entries(opts).map(([val,desc])=>'<option value="'+val+'">'+desc+'</option>').join('')+'</select>';
    const pair=(a,b)=>'<div class="pair">'+a+b+'</div>';
    const row=html=>'<div class="row">'+html+'</div>';
    const section=(id,title,body)=>'<details data-section="'+id+'" '+(closed.has(id)?'':'open')+'><summary>'+title+icon('down')+'</summary>'+body+'</details>';
    const color=(k,title)=>'<label class="color"><input data-field="'+k+'" aria-label="'+title+'" type="color"><span>'+title+'</span><code></code></label>';
    const axisFields=prefix=>['top','right','bottom','left'].map((s,i)=>num(prefix+'-'+s,t(['Top','Right','Bottom','Left'],['위','우','아래','좌'])[i])).join('');
    function inspector() {
      const el=current(),holder=q('#fields'),panel=q('.panel'),scroll=panel.scrollTop;
      if(!el||compare||!editing) {
        const heading=compare?t('Original','원본 대조 중'):!editing?t('Preview','미리보기'):t('Select an element','편집할 요소 선택');
        const hint=compare?t('Click Original again to see your edits.','원본을 다시 누르면 편집한 화면으로 돌아가요.'):
          !editing?t('Try the controls on the page. Choose Edit to keep adjusting the layout.','화면의 버튼을 직접 눌러 보세요. 편집으로 돌아가면 이어서 조절할 수 있어요.'):
          t('Click an element on the page or pick it from Layers.','화면을 클릭하거나 레이어에서 원하는 부분을 선택하세요.');
        holder.innerHTML='<div class="message">'+icon(compare?'eye':!editing?'play':'select')+'<b>'+heading+'</b><p>'+hint+'</p></div>';
        return;
      }
      const k=key(el),pk=parents.get(k), parent=el.parentElement;
      let path=[k];for(let up=pk;up;up=parents.get(up))path.unshift(up);
      const crumbs=path.slice(-3).map(x=>'<button data-go="'+esc(x)+'">'+esc(baseNames.get(x))+'</button>').join(icon('right'));
      const title='<div class="title"><div class="path">'+crumbs+'</div><div class="row"><strong>'+esc(selection.length>1?selection.length+t(' selected','개 선택'):baseNames.get(k))+'</strong>'+
        (pk?button('parent',t('Select parent','상위 요소 선택'),'parent'):'')+button('reset',t('Reset selection','선택 초기화'),'reset')+'</div></div>';
      if(duplicates.has(k)){
        holder.innerHTML='<div class="message">'+icon('lock')+'<b>'+esc(duplicates.get(k))+'</b>'+
          t('This ID is in use more than once. Give each item a unique key to resume editing.','여러 항목이 같은 ID를 써요. 각 항목에 고유한 키를 지정하면 다시 편집할 수 있어요.')+'</div>';return;
      }
      if(locked(k)) {
        holder.innerHTML=title+'<div class="message">'+icon('lock')+t('Show or unlock this item in Layers.','레이어에서 숨김이나 잠금을 해제하세요.')+'</div>';return;
      }
      if(selection.length>1) {
        const edges=t(['left','horizontal centers','right','top','vertical centers','bottom'],['왼쪽','가로 중심','오른쪽','위','세로 중심','아래']);
        const actions=edges.map((name,i)=>button('align'+i,t('Align '+name,name+' 맞춤'),['left','center','end'][i%3],'',i>2?'turn':'')).join('');
        holder.innerHTML=title+section('align',t('Align selection','함께 정렬'),row(actions)+(selection.length>2?pair(
          button('spreadX',t('Distribute horizontally','가로 간격 균등'),'spread',t('Horizontal','가로 간격')),
          button('spreadY',t('Distribute vertically','세로 간격 균등'),'spread',t('Vertical','세로 간격'))):'')+
          '<p>'+t('Align to the edges or center of the selection. Shift-click to add or remove items.','선택한 영역의 경계와 중심에 맞춰요. Shift를 누르고 클릭하면 선택에 추가하거나 뺄 수 있어요.')+'</p>');return;
      }
      const peers=flowPeers(pk),pos=peers.indexOf(k);
      const loc=pair(num('x','X'),num('y','Y'))+
        '<div class="wh">'+num('w','W')+num('h','H')+button('ratio',t('Lock aspect ratio','현재 가로세로 비율 잠금'),'link')+'</div>'+
        pair(num('scale',t('Scale','배율'),'%'),num('z-index',t('Z-index','겹침')))+
        '<div class="seg">'+button('resize',t('Resize the box','손잡이로 너비와 높이 변경'),null,t('Resize','크기 조절'))+
          button('scaleMode',t('Scale the box and its contents','안쪽까지 같은 비율로 조절'),null,t('Scale all','통째로 배율'))+'</div>'+
        (flowItem(el)&&peers.length>1?'<div class="row"><span class="sub">'+t('Order ','순서　')+(pos+1)+' / '+peers.length+'</span>'+
          button('earlier',t('Move earlier','앞으로 이동'),'up',t('Earlier','앞으로'))+button('later',t('Move later','뒤로 이동'),'down',t('Later','뒤로'))+'</div>':'');
      let flow='';
      if(family(el)){
        const isFlex=css(el).display.includes('flex');
        const positions={'flex-start':t('Start','시작'),center:t('Center','가운데'),'flex-end':t('End','끝')};
        flow=section('layout',t('Layout & spacing','배치와 간격'),pair(num('column-gap',t('Column','가로')),num('row-gap',t('Row','세로')))+
          (isFlex?pair(select('flex-direction',t('Direction','배치 방향'),{
            row:t('Row','가로 배치'),column:t('Column','세로 배치'),'row-reverse':t('Reverse row','가로 역순'),'column-reverse':t('Reverse column','세로 역순')}),
            select('flex-wrap',t('Wrap','줄바꿈'),{nowrap:t('No wrap','한 줄'),wrap:t('Wrap','줄바꿈')})):'')+
          pair(select('justify-content',t('Justify content','주축 정렬'),{
            normal:t('Default','기본 배치'),...positions,'space-between':t('Between','양 끝 균등'),'space-around':t('Around','사이 균등'),'space-evenly':t('Evenly','같은 간격')}),
            select('align-items',t('Align items','교차축 정렬'),{normal:t('Default','기본 정렬'),...positions,stretch:t('Stretch','늘이기'),baseline:t('Baseline','글자 기준')})));
      }
      if(pk&&flowItem(el)){
        flow='<button class="parent-gap" data-go="'+esc(pk)+'">'+icon('rows')+t('Parent spacing','묶음 간격 조정')+'<span>'+esc(baseNames.get(pk))+'</span>'+icon('right')+'</button>'+flow;
      }
      let type='';
      if(textNodes(el).length||el.matches('button,input,textarea,a,label,h1,h2,h3')||el.innerText?.trim()){
        const weights=t(['Thin','Extra light','Light','Regular','Medium','Semibold','Bold','Extra bold','Black'],['가늘게','매우 얇게','얇게','기본','중간','약간 굵게','굵게','매우 굵게','가장 굵게']);
        type=section('text',t('Text','글자'),(textNodes(el).length&&!liveText(el)?'<textarea data-field="text" rows="2" aria-label="'+t('Content','문구')+'" maxlength="20000"></textarea>':'')+
          pair(num('font-size',t('Size','크기')),select('font-weight',t('Font weight','굵기'),Object.fromEntries(weights.map((name,i)=>[(i+1)*100,(i+1)*100+' '+name]))))+
          pair(num('letter-spacing',t('Letter spacing','자간')),num('line-height',t('Line height','줄 높이')))+
          pair(color('color',t('Color','글자색')),select('text-align',t('Text alignment','글자 정렬'),{start:t('Default','기본'),left:t('Left','왼쪽'),center:t('Center','가운데'),right:t('Right','오른쪽'),justify:t('Justify','양쪽')}))+
          '<input data-field="font-family" type="text" aria-label="'+t('Font family','글꼴')+'" placeholder="'+t('Font name','글꼴 이름')+'">');
      }
      const space=section('spacing',t('Padding & margin','여백'),'<div class="sub">'+t('Padding','안쪽')+'</div><div class="sides">'+axisFields('padding')+'</div><div class="sub">'+t('Margin','바깥쪽')+'</div><div class="sides">'+axisFields('margin')+'</div>');
      const looks=section('appearance',t('Appearance','모양'),pair(num('border-radius',t('Radius','둥글기')),num('opacity',t('Opacity','불투명'),'%'))+
        pair(color('background-color',t('Fill','배경')),color('border-color',t('Stroke','선 색')))+
        pair(num('border-width',t('Stroke','선 두께')),select('border-style',t('Border style','선 스타일'),{none:t('None','선 없음'),solid:t('Solid','실선'),dashed:t('Dashed','파선'),dotted:t('Dotted','점선'),double:t('Double','이중선')})));
      const props=Object.entries(get(k).style||{}).map(([name,val])=>'<div class="prop"><button data-prop="'+esc(name)+'">'+esc(name)+'　'+esc(val)+'</button><button title="'+t('Remove property','속성 지우기')+'" data-remove="'+esc(name)+'">'+icon('close')+'</button></div>').join('');
      const custom=section('css',t('Custom CSS','CSS 직접 입력'),'<input id="property" placeholder="'+t('Property, e.g. box-shadow','속성 이름 · 예) box-shadow')+'" aria-label="'+t('CSS property','CSS 속성')+'" spellcheck="false">'+
        row('<input id="value" placeholder="0 4px 14px #0004" aria-label="'+t('CSS value','CSS 값')+'" spellcheck="false">'+button('apply',t('Apply CSS','CSS 적용'),null,t('Apply','적용'),'primary'))+props);
      const tips=[];
      if(el.matches('img,canvas,svg,video')){
        tips.push(t('One image. Lock the ratio to resize, or use Scale all.','한 장으로 조정해요. 비율을 잠그거나 통째로 배율을 써 보세요.'));
      }
      if(liveText(el))tips.push(t('Live text stays under app control. You can edit its style.','앱이 갱신하는 문구예요. 글자 모양만 바꿀 수 있어요.'));
      if(floatingItem(el))tips.push(t('Use X/Y to move and Z-index to stack. Sibling order applies to flex and grid items.','자유 배치예요. X·Y로 옮기고 겹침으로 쌓는 순서를 바꿔요. 앞뒤 이동은 Flex·Grid 항목에만 적용돼요.'));
      const help=tips.length?'<div class="tips">'+tips.map(s=>'<p>'+s+'</p>').join('')+'</div>':'';
      holder.innerHTML=title+help+section('position',t('Position & size','위치와 크기'),loc)+flow+type+space+looks+custom;
      if(act('earlier')){act('earlier').disabled=pos===0;act('later').disabled=pos===peers.length-1}
      panel.scrollTop=scroll;
    }
    function read(el,f,d=dimensions(el),s=css(el)) {
      const p=get(key(el));
      if(f==='x'||f==='y')return p[f]||0;
      if(f==='w'||f==='h')return d[f];
      if(f==='scale')return p.scale??100;
      if(f==='opacity')return round(parseFloat(s.opacity)*100);
      if(f==='text')return textNodes(el)[0]?.nodeValue||'';
      const val=s.getPropertyValue(f);
      if(f in labels)return round(parseFloat(val)||0);
      return val;
    }
    function sync() {
      const el=current();
      for(const a of ['A','B']){
        act(a).setAttribute('aria-pressed',state.active===a);act(a).disabled=!editable();
      }
      act('clone').disabled=!editable();
      act('snap',tree).setAttribute('aria-pressed',snap);
      act('undo',bar).disabled=!previous.length||!editable();
      act('redo',bar).disabled=!future.length||!editable();
      act('original',bar).setAttribute('aria-pressed',compare);
      act('mode',bar).setAttribute('aria-pressed',!editing);
      act('mode',bar).innerHTML=editing?icon('play')+t('Preview','미리보기'):icon('select')+t('Edit','편집하기');
      for(const a of ['load','resetAll'])act(a,bar).disabled=!editable();
      for(const [cmd,v] of [['ratio',keep],['resize',!scaleMode],['scaleMode',scaleMode]])act(cmd)?.setAttribute('aria-pressed',v);
      if(!el||!editable())return;
      const d=dimensions(el),s=css(el);
      for(const input of side.querySelectorAll('[data-field]')) {
        if(input===side.activeElement)continue;
        const name=input.dataset.field,v=read(el,name,d,s);
        if(input.type==='color'){
          const rgb=String(v).match(/\d+/g);
          input.value=rgb?.length>=3?'#'+rgb.slice(0,3).map(n=>Number(n).toString(16).padStart(2,'0')).join(''):'#000000';
          input.nextElementSibling.nextElementSibling.textContent=v==='rgba(0, 0, 0, 0)'?t('None','없음'):input.value;
        }else {
          if(input.tagName==='SELECT'&&![...input.options].some(o=>o.value===v))input.add(new Option(v,v));
          input.value=v;
        }
        const p=get(key(el));
        input.closest('label')?.classList.toggle('changed',p[name]!=null||p.style?.[({w:'width',h:'height'})[name]||name]!=null);
      }
    }
    function write(el,f,v,d=dimensions(el)) {
      const k=key(el),p=data(k);
      if(f==='w'||f==='h'){
        const n=clamp(v,1,100000);
        setStyle(k,f==='w'?'width':'height',px(n));
        if(keep&&d.w&&d.h)setStyle(k,f==='w'?'height':'width',px(Math.max(1,n*(f==='w'?d.h/d.w:d.w/d.h))));
      }else if(f==='x'||f==='y')p[f]=round(clamp(v,-100000,100000));
      else if(f==='scale')p.scale=round(clamp(v,1,1000));
      else if(f==='text'){if(!liveText(el)&&v.trim())p.text=v}
      else{
        let val=f==='opacity'?String(clamp(v,0,100)/100):f==='z-index'?String(Math.round(v)):f in labels?px(v):v;
        if(!allowed(f,val))return;
        setStyle(k,f,val);
        if(f==='border-width'&&v>0&&css(el).borderStyle==='none')setStyle(k,'border-style','solid');
        if(f==='z-index'&&css(el).position==='static'&&!family(el.parentElement))setStyle(k,'position','relative');
      }
    }

    function place(n,r) {
      Object.assign(n.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
    }
    function gaps(el) {
      const layer=q('#gaps',glass);
      layer.replaceChildren();
      if(!el||selection.length!==1||!css(el).display.includes('flex'))return;
      const vertical=css(el).flexDirection.startsWith('column');
      const [start,end,lo,hi]=vertical?['top','bottom','left','right']:['left','right','top','bottom'];
      const items=[...el.children].filter(n=>key(n)&&!locked(key(n))&&n.getClientRects().length&&
        !['fixed','absolute'].includes(css(n).position)).map(rect).sort((a,b)=>a[start]-b[start]);
      const clip=rect(el);
      for(let i=1;i<items.length;i++){
        const a=items[i-1],b=items[i],mid=(a[end]+b[start])/2;
        const from=Math.max(a[lo],b[lo]),to=Math.min(a[hi],b[hi]);
        if(b[start]<a[end]-.5||to-from<12||mid<clip[start]||mid>clip[end])continue;
        const handle=document.createElement('div');
        handle.dataset.gap=vertical?'row-gap':'column-gap';
        handle.style[vertical?'top':'left']=px(mid);handle.style[vertical?'left':'top']=px((from+to)/2);
        handle.title=t(vertical?'Drag to change row gap':'Drag to change column gap',(vertical?'세로':'가로')+' 간격 · 끌어서 조정');
        layer.append(handle);
      }
    }
    function overlay() {
      const el=current(),extra=q('#extra',glass);
      frame.hidden=!editable()||!el||locked(key(el))||!el.getClientRects().length;
      extra.replaceChildren();
      gaps(frame.hidden?null:el);
      if(frame.hidden)return;
      const d=dimensions(el),r=d.r;
      place(frame,r);
      frame.classList.toggle('multi',selection.length>1);
      frame.classList.toggle('tiny',r.height<32||r.width<40);
      frame.classList.toggle('above',r.bottom+28>innerHeight);
      q('#badge',glass).textContent=gesture?.gap?t('Gap ','간격 ')+read(el,gesture.field)+'px':scaleMode?(get(key(el)).scale||100)+'%':Math.round(d.w)+' × '+Math.round(d.h);
      for(const item of group().slice(1)){
        const box=document.createElement('div');place(box,rect(item));extra.append(box);
      }
    }
    // A renderer may replace its list and call edit() or select() in the same event.
    function syncNodes(){
      if(gesture||(!observer.takeRecords().length&&!rebuild))return false;
      rebuild=false;restore();scan();
      selection=selection.filter(k=>nodes.has(k));
      return true;
    }
    function render() {
      syncNodes();
      selection=selection.filter(k=>nodes.has(k));
      hover.hidden=true;apply();treeView();inspector();sync();
    }
    function schedule(rescan=false) {
      rebuild ||= rescan;
      if(raf||destroyed)return;
      raf=requestAnimationFrame(()=>{
        raf=0;if(destroyed)return;
        if(syncNodes()){
          const preserve=side.activeElement?.matches('input,textarea,select');
          if(preserve&&current()&&!locked(selection[0])&&!!q('[data-field=text]')===!!(textNodes(current()).length&&!liveText(current()))){
            apply();treeView();sync();
          }
          else render();
        }else{overlay();if(!gesture)sync()}
      });
    }
    // Include artwork that intentionally lets clicks pass through to a control below.
    function cycleAt(x,y){
      if(!editable()||gesture)return;
      const hits=document.elementsFromPoint(x,y).map(key).filter(k=>k&&!locked(k));
      const art=[];
      for(const [k,el] of nodes){
        const r=rect(el);
        if(x<r.left||x>=r.right||y<r.top||y>=r.bottom||locked(k))continue;
        const s=css(el);
        if(s.pointerEvents==='none'&&s.visibility==='visible')art.push(k);
      }
      const choices=[...new Set([...art.reverse(),...hits])];
      if(!choices.length)return;
      const next=choices[(choices.indexOf(selection[0])+1)%choices.length];
      choose(next);return next;
    }
    function point(e) {
      if(e.target.closest('[data-lt-skip],[data-layout-tuner]'))return;
      let el=e.target.closest('svg')||e.target;
      if(!e.ctrlKey&&!e.metaKey){
        const control=el.closest('button,a,input,textarea,select,[role="button"],[data-lt-group]');
        if(control&&root.contains(control))el=control;
      }
      while(el&&el!==root){
        if(key(el)&&(!locked(key(el))||duplicates.has(key(el))))return el;
        el=el.parentElement;
      }
    }
    function start(el) {
      const k=key(el),p=get(k),d=dimensions(el),scale=(p.scale??100)/100;
      const [sx,sy]=css(el).scale.split(' ').map(x=>Number(x)||1);
      return {...d,el,k,x:p.x||0,y:p.y||0,scale,ux:d.fx/sx,uy:d.fy/(sy||sx)};
    }
    function shift(a,dx,dy) {
      const p=data(a.k);
      p.x=round(a.x+dx/a.ux);p.y=round(a.y+dy/a.uy);
    }
    function align(dir) {
      const items=group().map(start);
      if(items.length<2)return;
      const vert=dir==='spreadY'||Number(dir)>=3;
      const [lo,hi,dim]=vert?['top','bottom','height']:['left','right','width'];
      const min=Math.min(...items.map(a=>a.r[lo])),max=Math.max(...items.map(a=>a.r[hi]));
      const spread=dir.startsWith('spread');
      const gap=(max-min-items.reduce((sum,a)=>sum+a.r[dim],0))/(items.length-1);
      items.sort((a,b)=>a.r[lo]-b.r[lo]);
      let pos=min;
      change(()=>{for(const a of items){
        const delta=(spread?pos:min+(max-min-a.r[dim])*(Number(dir)%3)/2)-a.r[lo];
        shift(a,vert?0:delta,vert?delta:0);pos+=gap+a.r[dim];
      }});
    }
    function lines(el) {
      const parent=el.parentElement;
      return [parent,...parent.children].filter(n=>!selection.includes(key(n))&&n.getClientRects().length&&css(n).visibility!=='hidden')
        .map(rect).filter(r=>r.width&&r.height);
    }
    function magnet(targets,points,axis) {
      let shift=0,at,best=5;
      for(const r of targets){
        const coords=axis==='x'?[r.left,r.left+r.width/2,r.right]:[r.top,r.top+r.height/2,r.bottom];
        for(const x of coords)for(const pt of points)if(Math.abs(x-pt)<best){shift=x-pt;at=x;best=Math.abs(shift)}
      }
      if(at!==undefined){
        const line=document.createElement('i');line.className=axis;line.style[axis==='x'?'left':'top']=px(at);
        guides.append(line);
      }
      return shift;
    }
    function begin(e,dir='',field='') {
      if(gesture||!editable()||!current()||locked(selection[0]))return;
      flush();hover.hidden=true;
      const a=start(current());
      gesture={dir,field,initial:field?read(a.el,field):0,a,items:group().map(start),before:json(state),
        clientX:e.clientX,clientY:e.clientY,pointer:e.pointerId,targets:lines(a.el),host:e.target.dataset.gap?glass.host:e.target,gap:!!e.target.dataset.gap};
      gesture.host.setPointerCapture?.(e.pointerId);
    }
    function move(e) {
      const g=gesture;if(!g||g.pointer!==e.pointerId)return;
      const {a,dir,field}=g,dx=e.clientX-g.clientX,dy=e.clientY-g.clientY;
      if(!g.moved&&Math.hypot(dx,dy)<2)return;
      g.moved=true;guides.replaceChildren();
      const targets=snap&&!e.altKey?g.targets:[];
      const r=a.r;
      if(field) {
        const delta=field==='row-gap'?dy/a.fy:dx/a.fx;
        write(a.el,field,g.gap?Math.max(0,Math.round(g.initial+delta)):g.initial+dx*(e.shiftKey?10:e.altKey ? .1 : 1),a);
      }else if(!dir) {
        const x=dx+magnet(targets,[r.left+dx,r.left+r.width/2+dx,r.right+dx],'x');
        const y=dy+magnet(targets,[r.top+dy,r.top+r.height/2+dy,r.bottom+dy],'y');
        for(const item of g.items)shift(item,x,y);
      }else{
        const sx=dir.includes('w')?-1:dir.includes('e')?1:0,sy=dir.includes('n')?-1:dir.includes('s')?1:0;
        const dw=sx*(dx+(sx?magnet(targets,[r[sx===1?'right':'left']+dx],'x'):0))/a.fx;
        const dh=sy*(dy+(sy?magnet(targets,[r[sy===1?'bottom':'top']+dy],'y'):0))/a.fy;
        const ratio=scaleMode||keep||e.shiftKey;
        const factor=Math.max(.01,1+(Math.abs(dw/a.w)>=Math.abs(dh/a.h)?dw/a.w:dh/a.h));
        if(scaleMode)data(a.k).scale=round(clamp(a.scale*factor*100,1,1000));
        else{
          if(sx||ratio)setStyle(a.k,'width',px(Math.max(1,ratio?a.w*factor:a.w+dw)));
          if(sy||ratio)setStyle(a.k,'height',px(Math.max(1,ratio?a.h*factor:a.h+dh)));
        }
        // Pin the opposite edge even when a parent centers or right-aligns the item.
        shift(a,0,0);apply();
        const b=rect(a.el);
        shift(a,r.left-b.left+(r.width-b.width)*(1-sx)/2,r.top-b.top+(r.height-b.height)*(1-sy)/2);
      }
      apply();sync();
    }
    function stop(cancel=false) {
      if(!gesture)return;
      const g=gesture;gesture=null;
      if(g.host.hasPointerCapture?.(g.pointer))g.host.releasePointerCapture(g.pointer);
      guides.replaceChildren();
      if(cancel){state=JSON.parse(g.before);render()}
      else if(g.moved)finish(g.before);
      else if(g.cycle){selection=g.cycle;cycleAt(g.clientX,g.clientY)}
      if(rebuild)schedule();
    }
    on(root,'pointerdown',e=>{
      if(!editable()||e.button!==0||gesture||e.target.closest('[data-lt-skip]'))return;
      if(e.target.closest('[data-layout-tuner]'))return;
      const el=point(e),cycle=e.altKey&&!e.shiftKey?selection.slice():null;
      e.preventDefault();e.stopImmediatePropagation();document.activeElement?.blur();
      if(!el){if(cycle)cycleAt(e.clientX,e.clientY);else{selection=[];render()}return}
      if(e.shiftKey){choose(key(el),true);return}
      if(!selection.includes(key(el)))choose(key(el));
      begin(e);if(gesture&&cycle)gesture.cycle=cycle;
    },true);
    on(root,'pointermove',e=>{
      if(!editable()||gesture)return;
      const el=point(e);
      hover.hidden=!el||selection.includes(key(el));if(!hover.hidden)place(hover,rect(el));
    },true);
    on(root,'pointerleave',()=>hover.hidden=true);
    for(const type of ['click','dblclick','auxclick','dragstart','mousedown','pointerup','contextmenu','submit','keydown']){
      on(root,type,e=>{
        if(!editable()||e.target.closest('[data-lt-skip],[data-layout-tuner]'))return;
        e.preventDefault();e.stopImmediatePropagation();
        if(type==='dblclick'&&!e.altKey&&current()){
          const target=e.target.closest('svg')||e.target;
          if(nodes.has(key(target))&&!locked(key(target)))choose(key(target));
          const text=q('[data-field="text"]');if(text){text.closest('details').open=true;text.select()}
        }
      },true);
    }
    on(glass,'pointerdown',e=>{
      const {dir,gap}=e.target.dataset;
      if(dir||gap||e.target.id==='badge'){e.preventDefault();begin(e,dir,gap)}
    });
    for(const shadow of [side,tree]){
      const pane=q('aside',shadow);
      const head=q('.sideHead',shadow);
      let offset;
      on(head,'pointerdown',e=>{
        if(!pane.classList.contains('fixed')||e.target.closest('button')||e.button!==0)return;
        const r=rect(pane);
        offset=[r.left-e.clientX,r.top-e.clientY];head.setPointerCapture(e.pointerId);e.preventDefault();
      });
      on(head,'pointermove',e=>{
        if(!offset)return;
        const x=clamp(e.clientX+offset[0],0,Math.max(0,innerWidth-pane.offsetWidth));
        const y=clamp(e.clientY+offset[1],0,Math.max(0,innerHeight-pane.offsetHeight));
        Object.assign(pane.style,{left:px(x),top:px(y),right:'auto',bottom:'auto'});queuePanels();
      });
      on(head,'lostpointercapture',()=>offset=null);
    }
    on(side,'pointerdown',e=>{if(e.target.dataset.scrub&&e.button===0){e.preventDefault();side.activeElement?.blur();begin(e,'',e.target.dataset.scrub)}});
    on(window,'pointermove',move,true);
    on(window,'pointerup',e=>{if(e.pointerId===gesture?.pointer)stop()},true);
    on(window,'pointercancel',()=>stop(true),true);
    on(window,'blur',()=>stop(true));
    function input(e) {
      const node=e.target,f=node.dataset.field, el=current();
      if(!f||!el||!editable()||locked(selection[0]))return;
      if(node.type==='number'&&!Number.isFinite(node.valueAsNumber))return;
      if(!pending)pending={before:json(state),d:dimensions(el)};
      write(el,f,node.type==='number'?node.valueAsNumber:node.value,pending.d);
      apply();sync();
    }
    on(side,'input',input);
    on(side,'change',e=>{if(e.target.dataset.field){flush();sync()}});
    on(side,'focusout',e=>{
      if(!e.target.dataset.field)return;
      flush();queueMicrotask(()=>{if(!destroyed)sync()});
    });
    on(side,'contextmenu',e=>{
      const f=e.target.closest('.num')?.querySelector('input')?.dataset.field;if(!f)return;
      e.preventDefault();
      change(()=>{const p=data(selection[0]);if(['x','y','scale'].includes(f))delete p[f];else setStyle(selection[0],({w:'width',h:'height'})[f]||f,null)});
    });
    on(side,'toggle',e=>{
      if(!e.target.matches('details'))return;
      if(e.target.open)closed.delete(e.target.dataset.section);else closed.add(e.target.dataset.section);
    },true);
    on(side,'keydown',e=>{
      if(e.key==='Escape'&&pending){state=JSON.parse(pending.before);pending=null;render();return}
      if(e.target.id==='value'&&e.key==='Enter')action('apply');
      if(e.target.type==='number'&&['ArrowUp','ArrowDown'].includes(e.key)){
        e.preventDefault();
        e.target.value=round(Number(e.target.value)+(e.key==='ArrowUp'?1:-1)*(e.shiftKey?10:e.altKey ? .1 : 1));input(e);
      }
      if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.dataset.field)e.target.blur();
    });

    function load(input) {
      const next=parse(input);
      change(()=>{state=next;compare=false;editing=true});
      tell(t('Both variants loaded.','두 시안을 불러왔어요.'));
    }
    function save(name) {
      const a=document.createElement('a');a.download=name||id.replace(/[^\w가-힣-]/g,'-')+'.layout.json';
      a.href=URL.createObjectURL(new Blob([jsonPretty(pack())],{type:'application/json'}));a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),1500);
    }
    const jsonPretty=v=>json(v,null,2);
    // Only the explicit action below writes to a project. Edits and undo stay local.
    function issue(){
      switch(problem){
        case 'permission':return t('Reconnect the file to read it first.','파일을 다시 연결해 저장값을 확인하세요.');
        case 'conflict':return t('The saved layout changed. Reload it before saving.','다른 곳에서 변경됐어요. 저장한 배치를 다시 열어 주세요.');
        case 'read':return t('Could not read the layout. Retry or export JSON.','저장값을 읽지 못했어요. 다시 열거나 JSON으로 내보내세요.');
        case 'wrong-file':return t('Choose a new file or one for this screen.','새 파일이나 이 화면의 파일을 선택하세요.');
        case 'write':return t('Save failed. Retry or export JSON.','저장 실패 · 다시 시도하거나 JSON으로 내보내세요.');
      }
    }
    function projectView(){
      const {kind,path,time}=project,file=kind==='file',download=kind==='download';
      const retry=['permission','conflict','read'].includes(problem);
      const changed=json(state)!==(baseline||json(empty()));
      const label=busy==='read'?t('Opening…','불러오는 중…'):busy?t('Saving…','저장 중…'):
        problem==='permission'?t('Reconnect file','파일 다시 연결'):retry?t('Reload layout','저장값 다시 열기'):
        download?t('Download JSON','JSON 내려받기'):file?t('Save to file','파일에 저장'):t('Save to project','프로젝트에 저장');
      const b=act('projectSave',bar);
      b.innerHTML=icon(retry?'reset':download?'out':'save')+esc(label);
      b.setAttribute('aria-label',label);b.title=label+' · '+path;b.disabled=!!busy||compare;
      b.classList.toggle('dirty',changed&&!busy);
      const read=act('projectRead',bar),restore=act('recover',bar),as=act('fileAs',bar);
      read.hidden=download||file&&!baseline&&!retry;read.disabled=!!busy||compare;
      as.hidden=!file||!baseline&&!problem;as.disabled=!!busy||compare;
      restore.hidden=!recoverDraft;restore.disabled=!!busy||!editable();
      const when=time?new Date(time).toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit'}):'';
      const saved=(file?t('File saved','파일 저장됨'):t('Project saved','프로젝트 저장됨'))+(when?' · '+when:'');
      const description=busy?label:issue()||(download?t('Move the download to','내려받은 파일을 옮길 위치'):
        baseline&&!changed?saved:changed?t('Unsaved changes','아직 저장하지 않은 변경'):
        file?t('Choose a file on first save','첫 저장 때 파일을 선택하세요'):t('Project destination','프로젝트 저장 위치'));
      const info=description+'\n'+path;
      const status=q('#projectStatus',tree);
      status.textContent=info;status.title=info;status.classList.toggle('error',!!problem);
      q('#saveInfo',bar).textContent=info;
    }
    async function readProject(manual){
      if(busy||destroyed)return false;
      const before=json(state);
      busy='read';problem='';projectView();
      try{
        const snapshot=await project.read(manual);
        if(destroyed)return false;
        if(snapshot===null){baseline='';return true}
        const next=parse(snapshot);baseline=json(next);
        if(before!==baseline&&(manual||!edited)&&!pending&&!gesture&&before===json(state)){
          if(manual)previous.push(before);
          if(edited||hasDraft)recoverDraft=state;
          state=next;future.length=0;render();
          if(recoverDraft)tell(t('Saved layout opened. Recover your draft under Export.','저장한 배치를 열었어요. 내보내기에서 초안을 복원할 수 있어요.'));
        }
        return true;
      }catch(e){
        problem=e.message==='permission'?'permission':'read';
        if(!destroyed)tell(issue());return false;
      }finally{
        busy='';if(!destroyed)projectView();
      }
    }
    async function saveProject(as){
      if(!project||destroyed||busy||gesture||compare)return false;
      flush();
      if(!as&&['permission','read','conflict'].includes(problem)){await readProject(true);return false}
      if(project.kind==='download'){
        save(project.name);
        tell(t('Move the downloaded file to ','내려받은 파일을 옮길 위치 · ')+project.path);
        return false;
      }
      const snapshot=pack(),sent=json(state),prior=problem;
      busy='write';problem='';projectView();
      try{
        parse(snapshot);
        if(await project.write(snapshot,as)===false)throw Error('write');
        if(destroyed)return true;
        baseline=sent;
        if(project.kind==='app')project.time=Date.now();
        if(options.storage!==false&&project.kind!=='file'&&json(state)===sent)try{
          if(localStorage.getItem(storeKey)===json(snapshot))localStorage.removeItem(storeKey);
        }catch{/* The explicit save already succeeded. */}
        tell(t('Saved · ','저장 완료 · ')+project.path);
        return true;
      }catch(e){
        if(e.name==='AbortError'){problem=prior;return false}
        if(project.kind==='download'){
          if(!destroyed)tell(t('File access is blocked. Choose Download JSON.','파일 선택이 차단됐어요. JSON 내려받기를 눌러 주세요.'));
          return false;
        }
        problem=as&&prior?prior:['conflict','permission','wrong-file'].includes(e.message)?e.message:'write';
        if(!destroyed)tell(issue());return false;
      }finally{
        busy='';if(!destroyed)projectView();
      }
    }

    async function copy() {
      const text=jsonPretty({page:id,variant:state.active,changes:active()});
      try{await navigator.clipboard.writeText(text);tell(t('Changes copied.','현재 시안의 변경 내용을 복사했어요.'))}
      catch{
        const block=document.createElement('textarea');block.value=text;block.style.cssText='position:fixed;inset:15% 20%;z-index:2147483647;width:60%;height:60%';
        document.body.append(block);block.select();
        if(document.execCommand('copy')){block.remove();tell(t('Copied.','복사했어요.'))}
        else{tell(t('Press Ctrl+C, then click outside.','Ctrl+C로 복사한 뒤 바깥을 클릭하세요.'));block.onblur=()=>block.remove()}
      }
    }
    function mode(value) {
      stop(true);flush();editing=!!value;compare=false;
      if(editing)root.style.setProperty('touch-action','none','important');else restoreTouch();
      positionDocks();
      render();options.onMode?.(editing);
      if(editing&&options.focusOnEdit)requestAnimationFrame(()=>{
        if(!destroyed&&editing&&!document.fullscreenElement)options.focusOnEdit.scrollIntoView({block:'start',behavior:'instant'});
      });
    }
    // Locale is an editor preference. It never enters the design or undo stacks.
    function localize() {
      chrome();
      if(options.onLocaleChange){
        options.onLocaleChange(locale);
        // Re-index a translated host once, before we reapply edits and restore input drafts.
        observer.takeRecords();
        scan();
      }else for(const [k,el] of nodes)baseNames.set(k,label(el,t));
      positionDocks();
    }
    function setLocale(next) {
      if(!['ko','en'].includes(next)||next===locale||destroyed||gesture)return;
      flush();
      const drafts=['property','value'].map(id=>[id,q('#'+id)?.value]);
      const focused=bar.activeElement?.dataset.act;
      restore();locale=next;
      if(options.storage!==false)try{localStorage.setItem(languageKey,locale)}catch{/* Session only. */}
      localize();render();
      for(const [id,value] of drafts)if(value&&q('#'+id))q('#'+id).value=value;
      if(focused?.startsWith('lang-'))act('lang-'+locale,bar).focus({preventScroll:true});
    }
    function action(cmd,k=selection[0],multi=false) {
      if(gesture)return;
      flush();
      const menu=q('.menu',bar);
      if(cmd==='files'){if(menu.hidden)openMenu(menu);else closeMenu();return}
      closeMenu();
      if(cmd==='lang-ko'||cmd==='lang-en'){setLocale(cmd.slice(5));return}
      if(cmd==='original'){compare=!compare;render();return}
      if(cmd==='mode'){mode(!editing);return}
      if(cmd==='projectSave'||cmd==='fileAs'){saveProject(cmd==='fileAs');return}
      if(cmd==='projectRead'){readProject(true);return}
      if(cmd==='recover'&&recoverDraft&&editable()){
        const draft=recoverDraft;recoverDraft=null;
        change(()=>{state=draft});return;
      }
      if(cmd==='closeLayers'){
        if(!docks.layers)options.onCloseLayers();
        else{
          setPanel('layers',false);
          act('layers',bar).focus({preventScroll:true});
        }
        return;
      }
      if(docks[cmd]){
        setPanel(cmd);return;
      }
      if(cmd==='save'){save();return}
      if(cmd==='copy'){copy();return}
      if(!editable())return;
      if(cmd==='load'){q('input[type=file]',bar).click();return}
      if(cmd==='undo'||cmd==='redo'){cmd==='undo'?undo(previous,future):undo(future,previous);return}
      if(cmd==='A'||cmd==='B'){state.active=cmd;store();render();return}
      if(cmd==='clone'){
        change(()=>{const other=state.active==='A'?'B':'A';state.variants[other]=structuredClone(active());state.active=other});
        tell(t('Copied to '+state.active+'. Use Undo to restore.','시안 '+state.active+'에 복제했어요. 실행 취소로 복원할 수 있어요.'));return;
      }
      if(cmd==='resetAll'){change(()=>state.variants[state.active]={});return}
      if(cmd==='snap'){snap=!snap;sync();return}
      if(!nodes.has(k))return;
      if(cmd==='choose'){
        if(drawer()&&!multi){setPanel('inspector',true);act('layers',bar).focus({preventScroll:true})}
        choose(k,multi);return;
      }
      if(cmd==='fold'){if(collapsed.has(k))collapsed.delete(k);else collapsed.add(k);treeView();return}
      if(duplicates.has(k))return;
      if(cmd==='lock'||cmd==='hide'){
        const f=cmd==='lock'?'locked':'hidden';
        change(()=>data(k)[f]=!get(k)[f]);return;
      }
      if(cmd==='parent'){choose(parents.get(k));return}
      if(cmd==='reset'){change(()=>{for(const id of selection)delete active()[id]});return}
      if(locked(k))return;
      if(cmd==='ratio'){keep=!keep;sync();return}
      if(cmd==='resize'||cmd==='scaleMode'){scaleMode=cmd==='scaleMode';sync();overlay();return}
      if(cmd==='earlier'||cmd==='later'){
        const i=flowPeers(parents.get(k)).indexOf(k);
        reorder(k,i+(cmd==='earlier'?-1:1));return;
      }
      if(cmd.startsWith('align')||cmd.startsWith('spread')){align(cmd.replace('align',''));return}
      if(cmd==='apply'){
        const name=q('#property').value.trim(),v=q('#value').value.trim();
        if(!allowed(name,v)){tell(t('Check the property and unit. URLs are disabled.','속성과 단위를 확인하세요. 외부 주소는 사용할 수 없어요.'));return}
        change(()=>setStyle(k,name,v));
      }
    }
    for(const part of [side,tree,bar])on(part,'click',e=>{
      const b=e.target.closest('button');if(!b||b.disabled)return;
      const {go,act:cmd,prop,remove}=b.dataset;
      if(go){choose(go);q('[data-section="layout"]')?.setAttribute('open','')}
      else if(prop){q('#property').value=prop;q('#value').value=get(selection[0]).style[prop];q('#value').select()}
      else if(remove)change(()=>setStyle(selection[0],remove,null));
      else if(cmd)action(cmd,b.closest('[data-node]')?.dataset.node,e.shiftKey);
    });
    on(window,'pointerdown',e=>{if(!e.composedPath().includes(q('.files',bar)))closeMenu()},true);
    on(bar,'change',async e=>{
      const file=e.target.files?.[0];if(!file)return;
      e.target.value='';
      try{const text=await file.text();if(!destroyed)load(text)}catch{tell(t('Cannot load this file. Your edits are unchanged.','파일을 불러올 수 없어요. 이전 값은 유지돼요.'))}
    });
    let moving;
    on(tree,'dragstart',e=>{
      moving=e.target.closest('[data-node]')?.dataset.node;
      if(!moving||!editable()||locked(moving)){e.preventDefault();return}
      e.dataTransfer.setData('text/plain',moving);e.dataTransfer.effectAllowed='move';
    });
    on(tree,'dragover',e=>{
      const item=e.target.closest('[data-node]');
      if(moving&&item&&parents.get(item.dataset.node)===parents.get(moving)){e.preventDefault();item.classList.add('drop')}
    });
    on(tree,'dragleave',e=>e.target.closest('[data-node]')?.classList.remove('drop'));
    on(tree,'drop',e=>{
      e.preventDefault();const target=e.target.closest('[data-node]')?.dataset.node;
      if(!moving||!target||parents.get(target)!==parents.get(moving)||floatingItem(nodes.get(target)))return;
      const from=moving;moving=null;reorder(from,flowPeers(parents.get(from)).indexOf(target));choose(from);
    });
    on(tree,'dragend',()=>{moving=null;tree.querySelectorAll('.drop').forEach(n=>n.classList.remove('drop'))});
    on(window,'keydown',e=>{
      if(e.key==='Escape'&&!q('.menu',bar).hidden){
        e.preventDefault();closeMenu();act('files',bar).focus({preventScroll:true});return;
      }
      if(!editable()||e.defaultPrevented||e.composedPath()[0]?.closest?.('input,select,textarea,[contenteditable="true"]'))return;
      const mod=e.ctrlKey||e.metaKey, letter=e.key.toLowerCase();
      if(e.key==='Escape'){
        if(gesture)stop(true);
        else if(drawer())action('closeLayers');
        else if(selection.length){selection=[];render()}
        return;
      }
      if(gesture)return;
      if(mod&&['z','y'].includes(letter)){e.preventDefault();action(letter==='y'||e.shiftKey?'redo':'undo');return}
      if(!current())return;
      if(mod&&e.key==='ArrowUp'){e.preventDefault();action('parent');return}
      if(locked(selection[0]))return;
      const delta={ArrowLeft:['x',-1],ArrowRight:['x',1],ArrowUp:['y',-1],ArrowDown:['y',1]}[e.key];
      if(delta&&!mod){
        e.preventDefault();const [field,sign]=delta;
        change(()=>selection.forEach(k=>{if(!locked(k))data(k)[field]=round((get(k)[field]||0)+sign*(e.shiftKey?10:1))}));
      }
    },true);
    const observer=new MutationObserver(()=>schedule(true));
    const resize=new ResizeObserver(()=>schedule());
    on(window,'scroll',()=>schedule(),true);on(window,'resize',()=>schedule());
    if(options.initial)state=parse(options.initial);
    else if(options.storage!==false)try{
      const s=localStorage.getItem(storeKey);
      if(s){state=parse(s);hasDraft=true}
    }catch{note='read'}
    scan();placeTools();localize();
    const selected=options.selected||root.querySelector('[data-lt-start]')?.dataset.lt;
    if(selected&&nodes.has(selected))selection=[selected];
    mode(options.edit!==false);
    observer.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['data-lt','data-lt-name','id','data-lt-live','data-lt-skip']});resize.observe(root);
    const ready=project?readProject(false):Promise.resolve(false);
    return {
      get locale(){return locale},setLocale,ready,saveProject:()=>saveProject(false),
      select:choose, edit:mode, export:pack, load, undo:()=>action('undo'),redo:()=>action('redo'),
      setPanel,panelLayout,diagnostics,cycleAt,
      refresh:()=>schedule(true),measure:()=>schedule(),
      destroy(){
        destroyed=true;stop(true);flush();observer.disconnect();resize.disconnect();controller.abort();
        clearTimeout(popTimer);cancelAnimationFrame(raf);cancelAnimationFrame(layoutFrame);
        panelResize.disconnect();closeMenu();restore();restoreTouch();
        for(const [host,hidden] of resetHosts)host.hidden=hidden;
        for(const args of oldInsets)workspace.style.setProperty(...args);
        for(const host of hosts)host.remove();
      }
    };
  }
  window.LayoutTuner=Object.freeze({version:'1.0.0',mount});
})();
