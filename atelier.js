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
show('<div class="exhibit"><div class="mount '+(square?'square ':'')+(k===5?'dark':'')+'" style="--ratio:'+(square?1:.6667)+'"><button id="artZoom" aria-label="Zoom artwork" aria-pressed="false">'+artwork(i)+'</button></div><div class="notes"><div class="label">'+mediums[k]+'</div><h2>'+designs[i]+'</h2><p>'+folios[i-50][1]+'</p><div class="tools"><button id="zoomLabel">Zoom in</button><button id="backCollection">View collection</button></div><button class="pill" id="requestArt">'+(k===5?'Request a custom quote':'Choose design · '+prices[k])+'</button><div class="browse"><button id="artPrev">Previous</button><small>'+(j+1)+' of 20</small><button id="artNext">Next design</button></div></div></div>')
modal.classList.add('cinema')
const zoom=document.getElementById('artZoom'),mount=zoom.parentNode,face=zoom.firstChild
const origin=e=>{const b=zoom.getBoundingClientRect();face.style.setProperty('--origin',Math.max(0,Math.min(100,100*(e.clientX-b.left)/b.width))+'% '+Math.max(0,Math.min(100,100*(e.clientY-b.top)/b.height))+'%')}
function toggle(e){const active=mount.classList.toggle('zoom');zoom.setAttribute('aria-pressed',active);zoomLabel.textContent=active?'Zoom out':'Zoom in';if(e.currentTarget===zoom&&e.detail)origin(e);else face.style.setProperty('--origin','50% 50%')}
zoom.onclick=zoomLabel.onclick=toggle
zoom.onpointermove=e=>{if(mount.classList.contains('zoom'))origin(e)}
artPrev.onclick=()=>exhibit(k,groups[k][(j+19)%20])
artNext.onclick=()=>exhibit(k,groups[k][(j+1)%20])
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
modal.addEventListener('keydown',e=>{if(!modal.classList.contains('cinema'))return;if(e.key==='ArrowLeft')artPrev.click();if(e.key==='ArrowRight')artNext.click()})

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
