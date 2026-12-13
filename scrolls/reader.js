const $=s=>document.querySelector(s);
const code=new URLSearchParams(location.search).get('design');
const d=collection.find(x=>x.code===code)||collection[0];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
document.body.style.cssText=d.theme;
document.body.dataset.variant=d.variant;
document.title=d.a+' & '+d.b+' · '+d.title+' | LumiPetals';
$('#title').textContent=d.title;
$('#code').textContent=d.code;
$('#order').href=d.order;
$('#monogram').textContent=d.a[0]+' & '+d.b[0];
$('#seal').setAttribute('aria-label','Unroll the wedding invitation for '+d.a+' and '+d.b);
$('h1').textContent=d.a+' & '+d.b;
$('#message').textContent=d.invite;
$('#location').textContent=d.venue;
$('#city').textContent=d.city+', India';
const venue=d.venue+', '+d.city+', India';
$('#map').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(venue);
const index=collection.indexOf(d);
const start=new Date(Date.parse('2027-10-03T00:00:00+05:30')+(index%11*7*24+d.hour)*3600000);
const at=offset=>new Date(start.getTime()+offset*3600000);
const format=(date,options)=>date.toLocaleString('en-IN',{...options,timeZone:'Asia/Kolkata'});
const dateLabel=format(start,{day:'numeric',month:'long',year:'numeric'});
const hour=offset=>format(at(offset),{hour:'numeric',minute:'2-digit',hour12:true}).toUpperCase();
$('#month').textContent=format(start,{month:'long',year:'numeric'});
$('#when').textContent=dateLabel+' · '+hour(0)+' IST';
$('#day').textContent=dateLabel;
const month=Number(format(start,{month:'numeric'}))-1;
const first=new Date(Date.UTC(2027,month,1)).getUTCDay();
const last=new Date(Date.UTC(2027,month+1,0)).getUTCDate();
const day=Number(format(start,{day:'numeric'}));
for (const letter of 'SMTWTFS'){
  const el=document.createElement('b');
  el.textContent=letter;
  $('#calendar').append(el);
}
for(let n=1;n<=last;n++){
  const el=document.createElement('span');
  el.textContent=n;
  if(n===1) el.style.gridColumnStart=first+1;
  if(n===day) el.className='marked';
  $('#calendar').append(el);
}
function tick(){
  const t=Math.floor((start-Date.now())/1000);
  $('#countdown').textContent=t>0?Math.floor(t/86400)+' days · '+Math.floor(t/3600%24)+' hours · '+Math.floor(t/60%60)+' min':'';
}
tick();
setInterval(tick,30000);
[d.welcome,d.ceremony,d.meal].forEach((label,i)=>{
  const item=document.createElement('div');
  item.innerHTML='<small>'+hour([-1,0,2][i])+'</small>'+label;
  $('#schedule').append(item);
});
const stamp=date=>date.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
const summary=d.a+' & '+d.b+' – '+d.ceremony;
$('#summary').textContent=summary;
$('#details').textContent=dateLabel+' · '+hour(0)+' IST · '+venue;
$('#google').href='https://calendar.google.com/calendar/render?'+new URLSearchParams({
  action:'TEMPLATE',text:summary,location:venue,dates:stamp(start)+'/'+stamp(at(2)),ctz:'Asia/Kolkata'
});
const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LumiPetals//Wedding//EN','BEGIN:VEVENT',
  'UID:'+d.code+'-demo@lumipetals.com','DTSTAMP:20261213T120000Z','DTSTART:'+stamp(start),'DTEND:'+stamp(at(2)),
  'SUMMARY:'+summary,'LOCATION:'+venue.replaceAll(',','\\,'),'END:VEVENT','END:VCALENDAR',''];
$('#ics').href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}));
$('#ics').download=d.code+'-wedding.ics';
$('#add').onclick=()=>$('dialog').showModal();
const replies=document.querySelectorAll('.reply');
replies.forEach(b=>b.onclick=()=>{
  replies.forEach(x=>x.setAttribute('aria-pressed',b===x));
  $('#response').textContent='You chose “'+b.textContent+'”. No RSVP was sent.';
});
const pages=[...document.querySelectorAll('section')];
const labels=['Invitation','Date','Celebrations','Venue','RSVP'];
const buttons=pages.map((page,i)=>{
  const b=document.createElement('button');
  b.setAttribute('aria-label',labels[i]);
  b.textContent=i+1;
  b.onclick=()=>go(i);
  $('#links').append(b);
  return b;
});
let current=-1;
function go(page,update=true){
  if(page<0||page>=pages.length||page===current) return;
  const prev=current;
  current=page;
  document.body.classList.add('opened');
  $('nav').hidden=false;
  $('#pages').inert=false;
  $('#seal').inert=true;
  pages.forEach((p,i)=>{
    p.hidden=i!==page;
    buttons[i].setAttribute('aria-current',page===i?'page':'false');
  });
  $('#prev').disabled=page===0;
  $('#next').disabled=page===4;
  $('#status').textContent=labels[page]+' · '+(page+1)+' of 5';
  if(update) history.replaceState(null,'','#'+pages[page].id);
  if(prev<0 || document.activeElement?.disabled) buttons[page].focus({preventScroll:true});
  if(!reduced.matches && Element.prototype.animate){
    const sign=prev<page?1:-1;
    const transforms=['rotateY('+sign*70+'deg)','rotateX('+sign*65+'deg)','translateZ(-260px) rotateY('+sign*40+'deg)','rotateY('+sign*60+'deg) rotateZ('+sign*12+'deg)','translateZ(-250px) rotateX('+sign*45+'deg)'];
    pages[page].animate([{opacity:0,transform:transforms[d.variant]},{opacity:1,transform:'none'}],
      {delay:prev<0?300:0,duration:800,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'});
    if(prev<0) shower();
  }
}
function shower(){
  for(let i=0;i<32;i++){
    const petal=document.createElement('i');
    petal.className='petal';
    petal.style.left=Math.random()*96+'%';
    document.body.append(petal);
    petal.animate([{transform:'translateY(0)'},{transform:'translate(22px,50vh) rotateX(260deg) rotate(130deg)'},{transform:'translate(-30px,110vh) rotateX(520deg) rotate(420deg)'}],
      {delay:Math.random()*900,duration:2450+Math.random()*1800}).onfinish=()=>petal.remove();
  }
}
$('#replay').onclick=()=>{
  document.body.classList.remove('opened');
  $('#seal').inert=false;
  $('#pages').inert=$('nav').hidden=true;
  $('#status').textContent='';
  current=-1;
  history.replaceState(null,'',location.pathname+location.search);
  $('#seal').focus({preventScroll:true});
};
$('#seal').onclick=()=>go(0);
$('#prev').onclick=()=>go(current-1);
$('#next').onclick=()=>go(current+1);
addEventListener('keydown',e=>{
  if($('dialog').open) return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft') go(current+(e.key==='ArrowRight'?1:-1));
});
let touch;
$('.paper').addEventListener('touchstart',e=>touch=e.touches[0],{passive:true});
$('.paper').addEventListener('touchend',e=>{
  if(!touch)return;
  const dx=e.changedTouches[0].clientX-touch.clientX;
  const dy=e.changedTouches[0].clientY-touch.clientY;
  if(current===-1 && Math.abs(dy)>38)go(0);
  else if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy))go(current+(dx<0?1:-1));
  touch=null;
},{passive:true});
function readHash(){
  const n=pages.findIndex(page=>'#'+page.id===location.hash);
  if(n>=0)go(n,false);
}
readHash();
addEventListener('hashchange',readHash);
