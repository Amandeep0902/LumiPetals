const $=id=>document.getElementById(id),themes=groups[0],reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const person={a:'',b:'',date:'',shade:'',lang:'English',guest:''}
let likes=[],audioCtx,tick,timer,pictures=[],current=0,photoIndex=0
try{likes=JSON.parse(localStorage.lumiSaved||'[]').filter(x=>themes.includes(x))}catch{}
const palette={'Original':'','Rose':'#ff91ae','Emerald':'#009e77','Gold':'#ffc247','Indigo':'#7767f2','Ivory':'#fff4cd'}
const words={English:['You are invited','Celebrate with us','Wedding','Dinner'],Hindi:['सादर आमंत्रण','हमारी खुशियों में शामिल हों','विवाह','रात्रि भोज'],Telugu:['శుభ ఆహ్వానం','మాతో కలిసి జరుపుకోండి','వివాహం','విందు'],Tamil:['திருமண அழைப்பிதழ்','எங்களுடன் கொண்டாடுங்கள்','திருமணம்','விருந்து'],Kannada:['ಮದುವೆಯ ಆಹ್ವಾನ','ನಮ್ಮೊಂದಿಗೆ ಸಂಭ್ರಮಿಸಿ','ವಿವಾಹ','ಔತಣ']}
const opts=(arr,val)=>arr.map(x=>'<option '+(x===val?'selected':'')+'>'+x+'</option>').join('')
const day=()=>person.date||'2027-02-14'
const friendly=()=>new Date(day()+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
const pair=i=>names[i].split(' & ').map((v,j)=>person[j?'b':'a']||v).join(' & ')
function builder(i=current){
show('<h3>See your wedding invitation</h3><p>Try your names on any of the 20 designs.</p><form id="create"><div class="fields"><input id="a1" aria-label="First partner" maxlength="12" placeholder="First name"><input id="b1" aria-label="Second partner" maxlength="12" placeholder="Partner’s name"></div><label>Wedding date<input required type="date" id="when"></label><label>Invitation style<select id="choice">'+opts(themes.map(j=>designs[j]),designs[i])+'</select></label><label>Add a couple photo or album<input type="file" id="photo" accept="image/*" multiple></label><small>Photos stay on this device and are excluded from shared links.</small><p><button class="pill">Create my preview</button></p></form>')
a1.value=person.a;b1.value=person.b;$('when').value=day()
$('create').onsubmit=e=>{e.preventDefault();person.a=a1.value.trim();person.b=b1.value.trim();person.date=$('when').value;if(photo.files.length){pictures.forEach(url=>URL.revokeObjectURL(url));pictures=Array.from(photo.files).slice(0,8).map(file=>URL.createObjectURL(file));photoIndex=0}envelope(themes[choice.selectedIndex])}
}
function envelope(i){
current=i
show('<div class="unseal"><div class="label">Wedding invitation</div><h2 id="recipient"></h2><button type="button" class="env" aria-label="Break the wax seal"><span class="insert"><small></small><strong></strong><em></em></span><span class="fold"></span><span class="wax">L</span></button><p id="hint" aria-live="polite">Tap the envelope to open</p><button type="button" class="pill" id="direct">Open invitation</button><button class="link" id="customise">Personalise first</button></div>')
$('recipient').textContent=person.guest?'Dear '+person.guest:pair(i)
const e=panel.querySelector('.env')
e.querySelector('small').textContent=designs[i]
e.querySelector('strong').textContent=pair(i)
e.querySelector('em').textContent=friendly()
let pending
const enter=()=>{
 clearTimeout(pending)
 if(!modal.open||!e.isConnected)return
 openWebsite(i)
}
$('direct').onclick=enter
$('customise').onclick=()=>{clearTimeout(pending);builder(i)}
e.onclick=()=>{
 if(reduce||e.classList.contains('opened'))return enter()
 e.classList.add('opened')
 $('hint').textContent='Opening your invitation…'
 pending=setTimeout(enter,1150)
}
}
function petals(){
if(reduce)return
const host=panel.querySelector('.theatre');if(!host)return
for(let j=0;j<23;j++){const p=document.createElement('i');p.className='petal';p.style.left=Math.random()*100+'%';p.style.background=['#f6a4ad','#ffdb94','#fff1db'][j%3];host.append(p);p.animate([{transform:'translate3d(0,-30px,0)'},{transform:'translate3d('+Math.sin(j)*90+'px,720px,80px) rotateX(590deg) rotateZ(360deg)'}],{duration:4200+Math.random()*2600,delay:Math.random()*1700,fill:'backwards'}).onfinish=()=>p.remove()}
}
function stopMusic(){clearInterval(tick);clearInterval(timer);if(audioCtx){audioCtx.close();audioCtx=null}}
modal.addEventListener('close',stopMusic)
function music(n){
if(audioCtx){clearInterval(tick);audioCtx.close();audioCtx=null;$('tune').textContent='Play music';return}
audioCtx=new AudioContext();audioCtx.resume();let beat=0
const play=()=>{let t=audioCtx.currentTime,o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=220*2**(([0,4,7,12,9,7,4,2][beat++%8]+n)/12);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.07,t+.035);g.gain.exponentialRampToValueAtTime(.001,t+1.7);o.connect(g).connect(audioCtx.destination);o.start(t);o.stop(t+1.8)}
play();tick=setInterval(play,560+n*25);$('tune').textContent='Pause music'
}
function savedLabel(){saved.textContent='Compare saved ('+likes.length+')'}
savedLabel()
function saveTheme(i){
likes=likes.includes(i)?likes.filter(j=>j!==i):likes.concat(i)
try{localStorage.lumiSaved=JSON.stringify(likes)}catch{}
savedLabel();$('heart').textContent=likes.includes(i)?'♥ Saved':'♡ Save'
}
function compare(){
show('<h3>Your shortlist</h3><p>'+(likes.length?'Select a preview to personalise it or remove it from your saved designs.':'Open a website and tap ♡ Save to compare your favourites here.')+'</p><div class="compare">'+likes.map(i=>'<button onclick="openWebsite('+i+')">'+scene(i)+'<h3>'+designs[i]+'</h3></button>').join('')+'</div><p><button class="link" onclick="modal.close();location.hash=\'portfolio\'">Explore designs</button></p>')
if(likes.length){modal.classList.add('wide');panel.querySelectorAll('.scene').forEach((s,j)=>paint(s,likes[j]))}
}
function quiz(){
show('<h3>Find your wedding style</h3><p>Where do you picture your celebration?</p><select aria-label="Setting" id="setting">'+opts(['Palace','Garden','Outdoors','Traditional ceremony','Candlelit evening'])+'</select><label>Which mood feels like you?<select id="mood">'+opts(['Soft and romantic','Bold and dramatic'])+'</select></label><button class="pill" id="matchBtn">Show my match</button>')
matchBtn.onclick=()=>openWebsite([[0,12],[10,13],[11,4],[2,14],[5,1]][setting.selectedIndex][mood.selectedIndex])
}
function estimate(){
const ids=[0,1,2,3,6]
show('<h3>Plan your package</h3><p>Choose your designs. The wedding suite discount applies automatically.</p>'+ids.map(j=>'<label class="check"><input type="checkbox" '+(j===6?'':'checked')+'>'+services[j]+' · '+prices[j]+'</label>').join('')+'<h3 id="total"></h3><button class="pill" id="quote">Prepare enquiry</button>')
const checks=[...panel.querySelectorAll('input')]
function calc(){const sel=ids.filter((j,x)=>checks[x].checked),all=checks.slice(0,4).every(c=>c.checked),sum=sel.reduce((a,j)=>a+[599,199,99,199,0,0,79][j],0)-(all?97:0)
total.textContent=(sel.includes(6)||sel.includes(2)&&!all?'From ':'')+'₹'+sum+(all?' · Save ₹97':'');quote.disabled=!sum
quote.onclick=()=>{order(all?4:sel[0],current);if(sel.length>1&&(!all||sel.includes(6))){msg.value+='My full request includes '+sel.map(j=>services[j]).join(', ')+'. Estimated total ₹'+sum+'. ';msg.oninput()}}}
checks.forEach(c=>c.onchange=calc);calc()
}
function paint(s,i){
const vals=names[i].split(' & ').map((v,j)=>person[j?'b':'a']||v)
s.querySelector('.one').textContent=vals[0];s.querySelector('.two').textContent=vals[1]
s.querySelector('.pair').style.setProperty('--fit',Math.min(1,6/Math.max(...vals.map(v=>v.length)),10/vals.join('').length))
s.querySelector('.date').textContent=friendly()
if(person.lang!=='English')s.querySelector('.tag').textContent=words[person.lang][0]
s.style.setProperty('--wash',palette[person.shade]||'transparent')
}
function enhance(i,n,s,reveal,personalise){
if([0,1,2,12,14].includes(i)){
s.insertAdjacentHTML('beforeend','<span aria-hidden="true" class="diya"></span><span aria-hidden="true" class="diya rightLamp"></span>')
}
if([2,14].includes(i))s.insertAdjacentHTML('beforeend','<span class="templeBell" aria-hidden="true"></span>')

current=i
const side=panel.querySelector('.sidebar'),host=panel.querySelector('.theatre')
host.insertAdjacentHTML('beforeend','<div class="stars" aria-hidden="true"></div><div class="switches"><button id="tune">Play music</button><button id="night">Twilight</button><button id="device">Phone view</button><button id="plain">Before</button></div><div id="turner" hidden><input type="range" aria-label="Rotate phone" min="-42" max="42" value="0"></div>')
if(pictures.length){let im=document.createElement('img');im.className='portrait';im.src=pictures[0];im.alt='Couple portrait';s.append(im)}
side.querySelector('p').innerHTML='<span id="caption"></span><br><span id="countdown"></span>'
side.querySelector('.fields').insertAdjacentHTML('afterend','<div class="fields"><input type="date" id="eventDate" aria-label="Wedding date"><select id="shade" aria-label="Colour">'+opts(Object.keys(palette),person.shade)+'</select></div><div class="tools"><button id="heart">'+(likes.includes(i)?'♥ Saved':'♡ Save')+'</button><button id="shareBtn">Share & QR</button><button id="album">Guest book</button><button id="edit">Edit photos</button></div>')
firstName.value=person.a;secondName.value=person.b;eventDate.value=day()
function clock(){const remaining=new Date(day()+'T17:00:00+05:30')-Date.now();countdown.textContent=remaining>0?Math.floor(remaining/86400000)+' days · '+Math.floor(remaining/3600000%24)+' hours · '+Math.floor(remaining/60000%60)+' minutes':'With love and gratitude'}
function update(){person.a=firstName.value.trim();person.b=secondName.value.trim();person.date=eventDate.value||'2027-02-14';person.shade=shade.value;personalise();paint(s,i);refreshGrid();caption.textContent=friendly()+' · '+cities[i];clock()}
firstName.oninput=secondName.oninput=eventDate.onchange=shade.onchange=update;update();timer=setInterval(clock,30000)
heart.onclick=()=>saveTheme(i);$('album').onclick=()=>book(i);edit.onclick=()=>builder(i);shareBtn.onclick=()=>sharing(i);tune.onclick=()=>music(n)
device.onclick=()=>{turner.hidden=!turner.hidden;s.classList.toggle('phone');device.textContent=turner.hidden?'Phone view':'Flat view';s.style.transform='';turner.firstChild.value=0}
turner.firstChild.oninput=e=>s.style.transform='perspective(800px) rotateY('+e.target.value+'deg)'
night.onclick=()=>{night.textContent=host.classList.toggle('night')?'Daylight':'Twilight'}
plain.onclick=()=>{const before=s.classList.toggle('simple');plain.textContent=before?'After':'Before';if(!before){reveal();petals()}}
petals()
}
function sharing(i){
show('<h3>Share your preview</h3><p>Names, date, colour and guest greeting are included in the link. Photos stay on this device.</p><input id="guest" maxlength="35" placeholder="Guest name (optional)" aria-label="Guest name"><div id="code"></div><small>Anyone with this link can see the preview. Share it only with people you trust.</small><p><button class="pill" id="copyLink">Copy link</button><a class="pill insta" href="https://www.instagram.com/direct/inbox/" target="_blank" rel="noopener">Message on Instagram</a></p><button class="link" onclick="openWebsite(current)">Back to design</button>')
$('guest').value=person.guest
function make(){person.guest=$('guest').value;const url='https://lumipetals-wedding-atelier-27.graciousechidna32.chatgpt.site/#invite='+new URLSearchParams({...person,i});let qr=qrcode(0,'M');qr.addData(url);qr.make();$('code').innerHTML=qr.createSvgTag(3,12);copyLink.textContent='Copy link';copyLink.onclick=async()=>{try{await navigator.clipboard.writeText(url);copyLink.textContent='Copied'}catch{prompt('Copy your preview link',url)}}}
$('guest').oninput=make;make()
}
let wishes=[]
function book(i,page=0){
const city=cities[i],d=day().replaceAll('-',''),w=words[person.lang],link='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(pair(i)+' wedding')+'&dates='+d+'T113000Z/'+d+'T163000Z&location='+encodeURIComponent(city)
const titles={English:['Our story','Celebrations','Getting there','Guest wishes'],Hindi:['हमारी कहानी','समारोह','स्थान','शुभकामनाएँ'],Telugu:['మా కథ','వేడుకలు','వేదిక','శుభాకాంక్షలు'],Tamil:['எங்கள் கதை','நிகழ்ச்சிகள்','இடம்','வாழ்த்துகள்'],Kannada:['ನಮ್ಮ ಕಥೆ','ಸಂಭ್ರಮ','ಸ್ಥಳ','ಶುಭಾಶಯಗಳು']}[person.lang]
show('<div class="book"><small class="label">Guest preview</small><h3 id="who"></h3><select aria-label="Invitation language" id="language">'+opts(Object.keys(words),person.lang)+'</select><div id="page"></div><div class="browse"><button id="backPage">Previous</button><small>'+(page+1)+' / 4</small><button id="forward">Next page</button></div><p><button class="link" onclick="openWebsite(current)">Back to invitation</button></p></div>')
who.textContent=person.guest?'Dear '+person.guest:pair(i)
language.onchange=()=>{person.lang=language.value;book(i,page)}
backPage.onclick=()=>book(i,(page+3)%4);$('forward').onclick=()=>book(i,(page+1)%4)
const body=$('page')
body.innerHTML='<h3>'+titles[page]+'</h3>'+[
'<div id="memory"></div><button class="link" id="cycle">Next photo</button><p id="greeting"></p><small>Sample story</small><p>We met at a friend’s wedding. One shared dance turned into years of train rides, Sunday breakfasts and now a celebration of our own.</p>',
'<p>'+friendly()+' · '+city+' · IST</p><div class="timeline">10 am · Haldi · Marigold yellow<br>1 pm · Mehendi · Sage green<br>5 pm · '+w[2]+' · Rose and gold<br>8 pm · '+w[3]+' · Formal<br>9 pm · Sangeet · Jewel tones</div><p><a class="pill" href="'+link+'" target="_blank">Add wedding to calendar</a></p>',
'<p>'+city+' · '+friendly()+'</p><p>Sample destination. The venue address will appear on the couple’s final invitation.</p><a class="pill" target="_blank" href="https://www.google.com/maps/search/?api=1&query='+city+'">Explore '+city+'</a><p><button class="link" id="guestReply">Copy RSVP</button></p><p><a class="pill insta" href="https://www.instagram.com/direct/inbox/" target="_blank">Message on Instagram</a></p><small>Paste the RSVP into a chat with your host on Instagram. This demo does not send a reply automatically.</small>',
'<textarea id="wish" maxlength="280" placeholder="Write a wedding wish" aria-label="Your wish"></textarea><button id="postWish" class="pill">Add sample wish</button><p id="notes"></p><small>Demo wishes stay on this page until you reload.</small>'
][page]
if(page===0){
greeting.textContent=w[1]+' · '+pair(i)
body.querySelector('p:last-child').textContent={English:'We met at a friend’s wedding. One shared dance turned into years of train rides, Sunday breakfasts and now a celebration of our own.',Hindi:'हम एक दोस्त की शादी में मिले थे। अब अपनी शादी में आपका स्वागत करने के लिए उत्सुक हैं।',Telugu:'ఒక స్నేహితుడి పెళ్లిలో మేము కలిశాం. ఇప్పుడు మా పెళ్లికి మిమ్మల్ని ఆహ్వానిస్తున్నాం.',Tamil:'ஒரு நண்பரின் திருமணத்தில் சந்தித்தோம். இப்போது எங்கள் திருமணத்திற்கு உங்களை அழைக்கிறோம்.',Kannada:'ಸ್ನೇಹಿತರ ಮದುವೆಯಲ್ಲಿ ನಾವು ಭೇಟಿಯಾದೆವು. ಈಗ ನಮ್ಮ ಮದುವೆಗೆ ನಿಮ್ಮನ್ನು ಆಹ್ವಾನಿಸುತ್ತೇವೆ.'}[person.lang]
function photoShow(){memory.style.background=pictures.length?'url("'+pictures[photoIndex%pictures.length]+'") center/cover':'url(photos.jpg) '+['0 0','100% 0','0 100%'][photoIndex%3]+' /202% 202%';if(!reduce)memory.animate([{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'scale(1)'}],450)}
cycle.hidden=pictures.length===1;cycle.onclick=()=>{photoIndex++;photoShow()};photoShow()
}
if(page===2)guestReply.onclick=async()=>{const text=('RSVP for '+pair(i)+' on '+friendly()+'. '+(person.guest||'I')+' will attend.');try{await navigator.clipboard.writeText(text);guestReply.textContent='RSVP copied'}catch{prompt('Copy RSVP',text)}}
if(page===3){const list=()=>notes.textContent=wishes.join(' • ');list();postWish.onclick=()=>{if(wish.value.trim())wishes.push(wish.value.trim());wish.value='';list()}}
if(!reduce)body.animate([{transform:'perspective(750px) rotateY(-75deg)',opacity:.2},{transform:'perspective(750px) rotateY(0)',opacity:1}],520)
}
function readInvite(){
if(!location.hash.startsWith('#invite='))return
const q=new URLSearchParams(location.hash.slice(8));let i=Number(q.get('i'));if(!themes.includes(i))return
for(let k of ['a','b','guest'])person[k]=(q.get(k)||'').slice(0,k==='guest'?35:12)
if(Object.hasOwn(words,q.get('lang')))person.lang=q.get('lang')
if(Object.hasOwn(palette,q.get('shade')))person.shade=q.get('shade')
if(/^\d{4}-\d\d-\d\d$/.test(q.get('date'))&&Number.isFinite(Date.parse(q.get('date'))))person.date=q.get('date')
envelope(i)
}
window.addEventListener('hashchange',readInvite);readInvite()
if(!reduce&&matchMedia('(pointer:fine)').matches){let last=0;document.addEventListener('pointermove',e=>{if(Date.now()-last<100||!e.target.closest('.stage,.theatre'))return;last=Date.now();let star=document.createElement('span');star.className='spark';star.textContent='✦';star.style.left=e.clientX+'px';star.style.top=e.clientY+'px';(modal.open?modal:document.body).append(star);star.animate([{opacity:1},{opacity:0,transform:'translateY(22px) scale(.2)'}],500).onfinish=()=>star.remove()})}

function refreshGrid(){
if(!filters.querySelector('button:first-child[aria-pressed=true]'))return
grid.querySelectorAll('.scene').forEach((s,j)=>paint(s,themes[j]))
}
modal.addEventListener('close',refreshGrid)
filters.addEventListener('click',()=>queueMicrotask(refreshGrid))
