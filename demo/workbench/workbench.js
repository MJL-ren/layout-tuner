// Host integration. All editor access goes through LayoutTuner's public surface.
const $=s=>document.querySelector(s);
const lab=$('#lab'),viewport=$('#viewport'),scene=$('#scene'),space=$('#space');
let tuner,menu='build',locale='ko',editing=true,showDuplicates=false,gold=1280;
const t=(en,ko)=>locale==='ko'?ko:en;
const copy=[...lab.querySelectorAll('[data-en]')].map(el=>[el,el.textContent]);
const cards={
  build:[['house','주택','House',80],['sawmill','제재소','Sawmill',120],['store','창고','Storehouse',95]],
  research:[['map','지도 제작','Cartography',50],['garden','원예','Gardening',75],['medicine','약초학','Herbalism',100]]
};
const hint=(en,ko)=>$('#hint').textContent=t(en,ko);
function instructions(){
  if(editing)hint('Move a card. Switch tabs and back. Alt-click the star to cycle through layers.','카드를 옮긴 뒤 건설과 연구를 번갈아 열어 보세요. 별 위에서 Alt+클릭하면 겹친 요소가 바뀌어요.');
  else hint('Try the controls. Switch to Edit to fine-tune the HUD.','지도와 카드를 직접 눌러 보세요. 편집하기를 누르면 다시 조정할 수 있어요.');
}
function renderCards(){
  document.querySelectorAll('[data-menu]').forEach(b=>b.setAttribute('aria-pressed',menu===b.dataset.menu));
  const list=cards[menu].map(([id,ko,en,cost],i)=>{
    const b=document.createElement('button'),key=menu+'-'+id;
    b.dataset.lt=showDuplicates&&i<2?menu+'-'+cards[menu][0][0]:key;
    b.dataset.ltName=t(en,ko);b.dataset.ltGroup='';
    b.textContent=t(en,ko);
    const price=document.createElement('small');
    price.textContent=cost+' G';price.dataset.lt=key+'-price';price.dataset.ltLive='';
    if(showDuplicates&&i===2)delete price.dataset.lt;
    b.append(price);
    b.onclick=()=>{
      for(const other of $('#cards').children)other.setAttribute('aria-pressed',other===b);
      hint(en+' selected.',ko+' 선택됨');
    };
    return b;
  });
  $('#cards').replaceChildren(...list);
}
function translate(code){
  locale=code;document.documentElement.lang=locale;
  for(const [el,ko] of copy)el.textContent=t(el.dataset.en,ko);
  for(const el of scene.querySelectorAll('[data-label]')){
    const [ko,en]=el.dataset.label.split('|');el.dataset.ltName=t(en,ko);
  }
  renderCards();instructions();
}
function fit(){
  const scale=$('#zoom').value==='fit'?Math.min((viewport.clientWidth-16)/1200,(viewport.clientHeight-16)/720):Number($('#zoom').value);
  if(scale<=0)return;
  scene.style.transform='scale('+scale+')';
  space.style.width=(1200*scale)+'px';space.style.height=(720*scale)+'px';
  tuner?.measure();
}
// Two transparent HTML bounds let the app redraw parts of one canvas.
// They share the editor's position, size, visibility, undo and variant data.
function drawClock(){
  const g=$('#clock').getContext('2d'),host=$('#clockBox').getBoundingClientRect();
  if(!host.width||!host.height)return;
  g.setTransform(360/140,0,0,360/140,0,0);g.clearRect(0,0,140,140);
  function part(id,draw){
    const el=$(id),r=el.getBoundingClientRect(),s=getComputedStyle(el);
    if(s.visibility==='hidden'||!r.width||!r.height)return;
    g.save();g.globalAlpha=Number(s.opacity);
    g.translate((r.x+r.width/2-host.x)*140/host.width,(r.y+r.height/2-host.y)*140/host.height);
    g.scale(r.width*140/host.width/120,r.height*140/host.height/120);draw();g.restore();
  }
  const disk=(radius,fill)=>{g.beginPath();g.arc(0,0,radius,0,2*Math.PI);g.fillStyle=fill;g.fill()};
  part('#ring',()=>{
    disk(60,'#173739');disk(55,'#e7ba6d');disk(52,'#244c4b');
    for(let i=0;i<12;i++){g.fillStyle='#ffdb8f';g.fillRect(-1.5,-47,3,i%3?5:9);g.rotate(Math.PI/6)}
  });
  part('#hand',()=>{
    g.lineWidth=8;g.lineCap='round';g.strokeStyle='#fdf1cd';
    g.beginPath();g.moveTo(-32,-16);g.lineTo(0,0);g.lineTo(32,-47);g.stroke();disk(10,'#f7b254');
  });
}
for(const b of document.querySelectorAll('[data-menu]'))b.onclick=()=>{menu=b.dataset.menu;renderCards();instructions()};
$('#add').onclick=()=>{$('#gold').textContent=(gold+=10).toLocaleString('en-US');hint('Live amount updated. Its layout stays editable.','금화가 늘었어요. 표시값은 앱이 관리하고 위치와 글자 모양은 편집할 수 있어요.')};
$('#camp').onclick=()=>$('#add').click();
for(const b of $('#speed').children)b.onclick=()=>{
  for(const other of $('#speed').children)other.setAttribute('aria-pressed',other===b);
};
$('#duplicate').onclick=()=>{
  showDuplicates=!showDuplicates;$('#duplicate').setAttribute('aria-pressed',showDuplicates);renderCards();
  if(showDuplicates){
    tuner.edit(true);tuner.setPanel('layers',true);
    hint('Two cards now share an ID. The editor keeps saved values aside until it is unique again.','두 카드의 ID가 같아요. 레이어의 중복을 눌러 확인하세요. 예시를 끄면 원래 ID가 돌아와요.');
  }else instructions();
};
for(const b of document.querySelectorAll('[data-focus]'))b.onclick=()=>{
  if(!editing)tuner.edit(true);
  tuner.setPanel('inspector',true);tuner.select(b.dataset.focus);
  if(b.dataset.focus==='hand')hint('Change X or Y to move the hands without moving the ring.','X나 Y를 조절하면 테두리를 그대로 두고 시곗바늘만 움직여요.');
  else if(b.dataset.focus==='star')hint('Alt-click the star repeatedly to cycle through overlapping layers.','별 위에서 Alt+클릭을 반복하면 겹친 요소를 하나씩 선택해요.');
  else if(b.dataset.focus==='gold')hint('Change the font size and click Gold +10.','글자 크기를 바꾸고 금화 +10을 눌러 보세요.');
  else hint('This canvas is one image. Use Clock hand for a part exposed by the app.','캔버스는 한 장이에요. 이 앱이 별도로 연결한 시곗바늘도 선택해 보세요.');
};
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():lab.requestFullscreen();
$('#zoom').onchange=fit;
new ResizeObserver(fit).observe(viewport);
fit();
tuner=LayoutTuner.mount(scene,{
  id:'woodland-camp',edit:true,project:'auto',selected:'build-house',expandDepth:1,
  toolbar:$('#toolbar'),workspace:$('main'),fullscreenParent:$('#fullTools'),
  locale:new URLSearchParams(location.search).get('lang'),
  onLocaleChange:translate,onLayout:drawClock,
  onMode(value){editing=value;instructions()}
});
