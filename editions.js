const editions=[
'Jasmine Court','Ruby Pavilion','Moonlit Lotus','Citrine Sky','Indigo Tide','Rose Window','Mint Palace','Ember Garden','Pearl Canopy','Saffron Halo','Velvet Orchid','Rainforest','Coral Reef','Lilac Dawn','Azure Crest','Honeycomb','Garnet Vines','Winter Pine','Copper Cloud','Peony Silk','Dusk Meadow','Celestial Blue','Golden Hour','Mulberry Lace','Olive Terrace']
const inks='163f39 720e27 162240 764010 15296c 782f4b 115945 8d321b 59402d 9a4710 45214a 0b3826 943b40 523b79 174d72 6e4917 571127 143538 703822 85284b 384023 151939 8a4b18 532139 464927'.split(' ')
const topics='Diwali|Christmas|New Year 2027|Haldi|Mehendi|Sangeet|Engagement|Reception|Housewarming|Birthday|Anniversary|Baby Shower|Music Night|Art Market|Sunday Brunch|Jewellery|Skincare|Grand Opening|Fashion Week|Coffee Club|Yoga Retreat|Midnight Sale|Photography|Floral Studio|Wedding Fair'.split('|')
const couples='Aarav Mira|Kiran Riya|Isha Dev|Neha Arjun|Asha Kabir|Zara Ali|Nina Sam|Arya Veer|Leela Jai|Aditi Om|Rhea Ravi|Anu Neil|Aman Sara|Tara Adi|Dia Kunal|Noor Aryan|Ira Yash|Eva Ryan|Sia Rohan|Aanya Raj|Meera Krish|Anya Dhruv|Kiara Sid|Nisha Amar|Radha Mohan'.split('|')
function edition(i){
 const n=(i-160)%25,g=Math.floor((i-160)/25),ink='#'+inks[n]
 const [a,b]=couples[n].split(' '),sheet=['weddings','posters','social','crests'][g]
 const align=['center','left','center','right','center'][n%5]
 const family=['Georgia','Palatino Linotype,Palatino,serif','Times New Roman,serif','Georgia','Baskerville,serif'][Math.floor(n/5)]
 const pos=(0.244+n%5*24.878)+'% '+(0.244+Math.floor(n/5)*24.878)+'%'
 const photo='<span class="artplate" style="background-image:url('+sheet+'.jpg);background-position:'+pos+'"></span>'
 const names=n%3===0?a+'<em> &amp; </em>'+b:a+'<br><em>and</em><br>'+b
 const card='<span class="vows" style="top:'+([51,55,50,49,52,51,40,50,52,48,50,47,48,49,48,50,51,43,51,48,48,53,43,51,41][n])+'%"><small>'+['WITH LOVE','SAVE THE DATE','OUR WEDDING','TOGETHER','THE WEDDING OF'][n%5]+'</small><span style="font-size:'+(n%3===0?7:9)+'cqw">'+names+'</span><small>18 · 12 · 2027</small></span>'
 const caption='<span class="campaign" style="text-align:'+align+'"><small>'+ (g===1?['YOU’RE INVITED','CELEBRATE','JOIN US','SPECIAL EVENT','SAVE THE DATE'][n%5]:['THE EDIT','NEW STORIES','DISCOVER','SPOTLIGHT','IN FOCUS'][n%5])+'</small><span style="font-size:'+Math.min(12,132/topics[n].length)+'cqw">'+topics[n]+'</span></span>'
 return '<span class="print edition series'+g+' layout'+((n+g)%5)+'" style="--ratio:'+ (g<2?2/3:1)+';--shade:'+ink+';font-family:'+family+';font-style:'+(n%4===0?'italic':'normal')+'">'+photo+(g===0?card:g===3?'':caption)+'</span>'
}
const motifsList=['Crescent and star','Christian cross','Khanda','Dharma wheel','Star of David','Lotus','Lord Krishna','Goddess Lakshmi','Lord Shiva','Lord Ganesha']
function photos(host,face,wedding=true,id){
 face.querySelector('.seal-preview')?.remove()
 const box=document.createElement('div')
 box.className='faith-picker'
 box.innerHTML='<label>Faith &amp; symbols · optional<select aria-label="Faith or symbol"><option>No symbol</option>'+motifsList.map(name=>'<option>'+name+'</option>').join('')+'</select></label><details><summary>Use your own artwork'+(wedding?' or couple photo':'')+'</summary><small>Preview only. Send your images separately after ordering.</small></details><small class="orderHint" hidden>Your choice will appear in your editable order note.</small>'
 host.querySelector('h2').after(box)
 const select=box.querySelector('select'),hint=box.querySelector('.orderHint')
 const notes=['','']
 function sync(){
  box.dataset.choice=notes.filter(Boolean).join(' · ')
  hint.hidden=!box.dataset.choice
 }
 const badge=document.createElement('span')
 badge.className='portrait portrait0 emblem'
 badge.setAttribute('role','img')
 for(let j=0;j<(wedding?2:1);j++){
  const label=document.createElement('label')
  label.innerHTML=(j?'Couple photo':'Your deity or symbol')+'<input type="file" accept="image/jpeg,image/png,image/webp"><button hidden type="button">Remove</button>'
  box.querySelector('details').append(label)
  const input=label.querySelector('input'),remove=label.querySelector('button'),img=document.createElement('img')
  img.className='portrait portrait'+j
  img.alt=j?'Couple photo':'Custom artwork'
  function clear(){
   img.remove();img.removeAttribute('src');remove.hidden=true;notes[j]=''
   if(!j){badge.remove();select.selectedIndex=0;if(Number.isInteger(id))blessingChoices.set(id,0)}
   sync()
  }
  remove.onclick=()=>{input.value='';clear()}
  if(!j)select.onchange=()=>{
   const n=select.selectedIndex-1
   input.value='';clear()
   if(n<0)return
   if(Number.isInteger(id))blessingChoices.set(id,n+1)
   select.selectedIndex=n+1
   badge.style.background=n===9?'center/cover url(ganesha.jpg)':(n%3*50)+'% '+Math.floor(n/3)*50+'% / 300% 300% url(medallions.jpg)'
   badge.setAttribute('aria-label',motifsList[n])
   face.append(badge)
   notes[0]='Motif: '+motifsList[n]
   sync()
  }
  if(!j&&Number.isInteger(id)&&blessingFor(id)){
   select.selectedIndex=blessingFor(id)
   select.onchange()
  }
  input.onchange=()=>{
   const file=input.files[0];if(!file)return
   if(file.size>12000000||!['image/jpeg','image/png','image/webp'].includes(file.type)){input.value='';alert('Choose a JPG, PNG or WebP under 12 MB.');return}
   clear()
   const url=URL.createObjectURL(file)
   img.onload=img.onerror=e=>{URL.revokeObjectURL(url);if(e.type==='error')remove.click()}
   img.src=url;face.append(img);remove.hidden=false
   notes[j]=j?'Couple photo requested':'Custom motif requested';sync()
  }
 }
}
