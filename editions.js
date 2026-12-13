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
 return '<span class="print edition series'+g+' layout'+((n+g)%5)+'" style="--ratio:'+ (g<2?2/3:1)+';--shade:'+ink+';font-family:'+family+';font-style:'+(n%4===0?'italic':'normal')+'">'+photo+(g===0?card+'<img class="portrait portrait0" src="ganesha.jpg" alt="Lord Ganesha">':g===3?'':caption)+'</span>'
}
function photos(host,face){
 const box=document.createElement('details')
 box.innerHTML='<summary>Personalize with photos</summary><small>Private preview only. Share photos separately after ordering.</small>'
 host.append(box)
 for(const [j,title] of ['Deity photo','Couple photo'].entries()){
 const label=document.createElement('label'),img=document.createElement('img')
 label.innerHTML=title+'<input type="file" accept="image/jpeg,image/png,image/webp"><button type="button" hidden>Remove</button>'
 box.append(label)
 const input=label.querySelector('input'),remove=label.querySelector('button')
 if(j===0){
  face.querySelector('.portrait0')?.remove()
  img.src='ganesha.jpg';face.append(img);remove.hidden=false
  const restore=document.createElement('button')
  restore.type='button';restore.textContent='Use Ganesha'
  restore.onclick=()=>{input.value='';img.src='ganesha.jpg';face.append(img);remove.hidden=false}
  label.append(restore)
 }
 img.className='portrait portrait'+j;img.alt=title
 remove.onclick=()=>{img.remove();remove.hidden=true;input.value='';URL.revokeObjectURL(img.src)}
 input.onchange=()=>{const file=input.files[0];if(!file)return
 if(file.size>12000000||!['image/jpeg','image/png','image/webp'].includes(file.type)){alert('Choose a JPG, PNG or WebP under 12 MB.');return}
 URL.revokeObjectURL(img.src);img.src=URL.createObjectURL(file);img.onload=()=>URL.revokeObjectURL(img.src);img.onerror=()=>remove.click();face.append(img);remove.hidden=false}
 }
}
