(()=>{
const q=s=>document.querySelector(s),hero=q('main'),shelf=q('.stage'),reels=q('.reels'),bundle=q('.bundle'),portfolio=q('#portfolio'),root=document.documentElement
const add=(node,cls,parent)=>{let el=document.createElement(node);el.className=cls;el.setAttribute('aria-hidden','true');parent.append(el);return el}
for(const host of [hero,q('footer')]){add('span','bloom',host);add('span','bloom lower',host)}
const jewels=add('span','ornaments',hero)
jewels.innerHTML='<svg viewBox="0 0 100 150" preserveAspectRatio="xMidYMin meet">'+[58,107,74].map((v,n)=>'<g style="--lag:-'+n*1.1+'s"><path stroke="currentColor" d="M'+(15+n*35)+' 0v'+v+'"/><circle cx="'+(15+n*35)+'" cy="'+v+'" r="3.5" fill="#fff8d7" stroke="currentColor"/><path fill="#d9a35b" stroke="currentColor" d="M'+(15+n*35)+' '+(v+5)+'q2 11 10 13q-8 2-10 14q-2-12-10-14q8-2 10-13Z"/></g>').join('')+'</svg>'
const petals=[[3,22],[42,83],[48,65],[93,77],[89,88],[57,12],[1,63],[95,53]].map(([x,y],i)=>{let el=add('span','loose',hero);el.style.cssText='left:'+x+'%;top:'+y+'%;--lag:-'+i*1.23+'s';return el})
const sky=add('span','constellation',q('#motion'))
for(let n=0;n<45;n++){let star=add('i','',sky);star.textContent='✦';star.style.cssText='left:'+(n*37%99)+'%;top:'+(n*67%97)+'%;font-size:'+(5+n%9)+'px;--lag:-'+n*.31+'s'}
const wrap=document.createElement('div');wrap.className='scrollcase';bundle.before(wrap);add('span','rod',wrap);wrap.append(bundle);const bar=add('span','rod',wrap)
const progress=add('span','gild',document.body),motionPref=matchMedia('(prefers-reduced-motion:reduce)')
const pause=q('.pausefilm'),movie=q('#fan video')
let running=!motionPref.matches,frame=0
const clamp=x=>Math.max(0,Math.min(1,x))
function update(){
 frame=0
 const h=innerHeight,top=scrollY,ratio=clamp(top/(root.scrollHeight-h||1))
 progress.style.transform='scaleX('+ratio+')'
 if(!running)return
 const bounds=hero.getBoundingClientRect()
 if(bounds.bottom>0){
 const u=clamp(-bounds.top/bounds.height);shelf.style.setProperty('--spread',(u*9)+'%')
 shelf.style.transform='perspective(1250px) rotateX('+(-16*u)+'deg) rotateY('+(10*u)+'deg) translateY('+(u*6)+'%)'
 q('main .bloom').style.translate='0 '+(-u*64)+'px'
 petals.forEach((p,i)=>p.style.transform='translateY('+(-u*(40+i*7))+'px) rotate('+(i*59+u*180)+'deg)')
 }
 const rr=reels.getBoundingClientRect()
 if(rr.bottom>0&&rr.top<h){let d=clamp((rr.top+rr.height*.45-h*.52)/(h*.57));reels.style.transform='perspective(950px) rotateX('+(d*26)+'deg) translateY('+(d*15)+'px)'}
 const r=wrap.getBoundingClientRect()
 if(r.bottom>0&&r.top<h){
 const a=clamp((h-r.top-18)/Math.min(r.height*.83,h*.52)),v=1-(1-a)**2
 bundle.style.clipPath='inset(0 0 '+(100*(1-v))+'% 0)'
 bar.style.transform='translateY('+(-(1-v)*r.height)+'px) rotateX('+((1-v)*360)+'deg)'
 }
}
function request(){if(!frame)frame=requestAnimationFrame(update)}
const cards=new IntersectionObserver(entries=>entries.forEach(entry=>{
 if(!entry.isIntersecting)return
 const el=entry.target;cards.unobserve(el)
 if(!running||!el.animate)return
 const k=Array.prototype.indexOf.call(el.parentNode.children,el)
 el.animate([{transform:'perspective(850px) translateY(32px) rotateX(17deg) rotateY('+(k%2?5:-5)+'deg)',opacity:.58},{transform:'none',opacity:1}],{duration:610,delay:(k%4)*50,easing:'cubic-bezier(.18,.72,.24,1)'})
}),{threshold:.04})
function track(){q('#grid').querySelectorAll('button').forEach(b=>cards.observe(b));request()}
new MutationObserver(track).observe(q('#grid'),{childList:true})
track()
function setMode(on){
 running=on;root.classList.toggle('still',!on)
 if(!on){shelf.style.removeProperty('--spread');movie.pause();for(const e of [shelf,reels,bar,...petals])e.style.transform='';bundle.style.clipPath='';q('main .bloom').style.translate='';q('#fan').style.transform=''}
 else movie.play().catch(()=>{})
 pause.textContent=on?'Pause motion':'Play motion'
 request()
}
movie.onplay=movie.onpause=null
pause.onclick=()=>setMode(!running)
motionPref.addEventListener?.('change',()=>setMode(!motionPref.matches))
wrap.addEventListener('focusin',()=>{bundle.style.clipPath='';bar.style.transform=''})
addEventListener('scroll',request,{passive:true});addEventListener('resize',request);addEventListener('load',request)
setMode(running)
})()
