const voyagePairs='Kavya Rishi|Leena Arun|Anvi Raj|Aditi Rohan|Tina Arav|Kajal Dev|Jiya Yash|Namita Arjun|Nina Neil|Priti Jai|Anjali Vikram|Aanya Om|Sonia Ravi|Kriti Adi|Tanvi Milan|Reva Karan|Amrita Sid|Nidhi Tej|Kiran Samar|Nitya Ram|Diya Akash|Asha Varun|Sana Ishan|Piya Raghav'.split('|')
const voyageCities='Jaipur Kochi Udaipur Varanasi Auli Agra Pushkar Gokarna Goa Amritsar Mysuru Manali Bhopal Bengaluru Lucknow Ludhiana Panaji Shimla Agra Pune Nashik Munnar Jaipur Jaisalmer'.split(' ')
const newCollections=[
 'Hawa Mahal|Coconut Lagoon|Ivory on Pichola|Ganga at Dawn|Blossom Peaks|Red Fort Promise|Lilac Chhatri|Lighthouse Cove|Goan Palm|Amritsar Sunrise|Peacock Walk|Himalayan Pine|Lotus Chhatri|Palace Avenue|Pistachio Court|Mustard Fields|Bougainvillea Lane|Maple Valley|Taj Reflections|Lantern Mandap|Violet Veranda|Munnar Mist|Jaipur Baraat|Sandstone Dusk',
 'Magnolia Velvet|Lantern Alcove|Amethyst Iris|Solar Serenade|Lily Bells|Onyx Flutes|Golden Surf|Damask Palace|Glass Cathedral|Kundan Arch|Silk Camellia|Ginkgo Gold|Lunar Passage|Floating Padma|Sapphire Plume|Star Lattice|Pearl Sari|Lagoon Coral|Woodland Poppy|Paisley Wine|Midnight Laurel|Temple Chimes|Florentine Gold|Sunrise Canopy',
 'Holi Splash|Festival of Lights|Christmas Eve|New Year 2027|Garba Night|Eid Mubarak|After Hours|Street Feast|Bridal Couture|Cricket Finals|Nritya|Cinema Club|Cupcake Pop-up|Bridal Brunch|Piano Recital|Open Gallery|Sunrise Yoga|Filter Coffee|Little Princess|Class of 2027|Haldi Fiesta|Opening Night|Handloom Fair|Disco Fever',
 'Matcha Mornings|Rose Mist|Sun Club|Fresh Steps|Tropic Gold|City Ride|Sweet Glaze|Sound On|Ruby Rouge|Citrus Carry|Petal Post|Salon Days|Little Greens|Poolside|Lift Club|Soft Living|Macaron Bar|Cycle Sunday|Two Rings|Reading Room|Puppy Love|Cocoa Break|Timeless|World Tour',
 'Butterfly Filigree|Mayur Royale|Swan Duet|Forest Stag|Eagle Flight|Amber Tiger|Solar Eclipse|Pink Padma|Golden Tusker|Palace Crest|Island Palm|Rolling Tide|Helianthus|Alpine Ridge|Secret Key|Regal Crown|True North|Olive Sprig|Heartvine|Scallop Pearl|Gilded Quill|Dragonfly|Tree of Life|Hourglass'
].map(row=>row.split('|'))
newCollections.push(voyageCities.map((city,n)=>city+' · '+newCollections[0][n]+' Film'))
const blessingChoices=new Map()
const blessingFor=i=>blessingChoices.get(i)??(i>=260&&i<308?[10,7,8,9][(i-260)%4]:0)
function seal(i){
 const n=blessingFor(i)-1
 if(n<0)return ''
 const bg=n===9?'center/cover url(ganesha.jpg)':(n%3*50)+'% '+Math.floor(n/3)*50+'% / 300% 300% url(medallions.jpg)'
 return '<span class="seal-preview" role="img" aria-label="'+motifsList[n]+'" style="background:'+bg+'"></span>'
}
function sheetPosition(n,card=false){
 const x=(n%6+.015)/5.03*100
 // The last row of the hand-painted stationery starts slightly above 75%.
 const row=Math.floor(n/6)
 if(card){
 const y=[.006,.256,.506,.736][row],size=[.238,.238,.214,.254][row]
 return x+'% '+y/(1-size)*100+'% / 603% '+100/size+'%'
 }
 return x+'% '+(row+.012)/3.024*100+'% / 603% 402.4%'
}
function voyage(i){
 const n=i-260,[a,b]=voyagePairs[n].split(' ')
 const intro=['Together with our families','Save the date','The wedding of','You are invited'][n%4]
 return '<span class="scene voyage style'+n%6+'" style="--ink:#'+inks[n]+';--bg:url(voyages.jpg) '+sheetPosition(n)+'"><span class="world"><span class="land"></span><span class="accent"></span><span class="type"><span class="tag">'+intro+'</span><span class="pair"><span class="one">'+a+'</span><span class="join">&amp;</span><span class="two">'+b+'</span></span><span class="date">14 Feb 2027</span></span><span class="place">'+voyageCities[n]+'</span></span>'+seal(i)+'</span>'
}
function showcase(i){
 const n=(i-284)%24,k=Math.floor((i-284)/24),title=newCollections[k+1][n]
 const pic='<span class="plate" style="background:url('+['heirloom','festivals','boutique','marks'][k]+'.jpg) '+sheetPosition(n,k===0)+' no-repeat"></span>'
 const names=voyagePairs[n].split(' ')
 const copy=k===0?seal(i)+'<span class="lettering"><small>THE WEDDING OF</small>'+names[0]+'<em>&amp;</em>'+names[1]+'<small>14 • 02 • 2027</small></span>':k===3?'':'<span class="headline">'+title+'<small>'+(k===1?['CELEBRATE WITH US','THE FESTIVE EDIT','YOU ARE INVITED','JOIN US'][n%4]:['NEW ARRIVALS','FEATURED','DISCOVER MORE','THE EDIT'][n%4])+'</small></span>'
 return '<span class="print limited collection'+k+' style'+n%6+'" style="--ratio:'+(k<2?2/3:1)+';--tint:#'+inks[n]+'">'+pic+copy+'</span>'
}
