const $=selector=>document.querySelector(selector);
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches && !!Element.prototype.animate;
const intro=$('#intro'), main=$('main'), sound=$('#music');
main.inert=true;
if('scrollRestoration' in history) history.scrollRestoration='manual';
function shower(){
  if(!motion())return;
  const plane=document.createElement('div');
  plane.className='sprinkle';
  plane.setAttribute('aria-hidden','true');
  document.body.append(plane);
  for(let i=0;i<34;i++){
    const p=document.createElement('b');
    p.style.left=Math.random()*100+'%';
    plane.append(p);
    const sway=20+Math.random()*40;
    p.animate([
      {transform:'translate(0,0)'},
      {transform:'translate(-'+sway+'px,46vh) rotate(210deg) rotateX(145deg)'},
      {transform:'translate('+sway+'px,110vh) rotate(520deg) rotateX(390deg)'}
    ],{duration:2600+Math.random()*1400,delay:Math.random()*1150});
  }
  setTimeout(()=>plane.remove(),5300);
}
$('#unbox').onclick=()=>{
  if(intro.classList.contains('lift')) return;
  window.scrollTo({top:0,behavior:'instant'});
  intro.classList.add('lift');
  const done=()=>{
    intro.hidden=true;
    main.inert=false;
    $('.down').focus({preventScroll:true});
    shower();
  };
  if(motion()) setTimeout(done,3010);
  else done();
};
$('#replay').onclick=()=>{
  window.scrollTo({top:0,behavior:'instant'});
  lotus.setAttribute('aria-expanded','false');
  lotus.removeAttribute('aria-label');
  $('#day').hidden=true;
  move(-current);
  intro.classList.remove('lift');
  intro.hidden=false;
  main.inert=true;
  $('#unbox').focus({preventScroll:true});
};

const lotus=$('#lotus');
for(let i=0;i<16;i++){
  const petal=document.createElement('i');
  petal.style.setProperty('--a',i*22.5+'deg');
  petal.style.setProperty('--delay',i*18+'ms');
  $('.blossom').append(petal);
}
lotus.onclick=()=>{
  if(!$('#day').hidden){
    $('#day').hidden=true;
    lotus.setAttribute('aria-expanded','false');
    lotus.removeAttribute('aria-label');
    return;
  }
  lotus.setAttribute('aria-expanded','true');
  lotus.setAttribute('aria-label','Hide the wedding date');
  $('#day').hidden=false;
  if(motion()) $('#day').animate([{opacity:0,transform:'translateY(-18px)'},{opacity:1,transform:'none'}],{duration:750,delay:370,fill:'backwards'});
  $('#day').scrollIntoView({block:'nearest',behavior:motion()?'smooth':'instant'});
  $('#save').focus({preventScroll:true});
};
const start=Date.parse($('time').dateTime);
function updateTime(){
  const t=Math.floor((start-Date.now())/1000);
  if(t<=0){$('#timer').hidden=true;return}
  const digits=[Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60];
  $('#timer').innerHTML=digits.map((x,i)=>'<span>'+String(x).padStart(2,'0')+'<small>'+['Days','Hours','Mins','Secs'][i]+'</small></span>').join('');
}
updateTime();setInterval(updateTime,1000);
$('#save').onclick=()=>$('#calendar').showModal();

