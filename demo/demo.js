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
$('#drawer').onclick=()=>$('#layers').classList.toggle('visible');
$('#layers').addEventListener('click',e=>{if(e.composedPath().some(n=>n.dataset?.act==='choose'))$('#layers').classList.remove('visible')});
$('#help').onclick=()=>$('#guide').showModal();
function hud() {
  for(const el of screen.querySelectorAll('[data-icon]')){
    const key=el.dataset.icon;
    el.innerHTML='<svg viewBox="0 0 48 48" stroke="#694126" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-label="그림">'+paths[key]+'</svg>';
  }
  const place=$('#place');let energy=72,fruit=12,paused=false;
  for(const el of screen.querySelectorAll('.stop'))el.onclick=()=>{
    for(const n of screen.querySelectorAll('.stop'))n.classList.toggle('here',n===el);
    place.textContent=el.innerText;
  };
  $('#pause').onclick=()=>{paused=!paused;$('#pause span').textContent=paused?'▷':'Ⅱ';place.textContent=paused?'쉬는 중':'다시 출발'};
  $('#feed').onclick=()=>{
    if(energy===100||!fruit){place.textContent='활력이 가득해!';return}
    energy=Math.min(100,energy+10);fruit--;$('#fill').style.width=energy+'%';
    $('#energy').textContent=energy+' / 100';$('[data-lt=apples] b').textContent=fruit+' / 15';
    place.textContent='단풍이 간식을 먹었어';
  };
  for(const el of screen.querySelectorAll('.command button,.talents button'))el.onclick=()=>{
    place.textContent=el.getAttribute('aria-label')||el.innerText;
    if(el.dataset.lt==='explore'){$('#money').textContent=(Number($('#money').textContent.replaceAll(',',''))+15).toLocaleString('ko-KR');place.textContent='탐험 보상 +15'}
  };
}
// A normal app with no editor directives. DOM IDs identify repeated content.
function planner() {
  const entries=[
    ['sketch','메인 화면 스케치','스튜디오','10:00',true],
    ['palette','색상 팔레트 정리','브랜딩','13:30',false],
    ['review','프로토타입 리뷰','스튜디오','15:00',false],
    ['walk','저녁 산책','개인','18:00',false]
  ];
  let filter=0;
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
    n.onclick=()=>{checked=!checked;set();update()};set();tasks.append(n);
  }
  entries.forEach(task);update();
  for(const [i,d] of [...'월화수목금토일'].entries()){
    const n=document.createElement('button');n.id='day'+i;n.innerHTML='<span>'+d+'</span><b>'+(i+14)+'</b>';
    n.classList.toggle('on',i===2);
    n.onclick=()=>{mark($('.days').children,i);$('.paper header small').textContent='12월 '+(i+14)+'일 · '+d+'요일'};
    $('.days').append(n);
  }
  function show(i){filter=i;mark($('.filters').children,i);update()}
  for(const [i,n] of [...$('.filters').children].entries())n.onclick=()=>show(i);
  for(const [i,n] of [...document.querySelectorAll('.rail button')].entries())n.onclick=()=>{
    mark(document.querySelectorAll('.rail button'),i);$('.paper h1').textContent=n.textContent;show(i);
  };
  $('#addTask').onclick=()=>{
    const num=tasks.children.length+1;
    task(['task'+num,'새 일정 '+num,'개인','19:00',false]);show(0);tasks.scrollTop=tasks.scrollHeight;
  };
}
function openScene(next){
  if(next===scene)return;
  editor?.destroy();scene=next;auto=true;
  for(const n of document.querySelectorAll('[data-scene]'))n.setAttribute('aria-pressed',n.dataset.scene===scene);
  const game=scene==='hud';
  screen.replaceChildren($('#'+scene).content.cloneNode(true));
  $('#screenName').textContent=game?'여우의 숲':'Daybook';
  $('#sourceKind').textContent=game?'새 화면':'기존 화면';
  if(game)hud();else planner();
  fit();
  editor=LayoutTuner.mount(screen,{
    id:game?'fox-forest':'daybook',toolbar:$('#toolbar'),inspector:$('#inspector'),layers:$('#layers'),
    selected:game?'actions':'addTask',expandDepth:2,
    onMode(edit){screen.toggleAttribute('data-edit',edit);$('.workspace').classList.toggle('preview',!edit);
      $('#hint').innerHTML=edit?'<kbd>Ctrl</kbd> 안쪽 선택　 <kbd>Shift</kbd> 여러 개 선택　 <kbd>↑↓</kbd> 1px 이동':game?'지도와 간식, 탐험 버튼을 눌러 봐.':'일정을 체크하고 필터를 바꿔 봐.'}
  });
  if(!game)editor.select('addTask');
}
for(const n of document.querySelectorAll('[data-scene]'))n.onclick=()=>openScene(n.dataset.scene);
openScene(location.hash==='#app'?'app':'hud');
