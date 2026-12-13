const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const animate=()=>!reduced.matches && Element.prototype.animate;
const {motif,turn}=document.body.dataset;
// One radial relief per invitation. Alternate gold and enamel on successive petals.
const ornaments={
 marigold:[15,'M0 0 Q-18 -30 -6 -41 Q0 -49 6 -41 Q18 -30 0 0'],
 phulkari:[8,'M0 -48 L12 -28 0 -4 -12 -28Z M0 -37L4 -28 0 -19 -4 -28Z'],
 jasmine:[7,'M0 0 C-30 -28 -9 -43 0 -46 C6 -31 22 -25 0 0'],
 mirror:[12,'M0 -45L9 -26 0 -10 -9 -26Z M0 -36L4 -26 0 -16 -4 -26Z'],
 alpana:[8,'M0 0C-38 -45 22 -56 4 -20Q-7 -9 0 -32Q-22 -28 0 0'],
 weave:[4,'M0 -48L23 -25 12 -15 0 -29 -12 -15 -23 -25Z M0 -18L8 -10 0 -2 -8 -10Z'],
 shell:[13,'M0 0L-9 -37Q0 -52 9 -37Z'],
 banyan:[6,'M0 0Q-24 -26 4 -46C3 -29 26 -26 0 0 M0 -4L2 -35'],
 lotus:[9,'M0 0Q-19 -15 0 -46Q19 -15 0 0 M0 -10Q-8 -23 0 -32Q8 -23 0 -10'],
 arabesque:[8,'M0 -48L14 -14 -14 -14Z M0 -36L7 -18 -7 -18Z'],
 blossom:[5,'M0 0C-38 -25 -15 -56 0 -39C18 -58 35 -24 0 0'],
 glass:[8,'M0 -46C-17 -36 -17 -16 0 -5C17 -16 17 -36 0 -46 M0 -37L6 -23 0 -11 -6 -23Z'],
 dharma:[8,'M-3 -8L-1 -40 -5 -42 0 -49 5 -42 1 -40 3 -8Z'],
 marble:[16,'M0 -7Q-12 -32 0 -47Q12 -32 0 -7'],
 cypress:[6,'M0 -46L14 -22 6 -24 15 -9 0 -14 -15 -9 -6 -24 -14 -22Z'],
 canopy:[6,'M0 -46L20 -12 -20 -12Z M0 -36L13 -16 -13 -16Z'],
 wisteria:[9,'M0 0Q-13 -14 0 -26Q13 -14 0 0 M0 -26Q-9 -37 0 -46Q9 -37 0 -26'],
 twin:[6,'M0 -3C-35 -31 -11 -51 0 -32C11 -51 35 -31 0 -3'],
 palm:[11,'M0 0Q-15 -35 7 -46Q0 -37 0 0'],
 cherry:[5,'M0 0C-29 -17 -24 -52 -1 -39L0 -31 7 -42Q35 -30 0 0'],
 peacock:[10,'M0 -1 C-12 -24 -17 -37 0 -47 C15 -33 12 -19 0 -1 M0 -20Q-11 -29 0 -39Q11 -29 0 -20'],
 lamp:[8,'M0 -47Q20 -22 0 -18Q-16 -23 0 -47 M-13 -17Q0 -1 13 -17Z'],
 sal:[5,'M0 0Q-25 -28 0 -47Q25 -28 0 0M0 -6V-39M0 -15L10 -25M0 -22L-9 -31'],
 orchid:[6,'M0 0C-10 -16 -34 -31 -5 -46C24 -34 9 -15 0 0']
};
const [count,path]=ornaments[motif];
$('#ornament').innerHTML=Array.from({length:count},(_,i)=>'<path d="'+path+'" transform="rotate('+360*i/count+')" fill="'+(i%2?'var(--accent)':'url(#metal)')+'" fill-rule="evenodd" stroke="#fff0bc" stroke-width="1"/>').join('')+
 (motif==='dharma'?'<circle r="37" fill="none" stroke="url(#metal)" stroke-width="5"/>':'')+
 '<circle r="10" fill="var(--ink)" stroke="url(#metal)" stroke-width="4"/><circle r="4" fill="#fff3c4"/>';
const svg=$('.seal').innerHTML;
$('.tapestry').innerHTML=svg.repeat(4);
for(let i=0;i<18;i++){
  const petal=document.createElement('i');
  petal.style.cssText='left:'+Math.random()*100+'%;animation-delay:-'+Math.random()*12+'s;animation-duration:'+(7+Math.random()*7)+'s';
  $('.tapestry').append(petal);
}