let current=0,swipe;
const cards=[...document.querySelectorAll('article')];
function move(n){
  current=(current+n+cards.length)%cards.length;
  cards.forEach((card,i)=>{
    card.dataset.slot=(i-current+cards.length)%cards.length;
    card.setAttribute('aria-hidden',current!==i);
  });
  $('#eventStatus').textContent='0'+(current+1)+' / 04 · '+cards[current].querySelector('h3').textContent;
}
move(0);
$('.forward').onclick=()=>move(1);
$('.back').onclick=()=>move(-1);
$('.deck').onkeydown=e=>{
  if(e.key==='ArrowRight') move(1);
  if(e.key==='ArrowLeft') move(-1);
};
$('.cards').onpointerdown=e=>{
  swipe=e.clientX;
  e.currentTarget.setPointerCapture(e.pointerId);
};
$('.cards').onpointercancel=()=>swipe=null;
$('.cards').onpointerup=e=>{
  if(swipe!=null && Math.abs(e.clientX-swipe)>32)move(e.clientX<swipe?1:-1);
  swipe=null;
};
document.querySelectorAll('figure').forEach(figure=>{
  const image=figure.querySelector('button');
  image.onclick=()=>{
    $('#zoom div').style.backgroundPosition=getComputedStyle(image).backgroundPosition;
    $('#zoom p').textContent=figure.querySelector('h3').textContent;
    $('#zoom').showModal();
  };
});
if('IntersectionObserver' in window && motion()){
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){
      e.target.classList.remove('incoming');
      observer.unobserve(e.target);
    }
  },{threshold:.08});
  document.querySelectorAll('figure').forEach(f=>{
    f.classList.add('incoming');
    observer.observe(f);
  });
}
const photos=document.querySelectorAll('figure button');
const vista=$('.vista');
let frame=0;
function scrollEffects(){
  frame=0;
  sound.classList.toggle('compact',window.scrollY>50);
  if(!motion())return;
  const offset=el=>{
    const rect=el.getBoundingClientRect();
    return Math.max(-1,Math.min(1,(rect.top+rect.height/2-innerHeight/2)/innerHeight));
  };
  photos.forEach(p=>p.style.setProperty('--tilt',offset(p)*22+'deg'));
  vista.style.setProperty('--pan',offset(vista)*6+'%');
}
addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(scrollEffects)},{passive:true});
$('#copy').onclick=async()=>{
  const address=$('#venue h3').textContent+', '+$('#location').textContent;
  try{
    await navigator.clipboard.writeText(address);
    $('#copy').textContent='Address copied';
    setTimeout(()=>$('#copy').textContent='Copy address',2200);
  }catch{
    const range=document.createRange();
    range.setStartBefore($('#venue h3'));range.setEndAfter($('#location'));
    getSelection().removeAllRanges();getSelection().addRange(range);
    $('#copy').textContent='Address selected · copy to save';
  }
};
$('#respond').onclick=()=>$('#reply').showModal();
const form=$('#answer'),guests=$('#group input');
form.oninput=()=>{
  $('#group').hidden=guests.disabled=form.elements.attend.value==='no';
  $('#answer p').textContent='This demo sends nothing.';
};
form.onsubmit=e=>{
  e.preventDefault();
  const preview=guests.disabled?'Regretfully declined':'Attending · '+guests.value+' guest'+(guests.value==='1'?'':'s');
  $('#answer p').textContent=preview+'. Preview only. No RSVP was sent.';
};

// Original plucked melody. Audio starts only after the music control is pressed.
let context,track,interval;
const melody=[62,66,69,73,74,69,66,64,59,62,66,69,71,66,62,69,55,59,62,66,69,71,69,62,57,61,64,69,73,69,66,64];
function bar(){
  const t=context.currentTime;
  melody.forEach((note,i)=>{
    const when=t+i*.48;
    const tone=context.createOscillator();
    const gain=context.createGain();
    tone.frequency.value=440*Math.pow(2,(note-69)/12);
    gain.gain.setValueAtTime(0,when);
    gain.gain.linearRampToValueAtTime(i%4===0?.085:.055,when+.045);
    gain.gain.exponentialRampToValueAtTime(.0001,when+2.15);
    tone.connect(gain).connect(track);
    tone.start(when);tone.stop(when+2.2);
  });
}
sound.onclick=async()=>{
  if(sound.getAttribute('aria-pressed')==='true'){
    clearInterval(interval);
    track.gain.setTargetAtTime(0,context.currentTime,.05);
    sound.setAttribute('aria-pressed','false');
    sound.setAttribute('aria-label','Play music');
    $('#musicLabel').textContent='Music';
    return;
  }
  try{
    context??=new (window.AudioContext||window.webkitAudioContext)();
    await context.resume();
    track=context.createGain();track.connect(context.destination);
    bar();interval=setInterval(bar,15360);
    sound.setAttribute('aria-pressed','true');
    sound.setAttribute('aria-label','Mute music');
    $('#musicLabel').textContent='Mute';
  }catch{sound.hidden=true}
};
