const $=s=>document.querySelector(s);
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches && !!Element.prototype.animate;
const frame=$('.frame'),cover=$('#open'),inside=$('#journey'),light=$('#kindle');
if('scrollRestoration' in history)history.scrollRestoration='manual';
// Fold four pleats on each side into the edge of the canopy.
for(let i=0;i<8;i++){
  const leaf=document.createElement('span');
  const right=i>=4;
  const fold=right?7-i:i;
  leaf.className='panel'+(right?' right':'');
  leaf.style.setProperty('--left',i*12.5+'%');
  leaf.style.setProperty('--position',i*100/7+'%');
  leaf.style.setProperty('--travel',(right?1:-1)*(fold*100+9)+'%');
  leaf.style.setProperty('--fold',(right?1:-1)*(fold%2?-90:90)+'deg');
  leaf.style.setProperty('--shade',fold%2?.5:1.16);
  $('.curtain').append(leaf);
}
function scatter(){
  if(!motion())return;
  const box=document.createElement('div');
  box.className='fall';box.setAttribute('aria-hidden','true');document.body.append(box);
  for(let i=0;i<28;i++){
    const p=document.createElement('i');
    box.append(p);
    p.style.left=Math.random()*100+'%';
    p.animate([
      {transform:'translate(0,0)'},
      {transform:'translate(-45px,46vh) rotate(160deg) rotateY(230deg)'},
      {transform:'translate(32px,112vh) rotate(510deg) rotateY(460deg)'}
    ],{duration:2600+1500*Math.random(),delay:Math.random()*1000});
  }
  setTimeout(()=>box.remove(),5300);
}
function unlock(){
  if(frame.classList.contains('opened'))return;
  frame.classList.add('opened');
  const finish=()=>{
    cover.hidden=true;
    inside.hidden=false;
    $('.portrait').inert=false;
    $('.portrait a').focus({preventScroll:true});
    scatter();
  };
  motion()?setTimeout(finish,2060):finish();
}
cover.onclick=unlock;
function drag(el,action){
  let start;
  el.onpointerdown=e=>{start=e.clientX;el.setPointerCapture(e.pointerId)};
  el.onpointercancel=()=>start=null;
  el.onpointerup=e=>{
    if(start!=null&&Math.abs(e.clientX-start)>35)action(e.clientX<start?1:-1);
    start=null;
  };
}
drag(cover,unlock);
light.onclick=()=>{
  if(!$('#details').hidden)return;
  $('#lamp').classList.add('lit');
  light.setAttribute('aria-expanded','true');
  light.setAttribute('aria-label','Lamp lit');
  light.disabled=true;
  $('#details').hidden=false;
  $('#details').scrollIntoView({block:'nearest',behavior:motion()?'smooth':'instant'});
  $('#calendar').focus({preventScroll:true});
};
const date=Date.parse($('time').dateTime);
function countdown(){
  const secs=Math.floor((date-Date.now())/1000);
  if(secs<=0){$('#clock').hidden=true;return}
  $('#clock').innerHTML=[Math.floor(secs/86400),Math.floor(secs/3600)%24,Math.floor(secs/60)%60,secs%60].map((v,i)=>'<span>'+String(v).padStart(2,'0')+'<small>'+['Days','Hours','Mins','Secs'][i]+'</small></span>').join('');
}
countdown();setInterval(countdown,1000);
$('#calendar').onclick=()=>$('#save').showModal();
const tabs=[...document.querySelectorAll('article button')];
function expand(tab){
  for(const entry of tabs){
    entry.setAttribute('aria-expanded',entry===tab);
    document.getElementById(entry.getAttribute('aria-controls')).hidden=entry!==tab;
  }
}
tabs.forEach(tab=>tab.onclick=()=>{
  const active=tab.getAttribute('aria-expanded')==='true';
  expand(active?null:tab);
  if(!active)tab.closest('article').scrollIntoView({block:'start',behavior:motion()?'smooth':'instant'});
});
const stories=[
  ['A missed ferry','We both arrived at the jetty a minute too late. Adi found a tea stall. One cup turned into three, and we nearly missed the next boat too.','Diya','0 0'],
  ['Every Sunday','We took the long way home by the lake every Sunday. I started keeping the tickets in a little green tin.','Adi','100% 0'],
  ['The last ticket','One Sunday, he handed me the tin. Under the tickets was a ring and a note asking for every Sunday to come.','Diya','0 100%']
];
let card=0,suppressClick=false;
const flip=$('#flip'),photo=$('#picture');
function turn(back){
  flip.setAttribute('aria-pressed',back);
  $('.front').setAttribute('aria-hidden',back);
  $('.reverse').setAttribute('aria-hidden',!back);
  $('#hint').textContent='0'+(card+1)+' / 03 · '+(back?'Tap to see the picture':'Tap to read the note');
}
function show(step){
  card=(card+step+stories.length)%stories.length;
  const [title,text,from,pos]=stories[card];
  photo.style.backgroundPosition=pos;
  $('.front em').textContent=title;
  $('.reverse small').textContent=title;
  $('.reverse span').textContent=text;
  $('.reverse em').textContent='With love, '+from;
  turn(false);
  if(step&&motion())flip.animate([{opacity:.15,transform:'translateX('+step*32+'%) rotateY('+step*42+'deg)'},{opacity:1,transform:'none'}],{duration:520,easing:'ease-out'});
}
show(0);
flip.onclick=()=>{if(!suppressClick)turn(flip.getAttribute('aria-pressed')!=='true')};
$('#next').onclick=()=>show(1);
$('#previous').onclick=()=>show(-1);
drag(flip,step=>{
  suppressClick=true;
  show(step);
  setTimeout(()=>suppressClick=false,350);
});
$('.postbox').onkeydown=e=>{
  if(e.key==='ArrowRight')show(1);
  if(e.key==='ArrowLeft')show(-1);
};
$('#copy').onclick=async()=>{
  const address='Kumarakom Lake Resort, Kumarakom, Kottayam, Kerala, India';
  try{
    await navigator.clipboard.writeText(address);
    $('#copy').textContent='Address copied';
    setTimeout(()=>$('#copy').textContent='Copy venue address',2500);
  }catch{
    const range=document.createRange();
    range.setStartBefore($('#travel h3'));
    range.setEndAfter($('#travel p'));
    getSelection().removeAllRanges();getSelection().addRange(range);
    $('#copy').textContent='Address selected · Copy to save';
  }
};
const form=$('#response'),guests=$('#response input');
$('#respond').onclick=()=>$('#rsvp').showModal();
form.oninput=()=>{
  guests.parentElement.hidden=guests.disabled=form.elements.plan.selectedIndex===3;
  $('#response p').textContent='Your reply stays on this page.';
};
form.onsubmit=e=>{
  e.preventDefault();
  const count=guests.disabled?'':' · '+guests.value+' guest'+(guests.value==='1'?'':'s');
  $('#response p').textContent=form.elements.plan.value+count+'. Preview only. No reply was sent.';
};
$('#replay').onclick=()=>{
  window.scrollTo({top:0,behavior:'instant'});
  inside.hidden=true;
  $('.portrait').inert=true;
  cover.hidden=false;
  frame.classList.remove('opened');
  $('#lamp').classList.remove('lit');
  light.disabled=false;
  light.setAttribute('aria-expanded','false');
  light.setAttribute('aria-label','Light the brass lamp to reveal the wedding date');
  $('#details').hidden=true;
  expand(tabs[0]);
  card=0;show(0);
  cover.focus({preventScroll:true});
};
const panorama=$('.panorama');
let scheduled=false;
addEventListener('scroll',()=>{
  if(scheduled||!motion()||inside.hidden)return;
  scheduled=true;
  requestAnimationFrame(()=>{
    scheduled=false;
    const y=panorama.getBoundingClientRect().top/innerHeight;
    panorama.style.setProperty('--pan',Math.max(-25,Math.min(0,-6-17*y))+'%');
  });
},{passive:true});