const pages=[...document.querySelectorAll('section')];
const labels=['Invitation','Save the date','Celebrations','Venue','RSVP'];
let current=0,opened=false;
const nav=$('nav'),cover=$('.cover'),button=$('#open'),paper=$('.paper');
function display(index){
  if(index<0||index>=pages.length) return;
  const dir=index>current?1:-1;
  pages[current].hidden=true;
  pages[index].hidden=false;
  if(index!==current && animate()){
    const turns={
      fold:'rotateX('+dir*80+'deg) translateZ(30px)',
      spin:'rotateY('+dir*88+'deg) scale(.75)',
      swing:'rotateZ('+dir*17+'deg) rotateX(48deg) translateY(20%)',
      leaf:'translateX('+dir*26+'%) rotateY('+dir*65+'deg)',
      wave:'translateY(16%) translateZ(-220px) rotateX(-44deg)'
    };
    pages[index].animate([{transform:turns[turn],opacity:.25},{transform:'none',opacity:1}],{duration:660,easing:'cubic-bezier(.2,.78,.2,1)'});
  }
  current=index;
  $('#previous').disabled=index===0;
  $('#next').disabled=index===4;
  $('#progress').innerHTML=labels[index]+'<br><small>0'+(index+1)+' / 05</small>';
}
function toggle(open){
  if(opened===open) return;
  opened=open;
  document.body.classList.toggle('opened',open);
  cover.inert=button.hidden=open;
  $('.pages').inert=nav.hidden=!open;
  display(0);
  (open?$('#next'):button).focus({preventScroll:true});
}
button.onclick=cover.onclick=()=>toggle(true);
$('#previous').onclick=()=>display(current-1);
$('#next').onclick=()=>display(current+1);
$('#replay').onclick=()=>toggle(false);
for(const el of [button,cover,paper]){
  let start;
  el.onpointerdown=e=>{
    if(el===paper && (!opened || e.target.closest('a,button')))return;
    start=[e.clientX,e.clientY];
    el.setPointerCapture(e.pointerId);
  };
  el.onpointercancel=()=>start=null;
  el.onpointerup=e=>{
    if(!start)return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];
    start=null;
    if(el!==paper && dy>28)toggle(true);
    else if(el===paper && Math.abs(dx)>38 && Math.abs(dx)>Math.abs(dy)) display(current+(dx<0?1:-1));
  };
}
document.addEventListener('keydown',e=>{
  if(!opened || $('dialog').open)return;
  if(e.key==='ArrowRight') display(current+1);
  if(e.key==='ArrowLeft') display(current-1);
});
$('#save').onclick=()=>$('dialog').showModal();
const replies=document.querySelectorAll('.replies button');
for(const reply of replies)reply.onclick=()=>{
  for(const other of replies)other.setAttribute('aria-pressed',other===reply);
  $('[role=status]').textContent='You chose “'+reply.textContent+'”. No RSVP was sent.';
};
const clock=$('#countdown');
function tick(){
  const secs=Math.floor((Date.parse(clock.dataset.start)-Date.now())/1000);
  if(secs<0){clock.hidden=true;return}
  clock.innerHTML=[Math.floor(secs/86400),Math.floor(secs/3600)%24,Math.floor(secs/60)%60,secs%60].map((v,i)=>'<span>'+String(v).padStart(2,'0')+'<small>'+['Days','Hours','Mins','Secs'][i]+'</small></span>').join('');
}
tick();
setInterval(tick,1000);

// Layered paper landscapes are decorative, with directions provided separately.
const scene={
  marigold:['courtyard',4],phulkari:['palace',5],jasmine:['garden',3],mirror:['river',5],
  alpana:['river',3],weave:['hills',4],shell:['sea',2],banyan:['lake',4],
  lotus:['lake',5],arabesque:['palace',3],blossom:['palace',4],glass:['chapel',3],
  dharma:['garden',5],marble:['palace',6],cypress:['sea',4],canopy:['courtyard',3],
  wisteria:['garden',2],twin:['garden',4],palm:['sea',3],cherry:['hills',5],
  peacock:['courtyard',5],lamp:['palace',7],sal:['forest',6],orchid:['hills',3]
}[motif];
const [view,n]=scene;
const water=['lake','river','sea'].includes(view);
const hills=['lake','hills','forest'].includes(view);
const layer=(art,z)=>'<svg viewBox="0 0 320 200" aria-hidden="true" style="--z:'+z+'px">'+art+'</svg>';
const repeat=(amount,fn)=>Array.from({length:amount},(_,i)=>fn(i)).join('');
const sky='<circle cx="'+(n*29)+'" cy="58" r="32" fill="#fff3b7"/>'+
  repeat(5,i=>'<path d="M'+(65+i*38)+' '+(24+(i%3)*9)+'q7 -3 10 2q3 -6 10 -6" stroke="var(--ink)" fill="none"/>');
