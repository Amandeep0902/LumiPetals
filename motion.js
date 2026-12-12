const clips=['Palace Petals','Jaipur Starlight','Temple Vows','Marigold Morning','Alpine Promise','Rose Engagement','Royal Jaipur','Island Escape','Kerala Palms','Lavender Romance','Sangeet Lights','Dandiya Fever','Beach Sunset','Poolside Party','Little Balloon','Diwali Glow','Birthday Gold','Winter Wishes','Midnight 2027','Just Married']
groups[6]=range(140,20)
clips.forEach((title,j)=>designs[140+j]=title)
function still(j){return '<span class="cinestill"><img width="432" height="768" loading="lazy" src="motion/'+j+'.jpg?v=holiday" alt=""><span class="play" aria-hidden="true">▶</span></span>'}
function renderClips(){
 grid.className='atelier motiongrid'
 grid.innerHTML=clips.map((name,j)=>'<button onclick="watchClip('+j+')">'+still(j)+'<h3>'+name+'</h3><span class="meta"><span>From ₹79</span><span>Play 0:06</span></span></button>').join('')
}
function allClips(){filter(6);filters.scrollIntoView({block:'start'})}
function watchClip(j){
 show('<div class="exhibit"><div class="screen"><video id="player" autoplay muted loop playsinline controls poster="motion/'+j+'.jpg?v=holiday" src="motion/'+j+'.mp4?v=holiday" aria-label="'+clips[j]+' animation"></video></div><div class="notes"><div class="label">Videos &amp; GIFs</div><h2>'+clips[j]+'</h2><p>6 seconds · Vertical · Silent loop</p><label>Choose a format<select id="filetype"><option>MP4 video</option><option>Looping GIF</option></select></label><button id="clipOrder" class="pill">Personalise from ₹79</button><p><button class="link" id="viewAll">All 20 animations</button></p><div class="browse"><button id="prevClip">Previous</button><small>'+(j+1)+' of 20</small><button id="nextClip">Next video</button></div></div></div>')
 modal.classList.add('cinema','screening')
 $('clipOrder').onclick=()=>{let f=$('filetype').selectedIndex;order(6,140+j);$('medium').selectedIndex=f;$('medium').onchange()}
 $('prevClip').onclick=()=>watchClip((j+19)%20)
 $('nextClip').onclick=()=>watchClip((j+1)%20)
 $('viewAll').onclick=()=>{modal.close();allClips()}
}
modal.addEventListener('close',()=>modal.querySelector('video')?.pause())
modal.addEventListener('keydown',e=>{if(!modal.classList.contains('screening')||!e.key.startsWith('Arrow'))return;e.stopImmediatePropagation();if(e.target.matches('video,select'))return;if(e.key==='ArrowLeft')$('prevClip').click();if(e.key==='ArrowRight')$('nextClip').click()},true)
$('reels').innerHTML=[1,17,18].map(j=>'<button aria-label="Play '+clips[j]+'" onclick="watchClip('+j+')">'+still(j)+'<span>'+clips[j]+'</span></button>').join('')
const centre=fan.lastElementChild
centre.innerHTML='<video aria-hidden="true" poster="motion/0.jpg" src="motion/0.mp4" loop muted playsinline></video>'
const heroMovie=centre.firstChild
const toggle=document.createElement('button')
toggle.className='pausefilm';toggle.textContent='Play animation'
fan.parentNode.append(toggle)
heroMovie.onplay=()=>toggle.textContent='Pause animation'
heroMovie.onpause=()=>toggle.textContent='Play animation'
toggle.onclick=()=>heroMovie.paused?heroMovie.play():heroMovie.pause()
if(!reduce)heroMovie.play().catch(()=>{})
const floral='<svg viewBox="0 0 180 300" aria-hidden="true" class="sprig"><g fill="none" stroke="currentColor" stroke-width="1.1"><path d="M2 299Q30 135 150 23M30 214Q57 176 130 165M76 114Q76 62 52 19"/>'+[[34,200,-48],[65,135,-62],[93,90,42],[106,73,-35],[56,187,78],[87,175,48],[124,50,48],[73,75,-73],[20,246,42],[42,186,-25]].map(([x,y,r])=>'<path transform="translate('+x+' '+y+') rotate('+r+')" d="M0 0Q-23 -28 0 -61Q22 -26 0 0L0 -54"/>').join('')+'</g></svg>'
document.querySelector('main').insertAdjacentHTML('beforeend',floral+floral)

$('fan').addEventListener('click',()=>envelope(0))