// Quiet plucked melody, synthesized locally only on request.
let audio,bus,loop;
const sound=$('#sound');
function play(){
  const when=audio.currentTime;
  const tune=[55,62,69,71,74,71,69,62,59,64,71,74,78,74,71,64,57,62,69,74,81,78,74,69,55,62,67,69,71,69,62,59];
  tune.forEach((note,i)=>{
    const start=when+i*.53;
    for(const harmonic of [1,2,3]){
      const osc=audio.createOscillator(),gain=audio.createGain();
      osc.frequency.value=harmonic*440*2**((note-69)/12);
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(.068/harmonic**2,start+.024);
      gain.gain.exponentialRampToValueAtTime(.0001,start+2.8/harmonic);
      osc.connect(gain).connect(bus);osc.start(start);osc.stop(start+2.9/harmonic);
    }
  });
}
sound.onclick=async()=>{
  if(loop){
    clearInterval(loop);loop=null;
    bus.gain.setTargetAtTime(0,audio.currentTime,.055);
    sound.setAttribute('aria-label','Play music');
    sound.setAttribute('aria-pressed','false');
    return;
  }
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    await audio.resume();
    bus=audio.createGain();bus.connect(audio.destination);
    play();loop=setInterval(play,16960);
    sound.setAttribute('aria-label','Mute music');sound.setAttribute('aria-pressed','true');
  }catch{sound.hidden=true}
};
