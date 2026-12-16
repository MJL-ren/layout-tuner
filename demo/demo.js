const $=s=>document.querySelector(s);
const paths={
  coin:'<circle cx="24" cy="24" r="20" fill="#f5a823"/><circle cx="24" cy="23" r="15" fill="#ffdb59"/><path fill="#d98928" d="m24 10 9 13-9 13-9-13Z"/>',
  gem:'<path fill="#55d6f6" d="M3 19 13 7h22l10 12-21 24Z"/><path fill="#198ccc" d="M3 19h42L24 43Z"/><path d="m14 19 10 24 10-24L24 7Z" fill="#c1fbff"/>',
  apple:'<path fill="#f26e4d" d="M24 13Q3 4 5 25T24 42Q42 46 43 24T24 13Z"/><path fill="#8cce6a" d="M24 12Q22 0 41 3Q37 15 24 12Z"/><path d="M24 15 19 3M11 26q0-6 5-7" stroke="#fff4af" stroke-width="3"/>',
  pine:'<path fill="#335554" d="M24 2 45 14v20L24 46 3 34V14Z"/><path d="M24 7 13 22h5l-8 10h11v7h6v-7h11l-8-10h5Z" fill="#9ad389"/>',
  house:'<path fill="#ffe4a3" d="M8 19h32v24H8Z"/><path fill="#e45f35" d="M2 22 24 3l22 19Z"/><path d="M19 43V30h10v13" fill="#874832"/>',
  tent:'<path fill="#ffbe56" d="m3 40 21-32 21 32Z"/><path fill="#553a2a" d="m15 40 9-15 9 15Z"/><path d="M19 3 30 16M30 3 18 16"/>',
  star:'<path fill="#ffcf4e" d="m24 3 6 13 15 2-11 10 3 16-13-8-13 8 3-16L3 18l15-2Z"/><path fill="#fff1a5" stroke="none" d="m24 8 4 12-4 5-13-5 9-1Z"/>',
  heart:'<path fill="#f7766e" d="M24 43C-13 17 12-5 24 14 38-5 61 18 24 43Z"/><path d="M11 20q0-5 5-6" stroke="white" stroke-width="3"/>',
  leaf:'<path fill="#8bc961" d="M10 39Q-2 14 40 4Q47 41 10 39Z"/><path d="M6 44 34 12M23 27l-3-10M16 34l13-3"/>',
  pouch:'<path fill="#d58b3d" d="m14 5 9 3 12-3-6 11Q56 45 24 44T18 16Z"/><path d="M14 16h20" stroke="#fff1a9" stroke-width="4"/><circle cx="24" cy="31" r="6" fill="#ffdb69"/>',
  book:'<path fill="#ffdc90" d="M3 9Q14 6 24 13 36 6 45 9v30q-10-3-21 4Q13 36 3 39Z"/><path fill="none" d="M24 13v30M9 17l10 3M9 23l10 3M30 19l10-3"/>',
  compass:'<circle cx="24" cy="24" r="20" fill="#f3d891"/><circle cx="24" cy="24" r="15" fill="#396765"/><path d="M33 10 27 28 15 38l6-18Z" fill="#fff9cf"/><path d="M33 10 27 28l-6-8Z" fill="#f37742"/>'
};
const screen=$('#surface'), viewport=$('#viewport'), mat=$('#mat'), size=$('#size');
// Only the example owns these translations. Host applications keep their own copy.
let locale,editing=true;
const tr=(en,ko)=>locale==='en'?en:ko;
const demoText={
  '예시 화면':'Examples','게임 HUD':'Game HUD','기존 앱':'Existing app','레이어 열기':'Open layers',
  '축소':'Zoom out','확대':'Zoom in','화면에 맞추기':'Fit to view','사용법':'Help','사용법 닫기':'Close help',
  '숲 탐험 화면':'Forest adventure','상단 정보':'Status bar','지역 안내':'Region','지역 문장':'Region crest',
  '지역과 날짜':'Chapter and region','이끼빛 골짜기':'Moss Valley','보유 자원':'Resources',
  '금화':'Coins','보석':'Gems','식량':'Food','휴식 전환':'Pause or resume','지도와 동료':'Map and companion',
  '탐험 지도':'Map','숲 배경':'Forest backdrop','솔잎 야영지':'Pine Camp','바람개비 마을':'Windmill Village',
  '별빛 언덕':'Star Hill','동료 정보창':'Companion panel','동료 이름표':'Nameplate','단풍':'Maple',
  '초상 틀':'Portrait frame','여우 초상':'Fox portrait','별 등급':'Stars','상태 수치':'Stats',
  '활력':'Energy','활력 막대':'Energy bar','친밀도':'Bond','친밀도 막대':'Bond bar',
  '동료 특기':'Companion skills','잎새 걸음':'Leaf step','별빛 찾기':'Stargazing','수집':'Gather','교감':'Connect',
  '간식 주기':'Give treat','하단 버튼 묶음':'Action bar','가방':'Bag','기록':'Journal','동료':'Party','탐험 시작':'Explore','그림':'Icon',
  '일정 화면':'Planner','사이드 메뉴':'Sidebar','나의 일정':'My schedule','오늘 할 일':'Today',
  '완료한 일':'Completed','프로젝트':'Projects','스튜디오':'Studio','브랜딩':'Branding','개인':'Personal',
  '제이미':'Jamie','이번 주 일정':'This week','일정 상단':'Schedule header','오늘 날짜':'Current date',
  '일정 추가':'Add task','요일':'Weekdays','목록 상단':'List header','할 일':'Tasks',
  '상태 필터':'Status filter','전체':'All','진행 중':'Active','완료':'Done','할 일 목록':'Task list',
  '오늘의 진행률':'Daily progress','메인 화면 스케치':'Sketch the home screen','색상 팔레트 정리':'Refine the palette',
  '프로토타입 리뷰':'Review the prototype','저녁 산책':'Evening walk'
};
// Bind the original demo nodes once. Never search or replace the user's edited strings.
function bindDemoCopy(root) {
  const entries=[];
  function bind(node){
    const value=node.nodeValue,original=value.trim();
    if(Object.hasOwn(demoText,original))entries.push([node,value.replace(original,demoText[original]),value]);
  }
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  while(walker.nextNode())bind(walker.currentNode);
  for(const el of root.querySelectorAll('[aria-label],[title],[data-lt-name]')){
    for(const attr of ['aria-label','title','data-lt-name'])if(el.hasAttribute(attr))bind(el.getAttributeNode(attr));
  }
  return ()=>{for(const [node,en,ko] of entries)node.nodeValue=tr(en,ko)};
}
const localizeFrame=bindDemoCopy(document.body);
function helpText(){
  $('#guide h1').textContent=tr('Adjust a layout','화면 조정하기');
  $('#guide p').textContent=tr('The HUD uses named groups. Daybook uses its existing HTML. Both examples share the same inspector.','게임 HUD에는 처음부터 묶음마다 이름을 붙였어요. 기존 앱은 원래 HTML을 그대로 사용해요. 같은 속성 패널로 두 화면을 편집할 수 있어요.');
  const tips=[
    [tr('Select','요소 선택'),tr('Click a button to select it. Ctrl-click or Cmd-click for the label or icon inside. Ctrl or Cmd + ↑ selects the parent.','클릭하면 버튼 전체를, Ctrl이나 Cmd를 누르고 클릭하면 안쪽 글자와 그림을 선택해요. Ctrl 또는 Cmd + ↑로 상위 묶음을 선택하세요.')],
    [tr('Resize and scale','크기와 배율'),tr('Drag a handle or enter W and H in pixels. Drag the W or H label to fine-tune a value. Scale all also resizes the contents.','손잡이를 끌거나 W와 H에 픽셀 값을 입력하세요. 항목 이름을 끌어서 조절할 수도 있어요. 통째로 배율을 고르면 안쪽 글자와 그림도 함께 커져요.')],
    [tr('Spacing and order','간격과 순서'),tr('Drag the pink handles between buttons. Select Parent spacing to edit the group. Drag siblings in Layers or use Earlier and Later.','버튼 사이의 분홍색 손잡이를 끌어 보세요. 묶음 간격 조정으로 상위 묶음을 선택할 수 있어요. 순서는 앞으로·뒤로 또는 같은 묶음의 레이어를 끌어 바꾸세요.')],
    [tr('Select several items','여러 개 선택'),tr('Shift-click items to move them together. Select three or more to distribute them evenly. Hold Alt to bypass snapping.','Shift를 누르고 여러 항목을 선택하면 함께 이동해요. 세 개부터 간격을 균등하게 맞출 수 있어요. Alt를 누르면 자동 맞춤이 잠시 꺼져요.')],
    [tr('Undo','수정 취소'),tr('Esc cancels a drag. Ctrl+Z undoes an edit and Ctrl+Shift+Z redoes it. Right-click a number field to reset it.','Esc로 끌던 동작을 취소하세요. Ctrl+Z로 되돌리고 Ctrl+Shift+Z로 다시 실행해요. 숫자칸을 우클릭하면 그 값만 복원돼요.')],
    [tr('Compare and save','비교와 저장'),tr('Select A or B, then save. The project file keeps both variants and your selection. The local server writes to ui-layouts. Offline, choose a file there or move the download there. Export lets you reload a layout or restore a browser draft.','A와 B 중 적용할 쪽을 고른 뒤 저장하세요. 두 시안과 선택한 쪽을 함께 기록해요. 로컬 서버에서는 ui-layouts에 저장돼요. 단독 파일이라면 이 폴더에 직접 저장하거나 내려받은 파일을 옮기세요. 내보내기에서 저장한 배치나 남아 있는 초안을 불러올 수 있어요.')],
    [tr('Preview','미리보기'),tr('Try the controls without editing. Use the four-corner icon next to the zoom level to fit the screen.','선택선을 끄고 실제 버튼을 눌러 보세요. 배율 옆 네 모서리를 누르면 화면 크기에 맞게 보여요.')]
  ];
  $('#guide dl').replaceChildren(...tips.flatMap(([term,desc])=>[Object.assign(document.createElement('dt'),{textContent:term}),Object.assign(document.createElement('dd'),{textContent:desc})]));
}
function hint(){
  $('#hint').innerHTML=editing?
    tr('<kbd>Ctrl</kbd> Select inside　 <kbd>Shift</kbd> Multi-select　 <kbd>↑↓</kbd> Nudge 1px','<kbd>Ctrl</kbd> 안쪽 선택　 <kbd>Shift</kbd> 여러 개 선택　 <kbd>↑↓</kbd> 1px 이동'):
    scene==='hud'?tr('Pick a location, give Maple a treat or explore.','지도와 간식, 탐험 버튼을 눌러 보세요.'):tr('Check off a task or change the filter.','일정을 체크하고 필터를 바꿔 보세요.');
}

