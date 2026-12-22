'use strict';
const $ = (sel,root=document) => root.querySelector(sel);
const all = (sel,root=document) => [...root.querySelectorAll(sel)];
const pad = n => String(n).padStart(2,'0');
const header = $('header'), menu = $('#menu');
function toggle(on){
  menu.setAttribute('aria-expanded',String(on));
  header.classList.toggle('open',on);
}
menu.onclick = () => toggle(!header.classList.contains('open'));
document.addEventListener('click',e=>{
  if(!menu.contains(e.target))toggle(false);
});
const nav=all('nav a'),sections=nav.map(a=>$(a.hash));
function highlight(){
  const i=sections.findLastIndex(s=>s.getBoundingClientRect().top<innerHeight*.36);
  const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-2;
  nav.forEach((a,k)=>{
    const active=k===(bottom?nav.length-1:i);
    a.classList.toggle('active',active);
    if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
  });
  header.classList.toggle('stuck',scrollY>36);
}
addEventListener('scroll',highlight,{passive:true});
addEventListener('resize',highlight);
highlight();

function swipe(el,change){
  let start;
  el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  el.addEventListener('touchend',e=>{
    if(!start)return;
    const x=start.clientX-e.changedTouches[0].clientX;
    if(Math.abs(x)>52&&Math.abs(x)>Math.abs(start.clientY-e.changedTouches[0].clientY)*1.6)change(Math.sign(x));
    start=null;
  },{passive:true});
}
function arrows(parent,step){
  $('.prev',parent).onclick=()=>step(-1);
  $('.next',parent).onclick=()=>step(1);
}
const hero=$('#overview'),posters=all('.scenes img'),thumbs=all('.previews button');
let scene=0;
function show(n){
  scene=(n+posters.length)%posters.length;
  hero.dataset.slide=scene;
  posters.forEach((p,i)=>{
    p.classList.toggle('current',i===scene);
    p.setAttribute('aria-hidden',i!==scene);
    thumbs[i].setAttribute('aria-pressed',i===scene);
  });
  $('.count b').textContent=pad(scene+1);
  $('.location span').textContent=thumbs[scene].getAttribute('aria-label');
}
thumbs.forEach((b,i)=>b.onclick=()=>show(i));
arrows(hero,n=>show(scene+n));
swipe(hero,n=>show(scene+n));
show(0);

const cars=[
 ['Inferno GT','Supercar','AWD',675,1450],['Ronin GT','Drift','RWD',550,1500],
 ['Vortex V8','Muscle','RWD',810,1850],['Apex RS','Track','AWD',610,1430],
 ['Glacier R','Supercar','AWD',630,1620],['Strada S','Supercar','RWD',520,1540],
 ['Phantom X','Hypercar','AWD',880,1350],['Rally RX','Rally','AWD',440,1250],
 ['Titan XR','Off-road','4WD',690,2350],['Veloce GT','Hypercar','RWD',620,1410],
 ['Granite S','Supercar','AWD',560,1680],['Volt GT','Electric','AWD',840,2100]
];
let vehicle=0;
const fleet=$('.fleet');
const carButtons=cars.map(([name],i)=>{
  const b=document.createElement('button');
  b.title=name;b.setAttribute('aria-label',name);
  b.setAttribute('aria-pressed',i===0);
  b.innerHTML='<img alt="" loading="lazy" src="assets/thumb'+pad(i+1)+'.webp">';
  b.onclick=()=>selectCar(i);
  fleet.append(b);
  return b;
});
function selectCar(n){
  vehicle=(n+cars.length)%cars.length;
  const [name,category,drive,torque,weight]=cars[vehicle];
  $('#carName').textContent=name;
  $('.classification').textContent=category;
  $('#number').textContent=pad(vehicle+1)+' / 12';
  const stats=[drive,torque+' Nm',weight.toLocaleString('en-US')+' kg'];
  all('dd').forEach((el,i)=>el.textContent=stats[i]);
  $('#displayCar').src='assets/car'+pad(vehicle+1)+'.webp';
  $('#displayCar').alt=name+' in the showroom';
  carButtons.forEach((el,i)=>el.setAttribute('aria-pressed',i===vehicle));
  const active=carButtons[vehicle];
  if(fleet.scrollWidth>fleet.clientWidth)fleet.scrollLeft=active.offsetLeft-(fleet.clientWidth-active.clientWidth)/2;
}
arrows($('#garage'),n=>selectCar(vehicle+n));
swipe($('.garage-info'),n=>selectCar(vehicle+n));

const media=[
 ['Starting grid · Azure Coast','Veloce GT · Alpine Ridge','Cockpit · Azure Coast','Mountain pass · Alpine Ridge','Phantom X · Tunnel run','Wet roads · Alpine Ridge'].map((name,i)=>[name,'preview'+i,'shot'+i]),
 [['Azure Coast','coast','coast'],['Alpine Ridge','summit','summit'],['Coast at night','night','night']]
];
const filters=all('.filters button'),viewer=$('dialog'),grid=$('.tiles');
let group=0,shot=0;
function openPhoto(n){
  const set=media[group];
  shot=(n+set.length)%set.length;
  const [name,,image]=set[shot];
  $('#full').src='assets/'+image+'.webp';
  $('#full').alt=name;
  $('.viewbar b').textContent=name;
  $('.viewbar small').textContent=(group?'Poster':'In-game capture')+'  /  '+pad(shot+1)+' of '+pad(set.length);
  if(!viewer.open)viewer.showModal();
}
function populate(n){
  group=n;
  filters.forEach((b,i)=>b.setAttribute('aria-pressed',n===i));
  grid.replaceChildren(...media[n].map(([title,image],i)=>{
    const b=document.createElement('button');
    b.innerHTML='<img loading="lazy" alt="" src="assets/'+image+'.webp"><svg aria-hidden="true"><use href="#expand"/></svg>';
    b.setAttribute('aria-label','Enlarge '+title);
    b.onclick=()=>openPhoto(i);
    return b;
  }));
}
filters.forEach((el,i)=>el.onclick=()=>populate(i));
populate(0);
arrows(viewer,n=>openPhoto(shot+n));
swipe($('#full'),n=>openPhoto(shot+n));
$('.close').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){toggle(false);return}
 const n=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
 if(!n)return;
 if(viewer.open)openPhoto(shot+n);
 else if(hero.contains(e.target))show(scene+n);
 else if($('#garage').contains(e.target))selectCar(vehicle+n);
 else return;
 e.preventDefault();
});
let dismiss;
async function share(){
  const url=location.origin+'/';
  if(navigator.share){
    try{await navigator.share({title:'Horizon Rush',text:'Race with me in Horizon Rush.',url});return}
    catch(e){if(e.name==='AbortError')return}
  }
  try{
    await navigator.clipboard.writeText(url);
    const toast=$('.toast');
    toast.textContent='Link copied';toast.classList.add('visible');
    clearTimeout(dismiss);dismiss=setTimeout(()=>toast.classList.remove('visible'),2100);
  }catch{window.prompt('Copy the game link',url)}
}
all('.share').forEach(el=>el.onclick=share);
