const editions=[
'Jasmine Court','Ruby Pavilion','Moonlit Lotus','Citrine Sky','Indigo Tide','Rose Window','Mint Palace','Ember Garden','Pearl Canopy','Saffron Halo','Velvet Orchid','Rainforest','Coral Reef','Lilac Dawn','Azure Crest','Honeycomb','Garnet Vines','Winter Pine','Copper Cloud','Peony Silk','Dusk Meadow','Celestial Blue','Golden Hour','Mulberry Lace','Olive Terrace']
const inks='163f39 720e27 162240 764010 15296c 782f4b 115945 8d321b 59402d 9a4710 45214a 0b3826 943b40 523b79 174d72 6e4917 571127 143538 703822 85284b 384023 151939 8a4b18 532139 464927'.split(' ')
const topics='Diwali|Christmas|New Year 2027|Haldi|Mehendi|Sangeet|Engagement|Reception|Housewarming|Birthday|Anniversary|Baby Shower|Music Night|Art Market|Sunday Brunch|Jewellery|Skincare|Grand Opening|Fashion Week|Coffee Club|Yoga Retreat|Midnight Sale|Photography|Floral Studio|Wedding Fair'.split('|')
const couples='Aarav Mira|Kiran Riya|Isha Dev|Neha Arjun|Asha Kabir|Zara Ali|Nina Sam|Arya Veer|Leela Jai|Aditi Om|Rhea Ravi|Anu Neil|Aman Sara|Tara Adi|Dia Kunal|Noor Aryan|Ira Yash|Eva Ryan|Sia Rohan|Aanya Raj|Meera Krish|Anya Dhruv|Kiara Sid|Nisha Amar|Radha Mohan'.split('|')
function edition(i){
 const n=(i-160)%25,g=Math.floor((i-160)/25),h=g<2?900:600
 const ink='#'+inks[n],gold='#d5a15e',light='#fff0cf',dark=(n+g)%2===0,fg=dark?light:ink,bg=dark?ink:'#fff7ed'
 const [a,b]=couples[n].split(' '),id='lp'+i
 const radial=(count,r,length,width,shape)=>Array.from({length:count},(_,j)=>'<g transform="rotate('+360*j/count+') translate(0 -'+r+')">'+(shape===0?'<ellipse rx="'+width+'" ry="'+length+'"/>':shape===1?'<path d="M0 '+length+' Q'+width*2+' 0 0 -'+length+' Q-'+width*2+' 0 0 '+length+'"/>':'<path d="M0 -'+length+' L'+width+' 0 0 '+length+' -'+width+' 0Z"/>')+'</g>').join('')
 const ornament=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+') rotate('+n*11+')" stroke="url(#'+id+')" fill="none" stroke-width="2">'+radial(8+n%9,86,70,18+n%5*6,(n+g)%3)+radial(12+n%6,39,38,11,(n+1)%3)+'<circle r="80"/><circle r="162"/><circle r="168"/></g>'
 const style=(n+g*2)%5
 const deco=[ornament(300,0,1.45)+ornament(300,h,.94),ornament(0,0,1.6)+ornament(600,h,1.6),ornament(300,h/2,1.6)+'<circle cx="300" cy="'+h/2+'" r="218" fill="'+bg+'" stroke="'+gold+'"/>',ornament(0,h/2,1.3)+ornament(600,h/2,1.3)+'<rect x="88" y="82" width="424" height="'+(h-164)+'" rx="212" fill="'+bg+'" stroke="'+gold+'"/>',ornament(60,60,.97)+ornament(540,60,.97)+ornament(60,h-60,.97)+ornament(540,h-60,.97)][style]
 const text=(y,t,size,space=0)=>'<text x="300" y="'+(h/2+y)+'" font-size="'+size+'" letter-spacing="'+space+'" text-anchor="middle" fill="'+fg+'" font-family="'+(space?'Arial':'Georgia')+'" font-style="'+(!space&&n%3===0?'italic':'normal')+'">'+t+'</text>'
 const lines=[text(-150,'THE WEDDING OF',16,4)+text(-49,a,78)+text(13,'&amp;',45)+text(92,b,78)+text(153,'18 • 12 • 2027',20,4),
 text(-115,'YOU ARE INVITED',16,4)+text(-6,topics[n],Math.min(66,670/topics[n].length))+text(66,'THE GRAND PAVILION',15,3)+text(117,'BENGALURU',16,6),
 text(-86,'LUMI  /  '+String(n+1).padStart(2,'0'),15,5)+text(15,topics[n],Math.min(62,650/topics[n].length))+text(88,'EXPLORE THE EDIT',14,4),
 text(22,a[0]+'·'+b[0],112)+text(94,(a+' &amp; '+b).toUpperCase(),14,3)]
 return '<span class="print edition" style="--ratio:'+600/h+'"><svg viewBox="0 0 600 '+h+'" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="'+id+'"><stop stop-color="#ae7236"/><stop offset=".48" stop-color="#ffe4a5"/><stop offset="1" stop-color="#b97a37"/></linearGradient></defs><rect width="600" height="'+h+'" fill="'+bg+'"/>'+deco+'<rect x="19" y="19" width="562" height="'+(h-38)+'" fill="none" stroke="url(#'+id+')" stroke-width="3"/>'+lines[g]+'</svg></span>'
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
 img.className='portrait portrait'+j;img.alt=title
 remove.onclick=()=>{img.remove();remove.hidden=true;input.value='';URL.revokeObjectURL(img.src)}
 input.onchange=()=>{const file=input.files[0];if(!file)return
 if(file.size>12000000||!['image/jpeg','image/png','image/webp'].includes(file.type)){alert('Choose a JPG, PNG or WebP under 12 MB.');return}
 URL.revokeObjectURL(img.src);img.src=URL.createObjectURL(file);img.onload=()=>URL.revokeObjectURL(img.src);img.onerror=()=>remove.click();face.append(img);remove.hidden=false}
 }
}
