const $=s=>document.querySelector(s);
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches && !!Element.prototype.animate;
function drag(el,action){
  let start;
  el.onpointerdown=e=>{start=e.clientX;el.setPointerCapture(e.pointerId)};
  el.onpointercancel=()=>start=null;
  el.onpointerup=e=>{
    if(start!=null&&Math.abs(e.clientX-start)>35)action(e.clientX<start?1:-1);
    start=null;
  };
}
const date=Date.parse($('time').dateTime);
function countdown(){
  const secs=Math.floor((date-Date.now())/1000);
  if(secs<=0){$('#clock').hidden=true;return}
  $('#clock').innerHTML=[Math.floor(secs/86400),Math.floor(secs/3600)%24,Math.floor(secs/60)%60,secs%60].map((v,i)=>'<span>'+String(v).padStart(2,'0')+'<small>'+['Days','Hours','Mins','Secs'][i]+'</small></span>').join('');
}
countdown();setInterval(countdown,1000);
$('#calendar').onclick=()=>$('#save').showModal();
$('#copy').onclick=async()=>{
  const address='The Oberoi Cecil, Chaura Maidan, Shimla, India';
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
const panorama=$('.panorama');
let scheduled=false;
addEventListener('scroll',()=>{
  if(scheduled||!motion()||journey.hidden)return;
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
  const tune=[62,66,69,74,73,69,66,64,59,64,71,74,78,74,71,64,57,62,69,74,81,78,74,69,55,62,67,69,71,69,62,59];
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
const journey=$('#journey'),ticket=$('#open'),board=$('#board');
let origin;
function boardTrain(){
 if(ticket.classList.contains('torn'))return;
 ticket.classList.add('torn');
 setTimeout(()=>{
   $('#arrival').hidden=true;journey.hidden=false;
   window.scrollTo({top:0,behavior:'instant'});
   $('.hero a').focus({preventScroll:true});
 },motion()?1310:0);
}
ticket.onclick=boardTrain;
ticket.onpointerdown=e=>{origin=e.clientY;ticket.setPointerCapture(e.pointerId)};
ticket.onpointermove=e=>{if(ticket.hasPointerCapture(e.pointerId)&&e.clientY-origin>42)boardTrain()};
function reset(){
 $('#tiles').innerHTML='<b>–</b>'.repeat(9);
 board.disabled=false;
 board.querySelector('small').textContent='Tap the departure board';
 $('#details').hidden=true;
}
reset();
board.onclick=()=>{
 board.disabled=true;
 board.querySelector('small').textContent='Shimla · Wedding day';
 [...$('#tiles').children].forEach((el,i)=>{
   el.textContent='23OCT2027'[i];
   if(motion())el.animate([{transform:'rotateX(270deg)'},{transform:'rotateX(0deg)'}],{duration:750,delay:i*90,fill:'backwards'});
 });
 $('#details').hidden=false;
 $('#details').scrollIntoView({block:'nearest'});
};
const stops=[
 ['01 · Two cups of chai','Mira had the window seat. Ishaan had two cups of chai and the wrong seat number. We spent the rest of the climb talking.'],
 ['02 · The first snow','One winter later, we walked the length of Mall Road twice. Neither of us wanted to say goodnight.'],
 ['03 · The return ticket','On a balcony above the valley, Ishaan tucked a ring inside our old ticket wallet. This October, we’re bringing everyone back.']
];
let station=0;
function travel(step){
 station=(station+step+3)%3;
 $('#film').style.transform='translateX('+(-station*100)+'%)';
 $('#station').textContent=stops[station][0];$('#note').textContent=stops[station][1];
}
travel(0);drag($('#film'),travel);
$('#next').onclick=()=>travel(1);$('#prev').onclick=()=>travel(-1);
$('#replay').onclick=()=>{
 journey.hidden=true;$('#arrival').hidden=false;ticket.classList.remove('torn');
 reset();station=0;travel(0);window.scrollTo({top:0,behavior:'instant'});ticket.focus({preventScroll:true});
};
