const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const roll = $('#roll');
const dateFaces = ['21','NOV','2027'];
const sides = ['rotateY(0deg)','rotateX(90deg)','rotateX(-90deg)','rotateY(90deg)','rotateY(-90deg)','rotateY(180deg)'];
const cubes = dateFaces.map((value,i)=>{
  const cube=document.createElement('span');
  cube.className='cube';
  cube.style.setProperty('--tilt',[24,-18,-25][i]+'deg');
  cube.style.setProperty('--lean',[-8,5,9][i]+'deg');
  sides.forEach((side,j)=>{
    const face=document.createElement('span');
    face.className='face';
    face.style.setProperty('--side',side);
    if(j===5) face.textContent=value;
    else face.innerHTML='<b></b>'.repeat([3,1,5][(i+j)%3]);
    cube.append(face);
  });
  $('.dice').append(cube);
  return cube;
});

function shower(){
  if(reduced.matches || !Element.prototype.animate) return;
  for(let i=0;i<38;i++){
    const petal=document.createElement('i');
    petal.style.left=(Math.random()*100)+'%';
    $('#petals').append(petal);
    const dx=(Math.random()-.5)*32;
    petal.animate([
      {transform:'translate(0,0) rotate(0deg)'},
      {transform:'translate('+dx+'cqw,95cqw) rotate(260deg) rotateY(220deg)'},
      {transform:'translate('+(-dx)+'cqw,192cqw) rotate(620deg) rotateY(500deg)'}
    ],{duration:2400+Math.random()*1800,delay:Math.random()*750}).onfinish=()=>petal.remove();
  }
}

roll.addEventListener('click',async ()=>{
  roll.disabled=true;
  $('#prompt').textContent='Our wedding date';
  const landed='rotateX(-6deg) rotateY(900deg) rotateZ(0deg)';
  await Promise.all(cubes.map(async (cube,i)=>{
    if(!reduced.matches && cube.animate){
      const flight=cube.animate([
        {transform:'translateY(0) rotateX(-19deg) rotateY(var(--tilt)) rotateZ(var(--lean))',easing:'ease-out'},
        {transform:'translateY(-9cqw) rotateX(235deg) rotateY(310deg) rotateZ(42deg)',offset:.34,easing:'ease-in'},
        {transform:'translateY(1cqw) rotateX(620deg) rotateY(785deg) rotateZ(-22deg)',offset:.69,easing:'ease-out'},
        {transform:'translateY(-3cqw) rotateX(700deg) rotateY(877deg) rotateZ(6deg)',offset:.83,easing:'ease-in'},
        {transform:'translateY(0) rotateX(714deg) rotateY(900deg) rotateZ(0deg)'}
      ],{duration:1350,delay:i*170});
      await flight.finished;
    }
    cube.style.transform=landed;
  }));
  document.body.classList.add('revealed');
  $('#details').hidden=$('.explore').hidden=$('.save').hidden=false;
  $('#prompt').textContent='Sunday, 21 November 2027';
  $('.save').focus({preventScroll:true});
  shower();
});
$('#again').onclick=()=>{
  $('#petals').replaceChildren();
  document.body.classList.remove('revealed');
  $('#details').hidden=$('.explore').hidden=$('.save').hidden=true;
  cubes.forEach(cube=>cube.style.transform='');
  $('#prompt').textContent='Roll the dice to reveal our date';
  roll.disabled=false;
  window.scrollTo(0,0);
  roll.focus({preventScroll:true});
  roll.click();
};
document.querySelectorAll('.save').forEach(button=>{
  button.onclick=()=>$('dialog').showModal();
});
const events=[
  ['Mehndi','20 Nov · 11 AM','Rose Garden','0 0'],
  ['Sangeet','20 Nov · 7 PM','Grand Ballroom','100% 0'],
  ['Haldi','21 Nov · 10 AM','Courtyard','0 100%'],
  ['Wedding','21 Nov · 5 PM','Palace Lawns','100% 100%']
];
const cards=events.map(event=>{
  const card=document.createElement('div');
  card.className='card';
  card.style.setProperty('--pos',event[3]);
  $('#cards').append(card);
  return card;
});
let current=0;
function show(n){
  current=(current+n+cards.length)%cards.length;
  cards.forEach((card,i)=>card.dataset.depth=(i-current+cards.length)%cards.length);
  const [name,time,place]=events[current];
  $('#caption').innerHTML='<small>0'+(current+1)+' / 04</small><em>'+name+'</em>'+time+' IST<br>'+place;
}
show(0);
$('#prev').onclick=()=>show(-1);
$('#next').onclick=()=>show(1);
let start;
$('#cards').onpointerdown=e=>{
  start=e.clientX;
  e.currentTarget.setPointerCapture(e.pointerId);
};
$('#cards').onpointerup=e=>{
  if(Math.abs(e.clientX-start)>35) show(e.clientX<start?1:-1);
};
const wedding=Date.parse($('time').dateTime);
function tick(){
  const t=Math.floor((wedding-Date.now())/1000);
  if(t<=0){$('#countdown').hidden=true;return}
  const values=[Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60];
  $('#countdown').innerHTML=values.map((v,i)=>'<span>'+String(v).padStart(2,'0')+'<small>'+['Days','Hours','Mins','Secs'][i]+'</small></span>').join('');
}
tick();
setInterval(tick,1000);