let editor,zoom=1,scene,auto=true;
function fit() {
  const pad=parseFloat(getComputedStyle(mat).paddingLeft)*2;
  if(auto)zoom=Math.max(.12,Math.min((viewport.clientWidth-pad)/1200,(viewport.clientHeight-pad)/780));
  screen.style.transform='scale('+zoom+')';
  size.style.width=1200*zoom+'px';size.style.height=780*zoom+'px';
  $('#fit').textContent=Math.round(zoom*100)+'%';
  editor?.measure();
}
function zoomBy(n){auto=false;zoom=Math.max(.15,Math.min(2.5,zoom+n));fit()}
$('#plus').onclick=()=>zoomBy(.1);$('#minus').onclick=()=>zoomBy(-.1);
$('#fit').onclick=$('#fitIcon').onclick=()=>{auto=true;fit()};
new ResizeObserver(fit).observe(viewport);
const compact=matchMedia('(max-width:980px)');
const layers=$('#layers'),drawer=$('#drawer'),shade=$('#layerShade');
function showLayers(open,focus=true){
  const overlay=compact.matches&&open;
  layers.hidden=!open;
  shade.hidden=!overlay;
  drawer.hidden=open&&!compact.matches;
  drawer.setAttribute('aria-expanded',String(open));
  $('.desk').inert=overlay;
  $('#inspector').inert=overlay;
  if(focus)(open?layers:drawer).focus({preventScroll:true});
}
showLayers(!compact.matches,false);
compact.addEventListener('change',()=>showLayers(!compact.matches,false));
drawer.onclick=()=>showLayers(true);
shade.onclick=()=>showLayers(false);
$('.top').addEventListener('click',()=>{
  if(!shade.hidden)showLayers(false,false);
},true);
layers.addEventListener('click',e=>{
  if(compact.matches&&e.composedPath().some(n=>n.dataset?.act==='choose'))showLayers(false);
});
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!shade.hidden&&!$('#guide').open){
    e.preventDefault();showLayers(false);
  }
},true);
$('#help').onclick=()=>$('#guide').showModal();
function hud() {
  for(const el of screen.querySelectorAll('[data-icon]')){
    const key=el.dataset.icon;
    el.innerHTML='<svg viewBox="0 0 48 48" stroke="#694126" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-label="그림">'+paths[key]+'</svg>';
  }
  const place=$('#place');let energy=72,fruit=12,paused=false;
  let announcement=()=>tr('Windmill Village','바람개비 마을');
  const refresh=()=>place.firstChild.nodeValue=announcement();
  function show(message){announcement=message;refresh()}
  for(const el of screen.querySelectorAll('.stop'))el.onclick=()=>{
    for(const n of screen.querySelectorAll('.stop'))n.classList.toggle('here',n===el);
    show(()=>el.innerText);
  };
  $('#pause').onclick=()=>{paused=!paused;$('#pause span').textContent=paused?'▷':'Ⅱ';show(()=>paused?tr('Resting','쉬는 중'):tr('On the trail','다시 출발'))};
  $('#feed').onclick=()=>{
    if(energy===100||!fruit){show(()=>tr('Full energy!','활력이 가득해!'));return}
    energy=Math.min(100,energy+10);fruit--;$('#fill').style.width=energy+'%';
    $('#energy').textContent=energy+' / 100';$('[data-lt=apples] b').textContent=fruit+' / 15';
    show(()=>tr('Treat given','간식 완료'));
  };
  for(const el of screen.querySelectorAll('.command button,.talents button'))el.onclick=()=>{
    show(()=>el.getAttribute('aria-label')||el.innerText);
    if(el.dataset.lt==='explore'){$('#money').textContent=(Number($('#money').textContent.replaceAll(',',''))+15).toLocaleString('ko-KR');show(()=>tr('Reward +15','탐험 보상 +15'))}
  };
  return refresh;
}
// A normal app with no editor directives. DOM IDs identify repeated content.
function planner() {
  const entries=[
    ['sketch','메인 화면 스케치','스튜디오','10:00',true],
    ['palette','색상 팔레트 정리','브랜딩','13:30',false],
    ['review','프로토타입 리뷰','스튜디오','15:00',false],
    ['walk','저녁 산책','개인','18:00',false]
  ];
  let filter=0,day=2,section=0;
  const weekdays=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],days=[...'월화수목금토일'];
  const extra=[];
  function refresh(){
    [...$('.days').children].forEach((button,i)=>button.firstChild.firstChild.nodeValue=tr(weekdays[i],days[i]));
    $('.paper header small').firstChild.nodeValue=tr(weekdays[day]+', Dec '+(day+14),'12월 '+(day+14)+'일 · '+days[day]+'요일');
    $('.paper h1').firstChild.nodeValue=document.querySelectorAll('.rail button')[section].textContent;
    for(const [item,n] of extra){
      item.children[1].firstChild.nodeValue=tr('New task ','새 일정 ')+n;
      item.children[2].firstChild.nodeValue=tr('Personal','개인');
    }
  }
  const tasks=$('.tasks');
  const mark=(items,idx)=>[...items].forEach((el,i)=>el.classList.toggle('on',i===idx));
  function update(){
    let visible=0,done=0;
    for(const el of tasks.children){
      const checked=el.getAttribute('aria-pressed')==='true';
      if(checked)done++;
      el.hidden=filter===1?checked:filter===2?!checked:false;
      if(!el.hidden)visible++;
    }
    $('#count').textContent=visible;const pct=Math.round(done/tasks.children.length*100)+'%';
    $('.progress b').textContent=pct;$('.progress i').style.width=pct;
  }
  function task([id,title,tag,time,checked]){
    const n=document.createElement('button');n.id=id;
    n.innerHTML='<i></i><span></span><small></small><time></time>';
    n.children[1].textContent=title;n.children[2].textContent=tag;n.children[3].textContent=time;
    function set(){n.setAttribute('aria-pressed',checked);n.firstChild.textContent=checked?'✓':''}
    n.onclick=()=>{checked=!checked;set();update()};set();tasks.append(n);return n;
  }
  entries.forEach(task);update();
  for(const [i,d] of days.entries()){
    const n=document.createElement('button');n.id='day'+i;n.innerHTML='<span>'+d+'</span><b>'+(i+14)+'</b>';
    n.classList.toggle('on',i===2);
    n.onclick=()=>{day=i;mark($('.days').children,i);refresh()};
    $('.days').append(n);
  }
  function show(i){filter=i;mark($('.filters').children,i);update()}
  for(const [i,n] of [...$('.filters').children].entries())n.onclick=()=>show(i);
  for(const [i,n] of [...document.querySelectorAll('.rail button')].entries())n.onclick=()=>{
    section=i;mark(document.querySelectorAll('.rail button'),i);refresh();show(i);
  };
  $('#addTask').onclick=()=>{
    const num=tasks.children.length+1;
    extra.push([task(['task'+num,'새 일정 '+num,'개인','19:00',false]),num]);refresh();show(0);tasks.scrollTop=tasks.scrollHeight;
  };
  return refresh;
}
function openScene(next){
  if(next===scene)return;
  editor?.destroy();scene=next;auto=true;
  for(const n of document.querySelectorAll('[data-scene]'))n.setAttribute('aria-pressed',n.dataset.scene===scene);
  const game=scene==='hud';
  screen.replaceChildren($('#'+scene).content.cloneNode(true));
  const refresh=game?hud():planner(),copy=bindDemoCopy(screen);
  fit();
  editor=LayoutTuner.mount(screen,{
    id:game?'fox-forest':'daybook',project:'auto',toolbar:$('#toolbar'),inspector:$('#inspector'),layers,
    onCloseLayers:()=>showLayers(false),
    selected:game?'actions':'addTask',expandDepth:2,locale,
    onLocaleChange(language){
      locale=language;
      document.documentElement.lang=locale;
      document.title='Layout Tuner · '+tr('Layout editor','화면 편집실');
      localizeFrame();copy();refresh();helpText();hint();
      $('#screenName').textContent=game?tr('Fox Forest','여우의 숲'):'Daybook';
      $('#sourceKind').textContent=game?tr('New screen','새 화면'):tr('Existing screen','기존 화면');
    },
    onMode(edit){
      editing=edit;screen.toggleAttribute('data-edit',edit);$('.workspace').classList.toggle('preview',!edit);hint();
    }
  });
  if(!game)editor.select('addTask');
}
for(const n of document.querySelectorAll('[data-scene]'))n.onclick=()=>openScene(n.dataset.scene);
openScene(location.hash==='#app'?'app':'hud');
