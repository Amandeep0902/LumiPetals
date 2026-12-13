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
const chosen=panel.querySelector('.faith-picker')?.dataset.choice||''
const couple=[person.a,person.b].filter(Boolean).join(' & ')+(person.date?' '+person.date:'')+(person.shade?' · '+person.shade:'')
show('<h3>Order details</h3><select id="service" aria-label="Service">'+services.map((n,j)=>'<option '+(k===j?'selected':'')+'>'+n+' · '+prices[j]+'</option>').join('')+'</select><select id="design" aria-label="Design"></select><select hidden id="medium" aria-label="Animation format"><option>MP4 video</option><option>Looping GIF</option></select><details class="brief"><summary>Add a note</summary><textarea maxlength="250" id="msg" aria-label="Message" placeholder="Event date, names, venue or design ideas"></textarea></details><button class="link" id="cp">Copy order details</button><a class="pill insta" href="https://ig.me/m/lumipetals.studio" target="_blank" rel="noopener">Instagram</a><a class="pill whatsapp" id="waOrder" target="_blank" rel="noopener">WhatsApp</a><small id="statusMsg"></small>')
const message=()=> 'ORDER — Hi Lumipetals Studio! I’m interested in '+service.value+(design.selectedIndex?' ('+design.value+')':'')+(service.selectedIndex===6?' · '+medium.value:'')+'. '+msg.value+' Could you confirm availability and next steps?'
function update(){document.getElementById('waOrder').href='https://wa.me/918722890691?text='+encodeURIComponent(message());cp.textContent='Copy order details';statusMsg.textContent=''}
function options(){medium.hidden=service.selectedIndex!==6;let choices=groups[service.selectedIndex]||(service.selectedIndex===4?groups[0]:[]);design.hidden=!choices.length;design.innerHTML='<option>Help me choose a design</option>'+choices.map(j=>'<option '+(i===j?'selected':'')+'>'+designs[j]+'</option>').join('');update()}
if(k===6)msg.placeholder='Your wording, event date and preferred delivery date';if(k===5)msg.placeholder="Your initials, colours and occasion";if(couple&&(k===0||k===4))msg.value=couple+" ";if(chosen){msg.value+=chosen+" ";msg.closest("details").open=true}options();service.onchange=options;design.onchange=medium.onchange=msg.oninput=update
cp.onclick=async()=>{try{await navigator.clipboard.writeText(message());cp.textContent='Copied!'}catch{statusMsg.textContent=message()}}
}
function scene(i){
if(i>=260)return voyage(i)
const [a,b]=names[i].split(' & ')
const style=i>=90?'--bg:url(new4.jpg) '+(0.5+(i%5)*24.75)+'% '+(i<95?2:98)+'% /510% 204%':i<6?'--bg:url(art.jpg) '+[0,50,100][i%3]+'% '+(i>2?100:0)+'% /304% 201%':'--bg:url(s0.jpg) '+(1+(i-10)*24.5)+'% 1% /505% 202%'
const date=i>=90?'14 February 2027':['14 February 2027','14 · II · 27','Sunday, 14 February','', '14 / 02 / 27','February 14, 2027','','','','','14th February 2027','SUN 14 FEB 27','14.02.27','XIV · II · MMXXVII','14 February 2027'][i]
const tag=i>=90?['Winter wedding','A royal celebration','Across the sea','With our families','In full bloom','Our wedding','Under the moon','Together in Tuscany','The garden wedding','With love'][i-90]:['The royal wedding','Under the stars','With our families','', 'Himalayan vows','A wedding story','','','','','Garden ceremony','Meet us by the sea','The desert edit','An evening in Mysuru','A Bengali wedding'][i]
return '<span class="scene v'+i+'" style="'+style+'"><span class="world"><span class="land"></span><span class="accent"></span><span class="type"><span class="tag">'+tag+'</span><span class="pair"><span class="one">'+a+'</span><span class="join">'+(i===2?'weds':i===11?'+':'&')+'</span><span class="two">'+b+'</span></span><span class="date">'+date+'</span></span><span class="place">'+cities[i]+'</span></span></span>'
}
function openWebsite(i){
const position=groups[0].indexOf(i), n=i>=260?i-260+20:position-24
const motifs=['Palace doors','Starry sky','Temple steps','Mountain layers','Wedding album','Garden locket','Beach postcard','Desert arch','Peacock medallion','Bengal scroll','Snowfall','Pink city','Island breeze','Marigold swing','Poppy garden','Backwater journey','Moonrise','Olive grove','Lavender skies','Golden reflections']
show('<div class="experience"><div class="theatre">'+scene(i)+'<button id="again">↻ Replay opening</button></div><div class="sidebar"><small class="label">'+(motifs[n]||cities[i]+' · Destination wedding')+'</small><h2>'+designs[i]+'</h2><details><summary>Preview your names</summary><div class="fields"><input id="firstName" maxlength="12" aria-label="First partner"><input id="secondName" maxlength="12" aria-label="Second partner"></div></details><details><summary>Try the RSVP</summary><form id="rsvp"><p>Sample invitation. No reply is sent.</p><select aria-label="Attendance" id="reply"><option>Joyfully attending</option><option>Unable to attend</option></select><button class="pill">Confirm RSVP</button></form></details><button class="pill" onclick="order(0,'+i+')">Order &amp; pay · ₹599</button><div class="browse"><button id="previous">Previous</button><small>'+(position+1)+' of '+groups[0].length+'</small><button id="next">Next design</button></div></div></div>')
modal.classList.add('wide')
const stage=panel.querySelector('.scene'),world=stage.firstElementChild,original=names[i].split(' & ')
photos(panel.querySelector(".sidebar"),stage,true,i)
const fields=[firstName,secondName]
function personalise(){
const pair=stage.querySelector('.pair')
const vals=fields.map((f,j)=>f.value.trim()||original[j])
stage.querySelector('.one').textContent=vals[0];stage.querySelector('.two').textContent=vals[1]
pair.style.setProperty('--fit',Math.min(1,6/Math.max(...vals.map(v=>v.length)),10/vals.join('').length))
}
fields.forEach((f,j)=>{f.placeholder=original[j];f.oninput=personalise})
function change(step){openWebsite(groups[0][(position+step+groups[0].length)%groups[0].length])}
previous.onclick=()=>change(-1);next.onclick=()=>change(1)
rsvp.onsubmit=e=>{e.preventDefault();e.target.textContent='Demo RSVP confirmed · '+document.getElementById('reply').value}
const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
function reveal(){
if(!stage.animate)return;stage.getAnimations?.({subtree:true}).forEach(a=>a.cancel())
stage.querySelectorAll('.door').forEach(d=>d.remove())
if(quiet)return
const animate=(el,from,to='none',delay=0,ms=1250)=>el.animate([{transform:from,opacity:0.15},{transform:to,opacity:1}],{duration:ms,delay,fill:'backwards',easing:'cubic-bezier(.17,.75,.26,1)'})
const land=stage.querySelector('.land'),accent=stage.querySelector('.accent'),type=stage.querySelector('.type')
if(n>=20){
const j=i-260
animate(land,'translateZ(-125px) scale(1.32)','none',0,1800)
animate(type,['rotateX(-85deg)','translateY(40%)','rotateY(88deg)','scale(.3)','rotateZ(-16deg) translateY(90%)','translateZ(150px)'][j%6],'translateZ(11px)',225)
const badge=stage.querySelector('.emblem')
if(badge)animate(badge,'rotateY(180deg) scale(.3)','none',150,950)
return
}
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
const folios=[
['Emerald Peacock','A gold peacock and a scalloped arch frame your names on deep emerald.'],
['Amalfi Blue','Lemon branches and painted coastal tiles for a destination wedding.'],
['Rose Pavilion','A scalloped rose arch with an ivory palace illustration.'],
['Moonlit Vows','A crescent moon and fine gold constellations on a plum background.'],
['Ivory Lilies','Flowing black calligraphy framed by sculpted white lilies.'],
['Royal Procession','Paired elephants beneath lotus scrollwork in vermilion and gold.'],
['Pressed Garden','Translucent layers of wildflowers and sage leaves around delicate lettering.'],
['Deco Midnight','Geometric gold rays meet a dramatic black backdrop.'],
['Wisteria Silk','A canopy of lilac flowers above handwritten names.'],
['Desert Caravan','A miniature desert procession under a sandstone arch.'],
['Haldi Pop','Cobalt brush lettering and a burst of marigold yellow for a daytime haldi.'],
['Sangeet Nights','A couple dancing under a mirrored ball with a trail of gold lights.'],
['Mehendi Garden','Henna patterns and bright parakeets in a hand-painted garden.'],
['Champagne Promise','An engagement announcement with satin folds and a solitaire in focus.'],
['Dandiya Night','A two-colour dance print with vintage festival lettering.'],
['Sunset Social','A beach gathering in the colours of a tropical sunset.'],
['Crystal Reception','Candlelight and crystal chandeliers for a formal evening reception.'],
['Festival of Lights','Three glowing diyas surrounded by intricate rangoli patterns.'],
['Pool Party','Inflatable lettering, pool reflections and a splash of citrus.'],
['Cloud Nine','A storybook balloon ride for a baby shower.'],
['Just Married','A black-and-white wedding portrait with sweeping signature lettering.'],
['Bridal Brunch','Blush satin bows and a champagne tower for a bridal brunch announcement.'],
['Hello Baby','A little knitted bear asleep on a crescent moon.'],
['Engaged','A close-up ring portrait in warm evening light.'],
['Birthday Muse','Vintage flash photography with cherries, cake and a disco ball.'],
['Save the Date','A scrapbook of candid portraits tied together with ribbon and flowers.'],
['Goa Getaway','A vintage travel postcard with a yellow scooter and vibrant coastal type.'],
['Diwali Glow','A festive greeting in plum and amber with a softly lit brass diya.'],
['Dew Botanics','A botanical skincare campaign styled in natural light.'],
['Summer Sale','Sculpted orange lettering for a bright seasonal offer.'],
['Rose Dynasty','Intertwined initials and gilded roses on burgundy.'],
['Violet Heirloom','A silver wisteria wreath with flowing initials on violet silk.'],
['Celestial Gold','A sculpted crescent and constellation marks frame a pair of initials.'],
['The Signature','A high-contrast serif monogram with a single ribbon flourish.'],
['Blush Relief','Rose-gold lettering nestled in dimensional garden roses.'],
['Peacock Court','Two jewelled peacocks form a symmetrical wedding crest.'],
['Pearl Tide','A shell, pearl and curling waves for a coastal monogram.'],
['Lotus Arch','A lotus crown over an ornate ivory and red arch.'],
['Sage Seal','An olive wax seal with a delicate eucalyptus sprig.'],
['Deco Radiance','A stepped gold sunburst surrounding a geometric monogram.']
]
const mediums={1:'Digital wedding card',2:'Event poster',3:'Social media post',5:'Custom monogram'}
for(const [j,k] of [1,2,3,5].entries())groups[k]=range(50+10*j)
folios.forEach(([name],j)=>designs[j+50]=name)
function artwork(i){
if(i>=284)return showcase(i)
if(i>=160)return edition(i)
if(i>=100){
const j=i%10,sheet=Math.floor((i-100)/10)
return '<span class="print" role="img" aria-label="'+folios[i-50][1]+'" style="--image:url(new'+sheet+'.jpg);--pos:'+(0.5+(j%5)*24.75)+'% '+(j<5?2:98)+'%;--ratio:'+(sheet<2?.6:1)+';background-size:510% 204%"></span>'
}
const j=i-50, sheet=Math.floor(j/5), cell=j%5
const pos=[2.83,50,97.17][cell%3]+'% '+(cell<3?3.7:96.3)+'%'
return '<span class="print" role="img" aria-label="'+folios[j][1]+'" style="--image:url(folio'+sheet+'.jpg);--pos:'+pos+';--ratio:'+(j<20?0.6667:1)+'"></span>'
}
function exhibit(k,i){
const j=groups[k].indexOf(i),square=k===3||k===5
show('<div class="exhibit"><div class="mount '+(square?'square ':'')+(k===5?'dark':'')+'" style="--ratio:'+(square?1:.6667)+'"><button id="artZoom" aria-label="Zoom artwork" aria-pressed="false">'+artwork(i)+'</button></div><div class="notes"><div class="label">'+mediums[k]+'</div><h2>'+designs[i]+'</h2><div class="tools"><button id="zoomLabel">Zoom in</button><button id="backCollection">View collection</button></div><button class="pill" id="requestArt">'+(k===5?'Request a custom quote':'Order &amp; pay · '+prices[k])+'</button><div class="browse"><button id="artPrev">Previous</button><small>'+(j+1)+' of '+groups[k].length+'</small><button id="artNext">Next design</button></div></div></div>')
modal.classList.add('cinema')
const zoom=document.getElementById('artZoom'),mount=zoom.parentNode,face=zoom.firstChild
const origin=e=>{const b=zoom.getBoundingClientRect();face.style.setProperty('--origin',Math.max(0,Math.min(100,100*(e.clientX-b.left)/b.width))+'% '+Math.max(0,Math.min(100,100*(e.clientY-b.top)/b.height))+'%')}
function toggle(e){const active=mount.classList.toggle('zoom');zoom.setAttribute('aria-pressed',active);zoomLabel.textContent=active?'Zoom out':'Zoom in';if(e.currentTarget===zoom&&e.detail)origin(e);else face.style.setProperty('--origin','50% 50%')}
photos(panel.querySelector('.notes'),face,k===1,i)
zoom.onclick=zoomLabel.onclick=toggle
zoom.onpointermove=e=>{
if(mount.classList.contains('zoom')){zoom.style.transform='';origin(e);return}
if(e.pointerType==='mouse'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
const r=zoom.getBoundingClientRect()
zoom.style.transform='perspective(1000px) rotateX('+((.5-(e.clientY-r.top)/r.height)*12)+'deg) rotateY('+(((e.clientX-r.left)/r.width-.5)*14)+'deg)'
}}
zoom.onpointerleave=()=>zoom.style.transform=''
artPrev.onclick=()=>exhibit(k,groups[k][(j+groups[k].length-1)%groups[k].length])
artNext.onclick=()=>exhibit(k,groups[k][(j+1)%groups[k].length])
backCollection.onclick=()=>modal.close()
requestArt.onclick=()=>order(k,i)
if((i>=110&&i<=119)||i===120||i===121){
const film=document.createElement('button')
film.textContent='Watch Santa’s sleigh'
film.className='pill'
film.onclick=()=>watchClip(i<115||i===120?17:18)
requestArt.before(film)
}
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)zoom.animate([{transform:'rotateY(-18deg) translateY(12px)',opacity:.35},{transform:'none',opacity:1}],420)
}
modal.addEventListener('keydown',e=>{if(!modal.classList.contains('cinema')||e.target.matches('input,select,textarea'))return;if(e.key==='ArrowLeft')artPrev.click();if(e.key==='ArrowRight')artNext.click()})

const winterThemes=['Alpine Chalet','Pink City','Aegean Blue','Marigold Swing','Poppy Garden','Kerala Palms','Midnight Peaks','Olive Grove','Lavender Castle','Golden Reflections']
winterThemes.forEach((title,j)=>{
designs[90+j]=title
names[90+j]=['Tia & Jai','Riya & Ram','Maya & Leo','Nila & Dev','Eva & Sid','Uma & Ravi','Ava & Arya','Gia & Max','Lea & Sam','Asha & Raj'][j]
cities[90+j]=['Manali','Jaipur','Santorini','Udaipur','Ooty','Alappuzha','Gulmarg','Florence','Provence','Amritsar'][j]
})
groups[0].push(...range(90));groups[4]=groups[0]
const extras=[
['Ruby Mandala','Antique brass petals on ruby velvet.'],['Sapphire Lotus','Silver lotuses on midnight blue.'],['Flamingo Cove','A tropical border of hibiscus and flamingos.'],['Pearl Bow','A satin bow and pearls on warm ivory.'],['Autumn Copper','Maple leaves in amber and copper.'],['Snowbound','Snowy pines and a mountain retreat.'],['Palace Parade','Pastel elephants and a Jaipur palace.'],['Checkmate','Bold checks with a minimal cream centre.'],['Sun & Moon','Gold celestial motifs on lavender.'],['Turquoise Doors','An ornate doorway framed with blossoms.'],
['Merry Christmas','Flowing gold lettering on a crimson Christmas ribbon.'],['Christmas Market','A snowy village lit by lanterns.'],['Christmas Gala','Emerald velvet and gold ornaments.'],['Jingle Party','Candy canes and playful pink lettering.'],['Silent Night','Candlelight and stars for a Christmas gathering.'],
['Midnight 2027','Gold New Year fireworks reflected on the water.'],['Disco 2027','Ring in the New Year under a pink mirror ball.'],['Chrome 2027','A futuristic New Year in silver and midnight blue.'],['Tropical 2027','A palm-framed sunset for a New Year beach party.'],['Confetti 2027','A New Year greeting in ivory and gold.'],
['Christmas Bakery','Iced gingerbread stars for the festive season.'],['Cheers to 2027','A golden toast to the New Year.'],['Aura','Rose perfume and satin.'],['Cold Brew','Iced coffee with caramel swirls.'],['Sangeet Glow','A bridal portrait in deep violet.'],['Move','Coral sportswear campaign.'],['Sunday Brunch','A bakery announcement in warm morning light.'],['Emerald Heirloom','A gold jewellery campaign on rich green velvet.'],['Casa','A sunlit interior in warm terracotta.'],['Dream','A travel announcement with hot air balloons.'],
['Royal Elephants','A gold elephant crest on indigo.'],['White Petals','A white floral letterpress initial.'],['Scarlet Seal','A classic red wax monogram.'],['Copper Knot','A metallic initial with a single flowing knot.'],['Malachite Sun','A radiant gold sun on deep green.'],['Butterfly Lace','Delicate gold butterfly wings.'],['Pearl Blossom','A pearl flower with a gold initial.'],['Frost Crystal','A silver snowflake monogram.'],['Lemon Grove','A fresh wreath of lemons and leaves.'],['Ruby Crown','A jewelled crown over a gold initial.']]
extras.forEach((f,j)=>{folios[50+j]=f;designs[100+j]=f[0]})
;[1,2,3,5].forEach((k,j)=>{const ids=range(100+10*j);groups[k]=k===2?ids.concat(groups[k]):groups[k].concat(ids)})
filter(0)
newCollections.forEach((list,section)=>list.forEach((title,n)=>{
 const i=260+24*section+n
 designs[i]=title
 if(!section){names[i]=voyagePairs[n].replace(' ',' & ');cities[i]=voyageCities[n]}
}))
groups[0].unshift(...range(260,24))
filter(0)
const $=id=>document.getElementById(id),themes=groups[0],reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const person={a:'',b:'',date:'',shade:'',lang:'English',guest:''}
let likes=[],audioCtx,tick,timer,pictures=[],current=260,photoIndex=0
try{likes=JSON.parse(localStorage.lumiSaved||'[]').filter(x=>themes.includes(x))}catch{}
const palette={'Original':'','Rose':'#ff91ae','Emerald':'#009e77','Gold':'#ffc247','Indigo':'#7767f2','Ivory':'#fff4cd'}
const words={English:['You are invited','Celebrate with us','Wedding','Dinner'],Hindi:['सादर आमंत्रण','हमारी खुशियों में शामिल हों','विवाह','रात्रि भोज'],Telugu:['శుభ ఆహ్వానం','మాతో కలిసి జరుపుకోండి','వివాహం','విందు'],Tamil:['திருமண அழைப்பிதழ்','எங்களுடன் கொண்டாடுங்கள்','திருமணம்','விருந்து'],Kannada:['ಮದುವೆಯ ಆಹ್ವಾನ','ನಮ್ಮೊಂದಿಗೆ ಸಂಭ್ರಮಿಸಿ','ವಿವಾಹ','ಔತಣ']}
const opts=(arr,val)=>arr.map(x=>'<option '+(x===val?'selected':'')+'>'+x+'</option>').join('')
const day=()=>person.date||'2027-02-14'
const friendly=()=>new Date(day()+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
const pair=i=>names[i].split(' & ').map((v,j)=>person[j?'b':'a']||v).join(' & ')
function builder(i=current){
show('<h3>See your wedding invitation</h3><p>Try your names on any of the 44 designs.</p><form id="create"><div class="fields"><input id="a1" aria-label="First partner" maxlength="12" placeholder="First name"><input id="b1" aria-label="Second partner" maxlength="12" placeholder="Partner’s name"></div><label>Wedding date<input required type="date" id="when"></label><label>Invitation style<select id="choice">'+opts(themes.map(j=>designs[j]),designs[i])+'</select></label><label>Add a couple photo or album<input type="file" id="photo" accept="image/*" multiple></label><small>Photos stay on this device and are excluded from shared links.</small><p><button class="pill">Create my preview</button></p></form>')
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
heart.onclick=()=>saveTheme(i);$('album').onclick=()=>book(i);edit.onclick=()=>builder(i);shareBtn.onclick=()=>sharing(i);tune.onclick=()=>music(n%12)
device.onclick=()=>{turner.hidden=!turner.hidden;s.classList.toggle('phone');device.textContent=turner.hidden?'Phone view':'Flat view';s.style.transform='';turner.firstChild.value=0}
turner.firstChild.oninput=e=>s.style.transform='perspective(800px) rotateY('+e.target.value+'deg)'
night.onclick=()=>{night.textContent=host.classList.toggle('night')?'Daylight':'Twilight'}
plain.onclick=()=>{const before=s.classList.toggle('simple');plain.textContent=before?'After':'Before';if(!before){reveal();petals()}}
petals()
}
function sharing(i){
show('<h3>Share your preview</h3><p>Names, date, colour, chosen symbol and guest greeting are included in the link. Photos stay on this device.</p><input id="guest" maxlength="35" placeholder="Guest name (optional)" aria-label="Guest name"><div id="code"></div><small>Anyone with this link can see the preview. Share it only with people you trust.</small><p><button class="pill" id="copyLink">Copy link</button><a class="pill insta" href="https://www.instagram.com/direct/inbox/" target="_blank" rel="noopener">Message on Instagram</a></p><button class="link" onclick="openWebsite(current)">Back to design</button>')
$('guest').value=person.guest
function make(){person.guest=$('guest').value;const url='https://www.lumipetals.com/#invite='+new URLSearchParams({...person,i,motif:blessingFor(i)});let qr=qrcode(0,'M');qr.addData(url);qr.make();$('code').innerHTML=qr.createSvgTag(3,12);copyLink.textContent='Copy link';copyLink.onclick=async()=>{try{await navigator.clipboard.writeText(url);copyLink.textContent='Copied'}catch{prompt('Copy your preview link',url)}}}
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
if(q.has('motif')&&/^(10|[0-9])$/.test(q.get('motif')))blessingChoices.set(i,Number(q.get('motif')))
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
const clips=['Palace Petals','Jaipur Starlight','Temple Vows','Marigold Morning','Alpine Promise','Rose Engagement','Royal Jaipur','Island Escape','Kerala Palms','Lavender Romance','Sangeet Lights','Dandiya Fever','Beach Sunset','Poolside Party','Little Balloon','Diwali Glow','Birthday Gold','Winter Wishes','Midnight 2027','Just Married']
groups[6]=range(380,24).concat(range(140,20))
clips.forEach((title,j)=>designs[140+j]=title)
clips.push(...newCollections[5])
function still(j){return '<span class="cinestill"><img width="432" height="768" loading="lazy" src="motion/'+j+'.jpg?v=holiday" alt=""><span class="play" aria-hidden="true">▶</span></span>'}
function renderClips(){
 grid.className='atelier motiongrid'
 grid.innerHTML=groups[6].map(id=>id>=380?id-360:id-140).map(j=>'<button onclick="watchClip('+j+')">'+still(j)+'<h3>'+clips[j]+'</h3><span class="meta"><span>From ₹79</span><span>Play 0:06</span></span></button>').join('')
}
function allClips(){filter(6);filters.scrollIntoView({block:'start'})}
function watchClip(j){
 show('<div class="exhibit"><div class="screen"><video id="player" autoplay muted loop playsinline controls poster="motion/'+j+'.jpg?v=holiday" src="motion/'+j+'.mp4?v=holiday" aria-label="'+clips[j]+' animation"></video></div><div class="notes"><div class="label">Videos &amp; GIFs</div><h2>'+clips[j]+'</h2><p>6 seconds · Vertical · Silent loop</p><label>Choose a format<select id="filetype"><option>MP4 video</option><option>Looping GIF</option></select></label><button id="clipOrder" class="pill">Order &amp; pay · ₹79</button><p><button class="link" id="viewAll">All 20 animations</button></p><div class="browse"><button id="prevClip">Previous</button><small>'+(j+1)+' of 20</small><button id="nextClip">Next video</button></div></div></div>')
 modal.classList.add('cinema','screening')
 photos(panel.querySelector('.notes'),panel.querySelector('.screen'),false)
 $('clipOrder').onclick=()=>{let f=$('filetype').selectedIndex;order(6,j>=20?360+j:140+j);$('medium').selectedIndex=f;$('medium').onchange()}
 $('prevClip').onclick=()=>watchClip((j+clips.length-1)%clips.length)
 $('nextClip').onclick=()=>watchClip((j+1)%clips.length)
 $('viewAll').onclick=()=>{modal.close();allClips()}
}
modal.addEventListener('close',()=>modal.querySelector('video')?.pause())
modal.addEventListener('keydown',e=>{if(!modal.classList.contains('screening')||!e.key.startsWith('Arrow'))return;e.stopImmediatePropagation();if(e.target.matches('video,select'))return;if(e.key==='ArrowLeft')$('prevClip').click();if(e.key==='ArrowRight')$('nextClip').click()},true)
$('reels').innerHTML=[20,17,18].map(j=>'<button aria-label="Play '+clips[j]+'" onclick="watchClip('+j+')">'+still(j)+'<span>'+clips[j]+'</span></button>').join('')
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
;[1,2,3,5].forEach((k,j)=>{
const ids=editions.map((name,n)=>{
const i=160+j*25+n
designs[i]=name+' · '+[couples[n],topics[n],topics[n]+' Edit','Crest'][j]
return i
})
groups[k].unshift(...range(284+24*j,24),...ids)
})