const horizon=hills?
  '<path d="M0 120L55 41 119 111 196 54 256 91 298 54 320 99V200H0Z" fill="#9bac86"/><path d="M0 60 Q129 157 210 90T320 81V200H0Z" fill="#577961"/>':
  '<path d="M0 133 Q99 74 166 112T320 93V200H0Z" fill="#7b944e"/>';
const pavilion=(x,y,scale,roof)=>'<g transform="translate('+x+' '+y+') scale('+scale+')">'+
  '<path d="M-26 0V-45H26V0" fill="#ffdfa5"/><path d="M-19 0V-25Q0 -60 19 -25V0" fill="var(--ink)"/>'+
  '<path d="M-31 -45 '+(roof?'Q-32 -62 -5 -72L0 -82 5 -72Q32 -62 31 -45':'L0 -80 31 -45')+'" fill="var(--accent)" stroke="#aa682a" stroke-width="2"/>'+
  '<path d="M-32 -44H32M-29 -1H29" stroke="#ffdb83" stroke-width="6"/></g>';
let skyline='';
if(['courtyard','palace','chapel','river'].includes(view)){
  skyline=repeat(n,i=>pavilion(160+(i-(n-1)/2)*235/n,145,Math.min(1,4/n),view!=='chapel'&&view!=='courtyard'));
  skyline+=pavilion(160,147,1.25,view!=='chapel'&&view!=='courtyard');
}else if(view!=='sea' && view!=='forest') skyline=pavilion(160,141,.94,view!=='hills');
const floor=water?'<path d="M0 140H320V200H0Z" fill="#669e9e"/>'+
  repeat(16,i=>'<path d="M'+(i*71%300)+' '+(148+13*i%47)+'h27" stroke="#fce3a1" stroke-width="2"/>')+
  '<path d="M117 168Q167 175 214 167L203 177H133Z" fill="#582e1a"/><path d="M145 168L170 133 170 168" fill="#ffeabd"/>':
  '<path d="M0 142L320 145V200H0Z" fill="#a5ad61"/><path d="M149 144H171L220 200H83Z" fill="#ffe5bf"/>';
function tree(x,y,s){
 const leaves=view==='sea'?repeat(7,i=>'<path transform="rotate('+(-115+38*i)+')" d="M0 0Q-25 -45 0 -74Q-8 -39 6 -5Z" fill="#386651"/>'):
 repeat(10,i=>'<circle cx="'+Math.cos(i*3)*30+'" cy="'+Math.sin(i*3)*24+'" r="22" fill="'+(i%2?'#628450':motif==='cherry'?'#ffabbc':'#375742')+'"/>');
 return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-10 130Q-8 48 0 0Q0 52 10 130" fill="#724327"/>'+leaves+'</g>';
}
const trees=repeat(n*2,i=>tree(i%2?305-9*i:10+9*i,65+7*i,1.1-i*.08));
const flowers=repeat(28,i=>'<circle cx="'+(i%2?315-i*3:i*3)+'" cy="'+(201-19*Math.abs(Math.sin(i*7)))+'" r="'+(4+i%7)+'" fill="'+['var(--accent)','#f7c782','var(--ink)','#feefd8'][i%4]+'"/>');
const postcard=$('.postcard');
postcard.setAttribute('aria-hidden','true');
postcard.innerHTML=layer(sky,0)+layer(horizon,4)+layer(skyline,9)+layer(floor,12)+layer(trees,16)+layer(flowers,21);
const trim=document.createElement('div');
trim.className='trim';
trim.setAttribute('aria-hidden','true');
trim.innerHTML=repeat(13,i=>'<span style="--drop:'+(1.2+Math.abs(Math.sin(i*Math.PI/6))*4)+'cqw">'+svg+'</span>');
$('.corners').append(trim);
