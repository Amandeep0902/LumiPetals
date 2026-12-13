const $ = s => document.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const cover = $('#cover'), pull = $('#pull');
const canAnimate = () => !reduced.matches && Element.prototype.animate;

function petals(){
  if (!canAnimate()) return;
  for(let i=0; i<30; i++){
    const p = document.createElement('i');
    p.style.left = Math.random()*100+'%';
    $('#petals').append(p);
    p.animate([
      {transform:'translateY(0)'},
      {transform:'translate(-40px,48svh) rotate(225deg) rotateX(160deg)'},
      {transform:'translate(15px,110svh) rotate(560deg) rotateX(400deg)'}
    ],{duration:2300+Math.random()*1600,delay:Math.random()*1050}).onfinish=()=>p.remove();
  }
}
cover.onclick=()=>{
  document.body.classList.add('open');
  cover.inert=true;
  $('.portrait').inert=false;
  $('#inside').hidden=false;
  $('.portrait a').focus({preventScroll:true});
  petals();
};
function reveal(){
  if(pull.disabled) return;
  $('#date').classList.add('unrolled');
  pull.setAttribute('aria-expanded','true');
  pull.disabled=true;
  $('.sheet').inert=false;
  $('#save').focus({preventScroll:true});
}
pull.onclick=reveal;
let startY;
pull.onpointerdown=e=>{
  startY=e.clientY;
  pull.setPointerCapture(e.pointerId);
};
pull.onpointermove=e=>{
  if(pull.hasPointerCapture(e.pointerId) && e.clientY-startY>32) reveal();
};
$('#again').onclick=()=>{
  document.body.classList.remove('open');
  $('#date').classList.remove('unrolled');
  $('#inside').hidden=$('.portrait').inert=$('.sheet').inert=true;
  pull.setAttribute('aria-expanded','false');
  pull.disabled=cover.inert=false;
  $('#petals').replaceChildren();
  window.scrollTo({top:0,behavior:'instant'});
  cover.focus({preventScroll:true});
};

const events=[
  ['Mehndi',11,'11:00','13:00','0 0'],
  ['Sangeet',11,'18:30','21:30','100% 0'],
  ['Wedding',12,'10:00','12:00','0 100%'],
  ['Reception',12,'19:00','22:00','100% 100%']
].map(([name,day,from,to,pos])=>{
  const instant=t=>new Date('2027-12-'+day+'T'+t+':00+05:30');
  const start=instant(from),end=instant(to);
  const display=date=>date.toLocaleTimeString('en-US',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'});
  return {name,start,end,pos,label:day+' December · '+display(start)+' – '+display(end)+' IST'};
});
let current=0;
function show(step){
  const old=$('.page');
  current=(current+step+events.length)%events.length;
  const {name,label,pos}=events[current];
  const page=document.createElement('div');
  page.className='page';
  page.style.setProperty('--pos',pos);
  $('#album').replaceChildren(page);
  if(step && canAnimate()){
    $('#album').append(old);
    const turn=step>0?old:page;
    turn.style.zIndex=1;
    turn.animate([{transform:'rotateY(0deg)'},{transform:'rotateY(-102deg)',filter:'brightness(.6)'}],
      {duration:650,direction:step>0?'normal':'reverse',easing:'ease-in-out'}).onfinish=()=>old.remove();
  }
  $('#caption').innerHTML='<small>0'+(current+1)+' / 04</small><h3>'+name+'</h3>'+label;
}
show(0);
$('#prev').onclick=()=>show(-1);
$('#next').onclick=()=>show(1);
let startX;
$('#album').onpointerdown=e=>{
  startX=e.clientX;
  e.currentTarget.setPointerCapture(e.pointerId);
};
$('#album').onpointerup=e=>{
  const delta=e.clientX-startX;
  if(Math.abs(delta)>35) show(delta<0?1:-1);
};
function tick(){
  const t=Math.floor((events[2].start-Date.now())/1000);
  if(t<=0){$('#countdown').hidden=true;return}
  const units=[Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60];
  $('#countdown').innerHTML=units.map((v,i)=>'<span>'+String(v).padStart(2,'0')+'<small>'+['Days','Hours','Mins','Secs'][i]+'</small></span>').join('');
}
tick();
setInterval(tick,1000);

function calendar({name,start,end,label}){
  const utc=d=>d.toISOString().replace(/[-:]/g,'').replace('.000','');
  const text='Ira & Arjun – '+name;
  const location='Lalitha Mahal Palace Hotel, Mysuru, Karnataka, India';
  const params=new URLSearchParams({action:'TEMPLATE',text,location,dates:utc(start)+'/'+utc(end),ctz:'Asia/Kolkata'});
  $('#google').href='https://calendar.google.com/calendar/render?'+params;
  $('#file').href='/lp-04/'+name.toLowerCase()+'.ics';
  $('#file').download='ira-arjun-'+name.toLowerCase()+'.ics';
  $('#eventName').textContent=text;
  $('#when').textContent=label.replace('December','December 2027')+' · '+location;
  $('dialog').showModal();
}
$('#save').onclick=()=>calendar(events[2]);
$('#eventSave').onclick=()=>calendar(events[current]);
const replies=document.querySelectorAll('.reply');
replies.forEach(b=>b.onclick=()=>{
  replies.forEach(x=>x.setAttribute('aria-pressed',x===b));
  $('[role=status]').textContent='You chose “'+b.textContent+'”. This is a demo. No reply was sent.';
});
