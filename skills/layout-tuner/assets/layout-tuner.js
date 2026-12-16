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
  const family = el => /flex|grid/.test(css(el).display);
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
  const tagNames={BUTTON:'버튼',IMG:'이미지',SVG:'그림',A:'링크',INPUT:'입력',SECTION:'영역',HEADER:'머리말',DIV:'묶음',SPAN:'글자',P:'문단',H1:'제목',H2:'제목',H3:'제목',MAIN:'화면'};
  function label(el) {
    return (el.dataset.ltName || el.getAttribute('aria-label') || el.title || el.alt ||
      ((el.children.length<2||el.matches('a,button')) && el.textContent.trim()) || el.dataset.lt ||
      el.id || tagNames[el.tagName] || el.localName).replace(/\s+/g,' ').slice(0,42);
  }
  function dimensions(el) {
    const s=css(el), r=rect(el), num=k=>parseFloat(s[k])||0;
    const w=num('width')+(s.boxSizing==='border-box'?0:num('paddingLeft')+num('paddingRight')+num('borderLeftWidth')+num('borderRightWidth'));
    const h=num('height')+(s.boxSizing==='border-box'?0:num('paddingTop')+num('paddingBottom')+num('borderTopWidth')+num('borderBottomWidth'));
    const width=el.offsetWidth && Math.abs(w-el.offsetWidth)<1?w:el.offsetWidth||r.width;
    const height=el.offsetHeight && Math.abs(h-el.offsetHeight)<1?h:el.offsetHeight||r.height;
    return {w:round(width),h:round(height),fx:r.width/width||1,fy:r.height/height||1,r};
  }

  function mount(root, options={}) {
    if(typeof root==='string') root=document.querySelector(root);
    if(!(root instanceof HTMLElement))throw Error('편집할 HTML 영역이 필요해.');
    const id=options.id||root.id||location.pathname, storeKey='layout-tuner:v1:'+id;
    const controller=new AbortController(), clean=controller.signal, hosts=[];
    const on=(el,name,fn,capture=false)=>el.addEventListener(name,fn,{capture,signal:clean});
    function surface(container,name,html) {
      const host=document.createElement('div');host.dataset.layoutTuner=name;
      if(!container)host.style.cssText='position:static;height:0;width:0;display:block';
      (container||document.body).append(host);hosts.push(host);
      const shadow=host.attachShadow({mode:'open'});
      shadow.innerHTML=(cssText?'<style>'+cssText+'</style>':'<link rel="stylesheet" href="'+esc(options.stylesheet||stylesheet)+'">')+html;
      return shadow;
    }
    const bar=surface(options.toolbar,'toolbar','<div class="toolbar '+(options.toolbar?'':'floating')+'">'+
      (options.layers?'':button('layers','레이어 열기·닫기','layers'))+
      (options.inspector?'':button('inspector','속성 열기·닫기','panel'))+
      button('undo','실행 취소 · Ctrl+Z','back')+button('redo','다시 실행 · Ctrl+Shift+Z','forward')+
      '<i></i>'+button('original','원본 대조','eye','원본','hasLabel')+button('mode','편집과 미리보기 전환','play','미리보기','hasLabel')+
      '<div class="files">'+button('files','저장과 내보내기','out','내보내기','primary')+
      '<div class="menu" hidden>'+button('save','JSON으로 저장','out','JSON으로 저장')+button('load','JSON 불러오기','box','JSON 불러오기')+
      button('copy','변경 내용 복사','copy','변경 내용 복사')+button('resetAll','현재 시안 초기화','reset','현재 시안 초기화')+
      '<input hidden type="file" accept=".json,application/json"></div></div></div>');
    const side=surface(options.inspector,'inspector','<aside class="panel '+(options.inspector?'':'fixed')+'">'+
      '<div class="sideHead"><strong>속성</strong><div class="variants">'+button('A','시안 A',null,'A')+button('B','시안 B',null,'B')+'</div>'+
      button('clone','현재 시안을 반대쪽에 복제','copy')+'</div><div id="fields"></div><div id="notice" role="status"></div></aside>');
    const tree=surface(options.layers,'layers','<aside class="layers '+(options.layers?'':'fixed left')+'"><div class="sideHead"><strong>레이어</strong>'+
      button('snap','가장자리와 중심에 맞추기 · Alt로 잠시 해제','snap')+'</div><div id="tree"></div><div id="changes"></div></aside>');
    const glass=surface(null,'overlay','<div class="glass"><div id="hover" hidden></div><div id="extra"></div><div id="gaps"></div><div id="guides"></div><div id="frame" hidden>'+
      ['nw','n','ne','e','se','s','sw','w'].map(d=>'<b data-dir="'+d+'"></b>').join('')+'<span id="badge" title="선택한 묶음 이동"></span></div></div><div class="toast" role="status" hidden></div>');
    const q=(s,host=side)=>host.querySelector(s);
    const act=(key,host=side)=>q('[data-act="'+key+'"]',host);
    const frame=q('#frame',glass), hover=q('#hover',glass), guides=q('#guides',glass);
    let state=empty(), selection=[], compare=false, editing=true, snap=true, keep=false, scaleMode=false;
    let nodes=new Map(), keys=new WeakMap(), baseNames=new Map(), parents=new Map(), children=new Map();
    const collapsed=new Set(), originals=new Map(), words=new Map(), previous=[], future=[], closed=new Set();
    let gesture=null, pending=null, raf=0, rebuild=false, destroyed=false, first=true, note='', popTimer;
    const docks={layers:q('.fixed',tree),inspector:q('.fixed',side)};
    const narrow=matchMedia('(max-width:680px)');
    const shown={layers:!narrow.matches,inspector:true};
    const oldTouch=[root.style.touchAction,root.style.getPropertyPriority('touch-action')];
    const restoreTouch=()=>root.style.setProperty('touch-action',...oldTouch);
    function positionDocks(){
      for(const [name,pane] of Object.entries(docks))if(pane){
        pane.classList.toggle('minimized',!editing||!shown[name]);
        act(name,bar).setAttribute('aria-pressed',editing&&shown[name]);
        act(name,bar).disabled=!editing;
      }
    }
    on(narrow,'change',()=>{
      shown.layers=!narrow.matches;
      for(const pane of Object.values(docks))pane?.removeAttribute('style');
      positionDocks();
    });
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
      const used=new Set();
      function walk(parent,pk,depth) {
        const list=[],counts=new Map();children.set(pk,list);
        for(const el of parent.children) {
          if(el.matches(skip)||!(el instanceof HTMLElement||el instanceof SVGSVGElement))continue;
          const signature=fingerprint(el),idx=counts.get(signature)||0;
          counts.set(signature,idx+1);
          const fallback=(pk||'~')+'/'+signature+'['+idx+']';
          let k=el.dataset.lt||el.id||keys.get(el)||fallback;
          if(!safeKey(k)||used.has(k))k=fallback;
          while(used.has(k))k+='~';
          used.add(k);keys.set(el,k);nodes.set(k,el);list.push(k);parents.set(k,pk);
          baseNames.set(k,active()[k]?.name||state.variants.A[k]?.name||state.variants.B[k]?.name||label(el));
          if(first && depth>=(options.expandDepth??1))collapsed.add(k);
          if(!el.matches('svg,select,textarea,canvas,video,audio,iframe'))walk(el,k,depth+1);
        }
      }
      walk(root,'',0);first=false;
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
        const el=nodes.get(k);if(!el)continue;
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
        if(p.text!=null) {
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
      const fail=()=>{throw Error('이 화면과 같은 형식의 조정 파일을 골라 줘.')};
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
      note='';const snapshot=pack();
      if(options.storage!==false)try{localStorage.setItem(storeKey,json(snapshot))}catch{note='자동 저장 불가 · JSON으로 저장해 줘.'}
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
    const locked=k=>ancestor(k,p=>p.locked||p.hidden);
    function choose(k,multi=false) {
      if(!nodes.has(k))return;
      flush();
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
    function reorder(k,to) {
      const parent=nodes.get(k)?.parentElement;
      if(!parent||!family(parent)||locked(k))return;
      const list=listFor(parents.get(k)),i=list.indexOf(k);
      if(to<0||to>=list.length||i===to)return;
      list.splice(i,1);list.splice(to,0,k);
      change(()=>list.forEach((x,n)=>setStyle(x,'order',String(n))));
    }

    function treeView() {
      const container=q('#tree',tree),scroll=container.scrollTop;
      function branch(pk,depth) {
        return listFor(pk).map(k=>{
          const el=nodes.get(k), has=children.get(k)?.length>0, folded=collapsed.has(k), p=get(k);
          const type=el.matches('img,svg,canvas')?'image':has?(family(el)?'rows':'box'):textNodes(el).length?'type':'box';
          return '<div class="node '+(selection.includes(k)?'selected ':'')+(locked(k)?'muted':'')+'" style="--d:'+depth+'" data-node="'+esc(k)+'" draggable="'+(editable()&&family(el.parentElement)&&!locked(k))+'">'+
            (has?button('fold',folded?'펼치기':'접기',folded?'right':'down'):'<i></i>')+
            '<button class="choose" title="'+esc(baseNames.get(k))+'" data-act="choose">'+icon(type)+'<span>'+esc(baseNames.get(k))+'</span>'+(now()[k]?'<em></em>':'')+'</button>'+
            button('lock',p.locked?'잠금 풀기':'위치 잠금',p.locked?'lock':'open','',p.locked?'pin':'reveal')+
            button('hide',p.hidden?'다시 표시':'숨기기',p.hidden?'hidden':'eye','',p.hidden?'pin':'reveal')+
            '</div>'+(has&&!folded?branch(k,depth+1):'');
        }).join('');
      }
      container.innerHTML=branch('',0);container.scrollTop=scroll;
      const missing=Object.keys(active()).filter(k=>!nodes.has(k)).length;
      q('#changes',tree).textContent=note||('시안 '+state.active+'  ·  '+Object.keys(active()).length+'개 수정'+(missing?'  ·  화면 밖 '+missing+'개':options.storage===false?'':'  ·  자동 저장'));
    }
    const labels={x:'가로 이동',y:'세로 이동',w:'너비',h:'높이',scale:'전체 배율',opacity:'불투명도',
      'font-size':'글자 크기','letter-spacing':'자간','line-height':'줄 높이','border-radius':'모서리',
      'border-width':'선 두께','column-gap':'가로 간격','row-gap':'세로 간격','z-index':'쌓임 순서',
      'padding-top':'위 안쪽 여백','padding-right':'오른쪽 안쪽 여백','padding-bottom':'아래 안쪽 여백','padding-left':'왼쪽 안쪽 여백',
      'margin-top':'위 바깥 여백','margin-right':'오른쪽 바깥 여백','margin-bottom':'아래 바깥 여백','margin-left':'왼쪽 바깥 여백'};
    const num=(k,name,unit='')=>'<label class="num" title="'+labels[k]+' · 숫자 옆을 끌어 조절 · 우클릭으로 복원"><span data-scrub="'+k+'">'+name+'</span><input type="number" step="any" aria-label="'+labels[k]+'" data-field="'+k+'"><small>'+unit+'</small></label>';
    const select=(k,name,opts)=>'<select data-field="'+k+'" aria-label="'+name+'" title="'+name+'">'+Object.entries(opts).map(([val,desc])=>'<option value="'+val+'">'+desc+'</option>').join('')+'</select>';
    const pair=(a,b)=>'<div class="pair">'+a+b+'</div>';
    const row=html=>'<div class="row">'+html+'</div>';
    const section=(title,body)=>'<details data-section="'+title+'" '+(closed.has(title)?'':'open')+'><summary>'+title+icon('down')+'</summary>'+body+'</details>';
    const color=(k,title)=>'<label class="color"><input data-field="'+k+'" aria-label="'+title+'" type="color"><span>'+title+'</span><code></code></label>';
    const axisFields=prefix=>['top','right','bottom','left'].map((s,i)=>num(prefix+'-'+s,['위','우','아래','좌'][i])).join('');
    function inspector() {
      const el=current(),holder=q('#fields'),panel=q('.panel'),scroll=panel.scrollTop;
      if(!el||compare||!editing) {
        holder.innerHTML='<div class="message">'+icon(compare?'eye':!editing?'play':'select')+'<b>'+(compare?'원본 대조 중':!editing?'미리보기':'편집할 요소 선택')+'</b><p>'+
          (compare?'원본을 다시 누르면 편집한 화면으로 돌아가.':!editing?'화면의 버튼을 직접 눌러 봐. 편집으로 돌아가면 이어서 조절할 수 있어.':'화면을 클릭하거나 왼쪽 레이어에서 원하는 부분을 골라 봐.')+'</p></div>';
        return;
      }
      const k=key(el),pk=parents.get(k), parent=el.parentElement;
      let path=[k];for(let up=pk;up;up=parents.get(up))path.unshift(up);
      const crumbs=path.slice(-3).map(x=>'<button data-go="'+esc(x)+'">'+esc(baseNames.get(x))+'</button>').join(icon('right'));
      const title='<div class="title"><div class="path">'+crumbs+'</div><div class="row"><strong>'+esc(selection.length>1?selection.length+'개 선택':baseNames.get(k))+'</strong>'+
        (pk?button('parent','상위 요소 선택','parent'):'')+button('reset','선택 초기화','reset')+'</div></div>';
      if(locked(k)) {
        holder.innerHTML=title+'<div class="message">'+icon('lock')+'숨김 또는 잠금 상태야. 레이어에서 다시 켜 줘.</div>';return;
      }
      if(selection.length>1) {
        const actions=['왼쪽','가로 중심','오른쪽','위','세로 중심','아래'].map((name,i)=>button('align'+i,name+' 맞춤',['left','center','end'][i%3],'',i>2?'turn':'')).join('');
        holder.innerHTML=title+section('함께 정렬',row(actions)+(selection.length>2?pair(button('spreadX','가로 간격 균등','spread','가로 간격'),button('spreadY','세로 간격 균등','spread','세로 간격')):'')+'<p>선택한 영역의 바깥 경계와 중심에 맞춰. Shift를 누르고 클릭하면 선택에 추가하거나 뺄 수 있어.</p>');return;
      }
      const peers=listFor(pk),pos=peers.indexOf(k);
      const loc=pair(num('x','X'),num('y','Y'))+
        '<div class="wh">'+num('w','W')+num('h','H')+button('ratio','현재 가로세로 비율 잠금','link')+'</div>'+
        pair(num('scale','배율','%'),num('z-index','겹침'))+
        '<div class="seg">'+button('resize','손잡이로 너비와 높이 변경',null,'크기 조절')+button('scaleMode','안쪽까지 같은 비율로 조절',null,'통째로 배율')+'</div>'+
        (family(parent)&&peers.length>1?'<div class="row"><span class="sub">순서　'+(pos+1)+' / '+peers.length+'</span>'+button('earlier','앞으로 이동','up','앞으로')+button('later','뒤로 이동','down','뒤로')+'</div>':'');
      let flow='';
      if(family(el)){
        const isFlex=css(el).display.includes('flex');
        flow=section('배치와 간격',pair(num('column-gap','가로'),num('row-gap','세로'))+
          (isFlex?pair(select('flex-direction','배치 방향',{row:'가로 배치',column:'세로 배치','row-reverse':'가로 역순','column-reverse':'세로 역순'}),select('flex-wrap','줄바꿈',{nowrap:'한 줄',wrap:'줄바꿈'})):'')+
          pair(select('justify-content','주축 정렬',{normal:'기본 배치','flex-start':'시작',center:'가운데','flex-end':'끝','space-between':'양 끝 균등','space-around':'사이 균등','space-evenly':'같은 간격'}),select('align-items','교차축 정렬',{normal:'기본 정렬','flex-start':'시작',center:'중앙','flex-end':'끝',stretch:'늘이기',baseline:'글자 기준'})));
      }
      if(pk&&family(parent)){
        flow='<button class="parent-gap" data-go="'+esc(pk)+'">'+icon('rows')+'묶음 간격 조정<span>'+esc(baseNames.get(pk))+'</span>'+icon('right')+'</button>'+flow;
      }
      let type='';
      if(textNodes(el).length||el.matches('button,input,textarea,a,label,h1,h2,h3')||el.innerText?.trim()){
        type=section('글자', (textNodes(el).length?'<textarea data-field="text" rows="2" aria-label="문구" maxlength="20000"></textarea>':'')+
          pair(num('font-size','크기'),select('font-weight','굵기',Object.fromEntries([100,200,300,400,500,600,700,800,900].map(n=>[n,n+' 굵기']))))+
          pair(num('letter-spacing','자간'),num('line-height','줄 높이'))+
          pair(color('color','글자색'),select('text-align','글자 정렬',{start:'기본',left:'왼쪽',center:'가운데',right:'오른쪽',justify:'양쪽'}))+
          '<input data-field="font-family" type="text" aria-label="글꼴" placeholder="글꼴 이름">');
      }
      const space=section('여백','<div class="sub">안쪽</div><div class="sides">'+axisFields('padding')+'</div><div class="sub">바깥쪽</div><div class="sides">'+axisFields('margin')+'</div>');
      const looks=section('모양',pair(num('border-radius','둥글기'),num('opacity','불투명','%'))+pair(color('background-color','배경'),color('border-color','선 색'))+pair(num('border-width','선 두께'),select('border-style','선 스타일',{none:'선 없음',solid:'실선',dashed:'파선',dotted:'점선',double:'이중선'})));
      const props=Object.entries(get(k).style||{}).map(([name,val])=>'<div class="prop"><button data-prop="'+esc(name)+'">'+esc(name)+'　'+esc(val)+'</button><button title="속성 지우기" data-remove="'+esc(name)+'">'+icon('close')+'</button></div>').join('');
      const custom=section('CSS 직접 입력','<input id="property" placeholder="속성 이름 · 예) box-shadow" aria-label="CSS 속성" spellcheck="false">'+
        row('<input id="value" placeholder="0 4px 14px #0004" aria-label="CSS 값" spellcheck="false">'+button('apply','CSS 적용',null,'적용','primary'))+props);
      holder.innerHTML=title+section('위치와 크기',loc)+flow+type+space+looks+custom;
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
      act('mode',bar).innerHTML=editing?icon('play')+'미리보기':icon('select')+'편집하기';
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
          input.nextElementSibling.nextElementSibling.textContent=v==='rgba(0, 0, 0, 0)'?'없음':input.value;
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
      else if(f==='text'){if(v.trim())p.text=v}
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
        handle.title=(vertical?'세로':'가로')+' 간격 · 끌어서 조정';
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
      q('#badge',glass).textContent=gesture?.gap?'간격 '+read(el,gesture.field)+'px':scaleMode?(get(key(el)).scale||100)+'%':Math.round(d.w)+' × '+Math.round(d.h);
      for(const item of group().slice(1)){
        const box=document.createElement('div');place(box,rect(item));extra.append(box);
      }
    }
    function render() {
      selection=selection.filter(k=>nodes.has(k));
      hover.hidden=true;apply();treeView();inspector();sync();
    }
    function schedule(rescan=false) {
      rebuild ||= rescan;
      if(raf||destroyed)return;
      raf=requestAnimationFrame(()=>{
        raf=0;if(destroyed)return;
        if(rebuild&&!gesture){
          const preserve=side.activeElement?.matches('input,textarea,select');
          rebuild=false;restore();scan();
          if(preserve&&current()){apply();treeView();sync()}
          else render();
        }else{overlay();if(!gesture)sync()}
      });
    }
    function point(e) {
      if(e.target.closest('[data-lt-skip],[data-layout-tuner]'))return;
      let el=e.target.closest('svg')||e.target;
      if(!e.ctrlKey&&!e.metaKey){
        const control=el.closest('button,a,input,textarea,select,[role="button"],[data-lt-group]');
        if(control&&root.contains(control))el=control;
      }
      while(el&&el!==root){
        if(key(el)&&!locked(key(el)))return el;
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
      if(rebuild)schedule();
    }
    on(root,'pointerdown',e=>{
      if(!editable()||e.button!==0||gesture||e.target.closest('[data-lt-skip]'))return;
      const el=point(e);
      e.preventDefault();e.stopImmediatePropagation();document.activeElement?.blur();
      if(!el){selection=[];render();return}
      if(e.shiftKey){choose(key(el),true);return}
      if(!selection.includes(key(el)))choose(key(el));
      begin(e);
    },true);
    on(root,'pointermove',e=>{
      if(!editable()||gesture)return;
      const el=point(e);
      hover.hidden=!el||selection.includes(key(el));if(!hover.hidden)place(hover,rect(el));
    },true);
    on(root,'pointerleave',()=>hover.hidden=true);
    for(const type of ['click','dblclick','auxclick','dragstart','mousedown','pointerup','contextmenu','submit','keydown']){
      on(root,type,e=>{
        if(!editable()||e.target.closest('[data-lt-skip]'))return;
        e.preventDefault();e.stopImmediatePropagation();
        if(type==='dblclick'&&current()){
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
      const pane=q('.fixed',shadow);if(!pane)continue;
      const head=q('.sideHead',shadow);
      let offset;
      on(head,'pointerdown',e=>{
        if(e.target.closest('button')||e.button!==0)return;
        const r=rect(pane);
        offset=[r.left-e.clientX,r.top-e.clientY];head.setPointerCapture(e.pointerId);e.preventDefault();
      });
      on(head,'pointermove',e=>{
        if(!offset)return;
        const x=clamp(e.clientX+offset[0],0,Math.max(0,innerWidth-pane.offsetWidth));
        const y=clamp(e.clientY+offset[1],0,Math.max(0,innerHeight-pane.offsetHeight));
        Object.assign(pane.style,{left:px(x),top:px(y),right:'auto',bottom:'auto'});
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
      if(!f||!el||!editable())return;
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
      tell('두 시안을 불러왔어.');
    }
    function save() {
      const a=document.createElement('a');a.download=id.replace(/[^\w가-힣-]/g,'-')+'.layout.json';
      a.href=URL.createObjectURL(new Blob([jsonPretty(pack())],{type:'application/json'}));a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),1500);
    }
    const jsonPretty=v=>json(v,null,2);
    async function copy() {
      const text=jsonPretty({page:id,variant:state.active,changes:active()});
      try{await navigator.clipboard.writeText(text);tell('현재 시안의 변경 내용을 복사했어.')}
      catch{
        const block=document.createElement('textarea');block.value=text;block.style.cssText='position:fixed;inset:15% 20%;z-index:2147483647;width:60%;height:60%';
        document.body.append(block);block.select();
        if(document.execCommand('copy')){block.remove();tell('복사했어.')}
        else{tell('Ctrl+C로 복사한 뒤 바깥을 클릭해.');block.onblur=()=>block.remove()}
      }
    }
    function mode(value) {
      stop(true);flush();editing=!!value;compare=false;
      if(editing)root.style.setProperty('touch-action','none','important');else restoreTouch();
      positionDocks();
      render();options.onMode?.(editing);
    }
    function action(cmd,k=selection[0],multi=false) {
      if(gesture)return;
      flush();
      const menu=q('.menu',bar);
      if(cmd==='files'){menu.hidden=!menu.hidden;return}
      menu.hidden=true;
      if(cmd==='original'){compare=!compare;render();return}
      if(cmd==='mode'){mode(!editing);return}
      if(docks[cmd]){
        shown[cmd]=!shown[cmd];positionDocks();return;
      }
      if(cmd==='save'){save();return}
      if(cmd==='copy'){copy();return}
      if(!editable())return;
      if(cmd==='load'){q('input[type=file]',bar).click();return}
      if(cmd==='undo'||cmd==='redo'){cmd==='undo'?undo(previous,future):undo(future,previous);return}
      if(cmd==='A'||cmd==='B'){state.active=cmd;store();render();return}
      if(cmd==='clone'){
        change(()=>{const other=state.active==='A'?'B':'A';state.variants[other]=structuredClone(active());state.active=other});
        tell('시안 '+state.active+'에 복제했어. 실행 취소로 복원할 수 있어.');return;
      }
      if(cmd==='resetAll'){change(()=>state.variants[state.active]={});return}
      if(cmd==='snap'){snap=!snap;sync();return}
      if(!nodes.has(k))return;
      if(cmd==='choose'){choose(k,multi);return}
      if(cmd==='fold'){if(collapsed.has(k))collapsed.delete(k);else collapsed.add(k);treeView();return}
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
        const i=listFor(parents.get(k)).indexOf(k);
        reorder(k,i+(cmd==='earlier'?-1:1));return;
      }
      if(cmd.startsWith('align')||cmd.startsWith('spread')){align(cmd.replace('align',''));return}
      if(cmd==='apply'){
        const name=q('#property').value.trim(),v=q('#value').value.trim();
        if(!allowed(name,v)){tell('속성 이름이나 단위를 확인해 줘. 외부 주소는 사용할 수 없어.');return}
        change(()=>setStyle(k,name,v));
      }
    }
    for(const part of [side,tree,bar])on(part,'click',e=>{
      const b=e.target.closest('button');if(!b||b.disabled)return;
      const {go,act:cmd,prop,remove}=b.dataset;
      if(go){choose(go);q('[data-section="배치와 간격"]')?.setAttribute('open','')}
      else if(prop){q('#property').value=prop;q('#value').value=get(selection[0]).style[prop];q('#value').select()}
      else if(remove)change(()=>setStyle(selection[0],remove,null));
      else if(cmd)action(cmd,b.closest('[data-node]')?.dataset.node,e.shiftKey);
    });
    on(window,'pointerdown',e=>{if(!e.composedPath().includes(q('.files',bar)))q('.menu',bar).hidden=true},true);
    on(bar,'change',async e=>{
      const file=e.target.files?.[0];if(!file)return;
      e.target.value='';
      try{const text=await file.text();if(!destroyed)load(text)}catch{tell('불러오지 못했어. 파일 형식을 확인해 줘. 이전 값은 그대로야.')}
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
      if(!moving||!target||parents.get(target)!==parents.get(moving))return;
      const from=moving;moving=null;reorder(from,listFor(parents.get(from)).indexOf(target));choose(from);
    });
    on(tree,'dragend',()=>{moving=null;tree.querySelectorAll('.drop').forEach(n=>n.classList.remove('drop'))});
    on(window,'keydown',e=>{
      if(!editable()||e.defaultPrevented||e.composedPath()[0]?.closest?.('input,select,textarea,[contenteditable="true"]'))return;
      const mod=e.ctrlKey||e.metaKey, letter=e.key.toLowerCase();
      if(e.key==='Escape'){
        if(gesture)stop(true);else if(!q('.menu',bar).hidden)q('.menu',bar).hidden=true;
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
    const observer=new MutationObserver(list=>{if(list.some(m=>m.type==='childList'))schedule(true)});
    const resize=new ResizeObserver(()=>schedule());
    on(window,'scroll',()=>schedule(),true);on(window,'resize',()=>schedule());
    if(options.initial)state=parse(options.initial);
    else if(options.storage!==false)try{const s=localStorage.getItem(storeKey);if(s)state=parse(s)}catch{note='저장된 초안을 읽지 못했어.'}
    scan();
    const selected=options.selected||root.querySelector('[data-lt-start]')?.dataset.lt;
    if(selected&&nodes.has(selected))selection=[selected];
    mode(options.edit!==false);
    observer.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['data-lt','data-lt-name','id']});resize.observe(root);
    return {
      select:choose, edit:mode, export:pack, load, undo:()=>action('undo'),redo:()=>action('redo'),
      refresh:()=>schedule(true),measure:()=>schedule(),
      destroy(){
        destroyed=true;stop(true);flush();observer.disconnect();resize.disconnect();controller.abort();
        clearTimeout(popTimer);cancelAnimationFrame(raf);restore();restoreTouch();
        for(const host of hosts)host.remove();
      }
    };
  }
  window.LayoutTuner=Object.freeze({mount});
})();
