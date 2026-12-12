const services=['Wedding website','Wedding card','Single-page poster','Social media design','Wedding suite','Custom graphics','Video or GIF'],prices=['₹599','₹199','From ₹99','₹199','₹999','Get a quote','From ₹79'],notes=['Interactive invitation with RSVP','Personalised digital invitation','One poster or flyer for your event','One post or story for Instagram','','Illustrations, monograms and motifs','Animated digital invitation or greeting']
const designs=['Lake Palace','Jaipur Nights','Temple Garden','Marigold Mehendi','Himalayan Vows','Rose Mandap','Emerald Peacock','Amalfi Blue','Mehendi Night','Save the Date'],groups=[[0,1,2,4,5],[6,7],[8,3],[9,5]],names=['Anaya & Rohan','Ira & Kabir','Meera & Aditya','Anaya & Rohan','Diya & Aarav','Tara & Veer'],cities=['Udaipur','Jaipur','Madurai','Jaipur','Kedarnath','Agra']
const range=(a,n=10)=>Array.from({length:n},(_,j)=>a+j)
designs.push('Wisteria Garden','Goa Shores','Desert Fort','Peacock Grove','Bengal Red','Blue Porcelain','Lotus Pond','Lilac Wings','Art Deco','Coral Courtyard',
'Haldi','Sangeet','Mehendi','Ring Ceremony','Dandiya Night','Beach Party','Reception','Diwali','Pool Party','Baby Shower',
'Just Married','Bridal Shower','Hello Baby','Engaged','Happy Birthday','Save the Date','Beach Escape','Happy Diwali','Fresh Glow','Summer Sale')
names.push('','', '', '','Nila & Raj','Isha & Sam','Riya & Jai','Asha & Hari','Rina & Ravi','Dia & Karan','Tia & Neil','Sara & Prem','Aditi & Shiv','Nia & Arya')
cities.push('','','','','Pune','Goa','Jaisalmer','Mysuru','Kolkata')
groups[0].push(...range(10,5))
groups[1].push(...range(15,5),10,11,13)
groups[2]=range(20)
groups[3]=range(30)
groups[4]=groups[0]
groups[5]=range(40)
const initials=['AR','IK','MA','DV','TV','NR','IS','RJ','AH','RR']
designs.push(...initials.map((a,j)=>['Rose','Violet','Moon','Satin','Blush','Peacock','Coastal','Festive','Olive','Daisy'][j]+' monogram'))
function paper(i,k=0){
if(!k)return scene(i)
if(i>=10){
const j=i%10, sheet=Math.min(2,Math.floor(i/10)-1)
const pos=(1+j%5*24.5)+'% '+(j<5?1:99)+'%'
let body=i<20?'<small>The wedding of</small>'+names[i].replace(' & ','<span>&</span>')+'<em>14 · 02 · 2027</em>':i<30?'<small>Join us for</small>'+designs[i]+'<em>6 PM · Jaipur</em>':i<40?designs[i]:'<u>'+initials[j]+'</u>'
return '<span class="paper sheet s'+sheet+' kind'+k+'" style="background-image:url(s'+sheet+'.jpg);--pos:'+pos+';color:'+['#622b59','#224350','#71340e','#184639','#8a1e38'][j%5]+'"><b>'+body+'</b></span>'
}
if(i>=6)return '<span class="art" style="--x:'+((i-6)%2*100)+'%;--y:'+(i>=8?100:0)+'%"></span>'
return '<span class="paper t'+i+'" style="--pos:'+([0,50,100][i%3])+'% '+(i>2?100:0)+'%"><b><small>'+(k===3?'Save the date':k===2?'Join us for':'The wedding of')+'</small>'+(k===2?'Mehendi<br>Night':names[i].replace(' & ','<span>&</span>'))+'<em>14 · 02 · 2027</em></b></span>'
}
fan.innerHTML=[1,2,0].map(i=>paper(i,1)).join('')
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
fan.onpointermove=e=>{const box=fan.getBoundingClientRect();fan.style.transform='rotateY('+((e.clientX-box.left)/box.width-.5)*18+'deg) rotateX('+(0.5-(e.clientY-box.top)/box.height)*14+'deg)'}
fan.onpointerleave=()=>fan.style.transform=''
}
function filter(k){
filters.innerHTML=['Websites','Wedding cards','Posters & flyers','Social media','Custom graphics','Videos & GIFs'].map((n,j)=>'<button aria-pressed="'+((j>=4?j+1:j)===k)+'" onclick="filter('+(j>=4?j+1:j)+')">'+n+'</button>').join('')
if(k===6){renderClips();return}
grid.className=k?'atelier':''
if(k){
grid.innerHTML=groups[k].map(i=>'<button onclick="preview('+k+','+i+')">'+artwork(i)+'<h3>'+designs[i]+'</h3><span class="meta"><span>'+prices[k]+'</span><span>Preview</span></span></button>').join('')
return
}
grid.innerHTML=groups[k].map(i=>'<button onclick="preview('+k+','+i+')">'+paper(i,k)+'<h3>'+designs[i]+'</h3>Preview · '+prices[k]+'</button>').join('')
}
filter(0)
rates.innerHTML=[0,1,6,2,3,5].map(k=>'<button class="row" onclick="order('+k+')"><span>'+services[k]+'<small>'+notes[k]+'</small></span><strong>'+prices[k]+'</strong></button>').join('')
function show(html){modal.classList.remove('screening');stopMusic();modal.classList.remove("cinema");modal.classList.remove("wide");panel.innerHTML=html;if(!modal.open){if(modal.showModal)modal.showModal();else modal.setAttribute("open","")}modal.scrollTop=0}
function preview(k,i){
if(k){exhibit(k,i);return}
envelope(i)
}
function order(k=0,i=-1){
const couple=[person.a,person.b].filter(Boolean).join(' & ')+(person.date?' '+person.date:'')+(person.shade?' · '+person.shade:'')
show('<h3>Start your order</h3><p>Choose your service and send us your details to check availability.</p><select id="service" aria-label="Service">'+services.map((n,j)=>'<option '+(k===j?'selected':'')+'>'+n+' · '+prices[j]+'</option>').join('')+'</select><select id="design" aria-label="Design"></select><select hidden id="medium" aria-label="Animation format"><option>MP4 video</option><option>Looping GIF</option></select><textarea id="msg" aria-label="Message" placeholder="Event date, names, venue or design ideas"></textarea><button class="pill" id="cp">Copy order details</button><a class="pill insta" href="https://ig.me/m/lumipetals.studio" target="_blank" rel="noopener">Message on Instagram</a><p><a class="link" target="_blank" href="https://www.instagram.com/lumipetals.studio/">Instagram · @lumipetals.studio</a></p><small id="statusMsg"></small>')
const message=()=> 'ORDER — Hi Lumipetals Studio! I’m interested in '+service.value+(design.selectedIndex?' ('+design.value+')':'')+(service.selectedIndex===6?' · '+medium.value:'')+'. '+msg.value+' Could you confirm availability and next steps?'
function update(){cp.textContent='Copy order details';statusMsg.textContent='Copy your details, then paste them into an Instagram message to @lumipetals.studio.'}
function options(){medium.hidden=service.selectedIndex!==6;let choices=groups[service.selectedIndex]||(service.selectedIndex===4?groups[0]:[]);design.hidden=!choices.length;design.innerHTML='<option>Help me choose a design</option>'+choices.map(j=>'<option '+(i===j?'selected':'')+'>'+designs[j]+'</option>').join('');update()}
if(k===6)msg.placeholder='Your wording, event date and preferred delivery date';if(k===5)msg.placeholder="Your initials, colours and occasion";if(couple&&(k===0||k===4))msg.value=couple+" ";options();service.onchange=options;design.onchange=medium.onchange=msg.oninput=update
cp.onclick=async()=>{try{await navigator.clipboard.writeText(message());cp.textContent='Copied!'}catch{statusMsg.textContent=message()}}
}
function scene(i){
const [a,b]=names[i].split(' & ')
const style=i>=90?'--bg:url(new4.jpg) '+(0.5+(i%5)*24.75)+'% '+(i<95?2:98)+'% /510% 204%':i<6?'--bg:url(art.jpg) '+[0,50,100][i%3]+'% '+(i>2?100:0)+'% /304% 201%':'--bg:url(s0.jpg) '+(1+(i-10)*24.5)+'% 1% /505% 202%'
const date=i>=90?'14 February 2027':['14 February 2027','14 · II · 27','Sunday, 14 February','', '14 / 02 / 27','February 14, 2027','','','','','14th February 2027','SUN 14 FEB 27','14.02.27','XIV · II · MMXXVII','14 February 2027'][i]
const tag=i>=90?['Winter wedding','A royal celebration','Across the sea','With our families','In full bloom','Our wedding','Under the moon','Together in Tuscany','The garden wedding','With love'][i-90]:['The royal wedding','Under the stars','With our families','', 'Himalayan vows','A wedding story','','','','','Garden ceremony','Meet us by the sea','The desert edit','An evening in Mysuru','A Bengali wedding'][i]
return '<span class="scene v'+i+'" style="'+style+'"><span class="world"><span class="land"></span><span class="accent"></span><span class="type"><span class="tag">'+tag+'</span><span class="pair"><span class="one">'+a+'</span><span class="join">'+(i===2?'weds':i===11?'+':'&')+'</span><span class="two">'+b+'</span></span><span class="date">'+date+'</span></span><span class="place">'+cities[i]+'</span></span></span>'
}
function openWebsite(i){
const n=groups[0].indexOf(i)
const motifs=['Palace doors','Starry sky','Temple steps','Mountain layers','Wedding album','Garden locket','Beach postcard','Desert arch','Peacock medallion','Bengal scroll','Snowfall','Pink city','Island breeze','Marigold swing','Poppy garden','Backwater journey','Moonrise','Olive grove','Lavender skies','Golden reflections']
show('<div class="experience"><div class="theatre">'+scene(i)+'<button id="again">↻ Replay opening</button></div><div class="sidebar"><small class="label">'+motifs[n]+'</small><h2>'+designs[i]+'</h2><p>14 February 2027 · '+cities[i]+'<br>Ceremony at 5 pm · Dinner at 8 pm</p><label>Preview your names</label><div class="fields"><input id="firstName" maxlength="12" aria-label="First partner"><input id="secondName" maxlength="12" aria-label="Second partner"></div><details><summary>Try the RSVP</summary><form id="rsvp"><p>Sample invitation. No reply is sent.</p><select aria-label="Attendance" id="reply"><option>Joyfully attending</option><option>Unable to attend</option></select><button class="pill">Confirm RSVP</button></form></details><button class="pill" onclick="order(0,'+i+')">Choose this design · ₹599</button><div class="browse"><button id="previous">Previous</button><small>'+(n+1)+' of 20</small><button id="next">Next design</button></div></div></div>')
modal.classList.add('wide')
const stage=panel.querySelector('.scene'),world=stage.firstElementChild,original=names[i].split(' & ')
const fields=[firstName,secondName]
function personalise(){
const pair=stage.querySelector('.pair')
const vals=fields.map((f,j)=>f.value.trim()||original[j])
stage.querySelector('.one').textContent=vals[0];stage.querySelector('.two').textContent=vals[1]
pair.style.setProperty('--fit',Math.min(1,6/Math.max(...vals.map(v=>v.length)),10/vals.join('').length))
}
fields.forEach((f,j)=>{f.placeholder=original[j];f.oninput=personalise})
function change(step){openWebsite(groups[0][(n+step+20)%20])}
previous.onclick=()=>change(-1);next.onclick=()=>change(1)
rsvp.onsubmit=e=>{e.preventDefault();e.target.textContent='Demo RSVP confirmed · '+document.getElementById('reply').value}
const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
function reveal(){
if(!stage.animate)return;stage.getAnimations?.({subtree:true}).forEach(a=>a.cancel())
stage.querySelectorAll('.door').forEach(d=>d.remove())
if(quiet)return
const animate=(el,from,to='none',delay=0,ms=1250)=>el.animate([{transform:from,opacity:0.15},{transform:to,opacity:1}],{duration:ms,delay,fill:'backwards',easing:'cubic-bezier(.17,.75,.26,1)'})
const land=stage.querySelector('.land'),accent=stage.querySelector('.accent'),type=stage.querySelector('.type')
if(n>=10){
const starts=['translateY(-90%) rotateX(-30deg)','rotateY(80deg)','translateX(-90%) rotateZ(12deg)','rotateX(105deg)','scale(.15) rotate(-40deg)','translate3d(100%,20%,80px)','translateY(100%) scale(.3)','rotateY(-140deg)','translateZ(280px) rotate(-15deg)','rotateX(-95deg) translateY(75%)']
animate(land,'translateZ(-160px) scale(1.22)','none',0,1600)
animate(type,starts[n-10],'none',250)
}
if(n===0){
for(let x of [0,1]){let d=document.createElement('span');d.className='door';d.style.left=x*50+'%';d.style.transformOrigin=x?'right':'left';world.append(d);d.animate([{transform:'rotateY(0)'},{transform:'rotateY('+(x?-118:118)+'deg)'}],{duration:1550,easing:'ease-in-out'}).onfinish=()=>d.remove()}
animate(type,'translateZ(-260px)','none',360)
}
if(n===1){animate(accent,'rotateZ(-150deg) scale(.1)','none',0,2000);animate(type,'rotateX(-80deg) translateZ(95px)')}
if(n===2){animate(land,'rotateX(78deg) translateZ(-80px)');animate(type,'translateY(-120%) rotateX(58deg)','none',240)}
if(n===3){animate(land,'translateZ(260px) translateY(25%)','none',0,1900);animate(type,'translate3d(-115%,0,90px)','none',200)}
if(n===4){world.style.transformOrigin='left';animate(world,'rotateY(-115deg)');animate(type,'translateZ(130px)','none',480)}
if(n===5){animate(land,'rotateY(270deg) scale(.1)');animate(type,'translateY(80%) rotateX(-55deg)','none',410)}
if(n===6){animate(world,'translate3d(70%,-45%,-380px) rotateY(175deg) rotateZ(30deg)');animate(land,'rotate(-15deg) scale(.55)','rotate(-5deg)',320)}
if(n===7){animate(land,'translateZ(-460px) rotateY(55deg)');animate(type,'translate3d(120%,0,50px) rotateY(-80deg)','none',230)}
if(n===8){animate(accent,'rotateY(360deg) scale(.2)','none',0,1650);animate(type,'translateZ(-200px) rotate(-45deg)','none',420)}
if(n===9){land.style.transformOrigin='top';animate(land,'scaleY(.02) rotateX(-65deg)');animate(type,'translateY(-50%) rotateX(90deg)','none',350)}
}
enhance(i,n,stage,reveal,personalise);again.onclick=()=>{reveal();petals()};reveal()
if(!quiet){stage.onpointermove=e=>{const r=stage.getBoundingClientRect();world.style.transform='rotateY('+((e.clientX-r.left)/r.width-.5)*16+'deg) rotateX('+(0.5-(e.clientY-r.top)/r.height)*12+'deg)'};stage.onpointerleave=()=>world.style.transform=''}
}
