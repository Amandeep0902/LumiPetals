// Rows follow the artwork order in each 2×2 illustration sheet.
const portraits = [
  ['Marigold Courtyard','Intimate family wedding','Home','Neha','Ravi','Indore','Our courtyard · Rajwada','b24613','ffb326','Our families are getting together. Come for the wedding and stay for a homemade lunch.','Flower garlands','Wedding','Family lunch',10],
  ['Phulkari in Bloom','North India · Punjabi','Regional','Simran','Karan','Amritsar','Gobindgarh Fort','921048','fc8495','Join us under a canopy of colour for an evening of dhol, dancing and dinner.','Family welcome','Wedding','Dhol & dancing',17],
  ['Jasmine & Silk','South India · Tamil','Regional','Nila','Arun','Chennai','Mylapore','07533c','ffca50','With jasmine in our hair and our families beside us, we invite you to a morning wedding.','Welcome coffee','Wedding','Banana leaf lunch',9],
  ['Mirrorwork','Western India · Gujarati','Regional','Riya','Dhruv','Ahmedabad','Riverfront Flower Park','193773','25caba','Meet us by the river. Bring your brightest colours and your favourite garba steps.','Family welcome','Wedding','Garba & dinner',17],
  ['Red & Ivory','East India · Bengali','Regional','Mou','Anik','Kolkata','Eco Park','981d24','f9b581','Join our families for a wedding in red and white, followed by sweets and stories.','Welcome tea','Wedding','Family feast',18],
  ['Orchid Hills','Northeast India · Assamese','Regional','Junali','Ritom','Guwahati','Dighalipukhuri','81342a','e4ab48','From our two homes to one, we would love you to share this day with us.','Tea & greetings','Wedding','Lunch together',11],
  ['Seaside Vows','Western style · Civil wedding','Home','Maya','Neil','Goa','Colva Beach','115567','71ceca','Come barefoot if you like. We’ll say our vows by the water and dance into the evening.','Seaside welcome','Exchange of vows','Sunset supper',16],
  ['Banyan Stories','Central India · Madhya Pradesh','Regional','Avni','Yash','Bhopal','Upper Lake','74311b','e08237','Our favourite memories begin under a banyan tree. Help us make one more.','Chai & stories','Wedding','Garden dinner',16],
  ['Sacred Garland','Hindu wedding','Faith','Kavya','Rohan','Udaipur','Fateh Sagar Lake','8d1823','eda73e','With the blessings of Lord Ganesha and our families, we invite you to our wedding.','Baraat welcome','Wedding ceremony','Dinner',17],
  ['Jade Arches','Muslim wedding · Nikah','Faith','Amina','Zaid','Hyderabad','Chowmahalla Palace','004d47','6bd6b0','With gratitude to Allah, our families invite you to witness our Nikah and share a meal.','Families gather','Nikah','Wedding dinner',18],
  ['Blush & Indigo','Sikh wedding · Anand Karaj','Faith','Jasleen','Aman','Chandigarh','Sector 34','24335b','f6adb9','With our families, we invite you to join us for our Anand Karaj and share in our joy.','Welcome tea','Anand Karaj','Langar',10],
  ['Stained Glass','Christian wedding','Faith','Anna','Joel','Kochi','Santa Cruz Basilica','47366c','d4a85a','Please join us in church as we exchange vows before God, our families and friends.','Guests arrive','Church wedding','Reception',15],
  ['Golden Lotus','Buddhist wedding','Faith','Tara','Dev','Nagpur','Civil Lines','264f78','edb04a','In a spirit of kindness and gratitude, we invite you to share our wedding day.','Welcome','Wedding blessings','Lunch',10],
  ['Marble Blooms','Jain wedding','Faith','Jiya','Parth','Surat','Vesu','934c34','efb198','With love and respect for every living being, we begin a new chapter with our families.','Family welcome','Wedding','Family lunch',10],
  ['Ivory Garden','Parsi · Zoroastrian wedding','Faith','Dina','Cyrus','Mumbai','Colaba','5a4131','e6bd7f','Our families invite you to a garden wedding, followed by dinner and a toast to new beginnings.','Guests arrive','Wedding ceremony','Dinner',17],
  ['Blue Canopy','Jewish wedding','Faith','Leah','David','Mumbai','Byculla','184d89','90cafa','We would love you to stand with our families as we meet beneath the chuppah.','Family welcome','Under the chuppah','Wedding feast',16],
  ['Wisteria Vows','Bahá’í wedding','Faith','Sara','Navid','New Delhi','Lodhi Garden','624181','c8a3fa','With the love of our families, we invite you to join us as we make our marriage vows.','Garden welcome','Marriage vows','Afternoon tea',14],
  ['Two Families','Interfaith wedding','Faith','Noor','Ayan','Bengaluru','Cubbon Park','873c4b','ff9584','Two families, two traditions and one table. Join us as we celebrate the life we’re building together.','Family readings','Exchange of vows','Shared supper',16],
  ['Backwater Silk','South India · Kerala','Regional','Anu','Vivek','Alappuzha','Vembanad Lake','15574a','eac378','The lamps are lit and the jasmine is ready. Please join us for our wedding by the water.','Welcome','Wedding','Wedding lunch',10],
  ['Cherry Blossom Hill','Northeast India · Meghalaya','Regional','Iba','Don','Shillong','Ward’s Lake','712343','f496bc','We’re gathering in the hills with the people we love. Come celebrate with us among the blossoms.','Tea in the garden','Wedding vows','Dinner & music',16],
  ['Paithani Promise','Western India · Maharashtrian','Regional','Sai','Om','Pune','Shaniwar Peth','5e1756','ffb957','Join us beneath the marigolds for a morning of music, blessings and a family feast.','Family welcome','Mangalashtak','Wedding lunch',10],
  ['Lamps of Mysuru','South India · Kannada','Regional','Siri','Nikhil','Mysuru','Jayalakshmipuram','833517','f8c259','With the lamps lit and jasmine in bloom, we invite you to celebrate our marriage.','Coffee & greetings','Muhurta','Family lunch',10],
  ['Beneath the Sal','East India · Adivasi family','Regional','Rani','Ajay','Ranchi','Morabadi','344e27','ec7253','We grew up in the shade of these trees. Now we gather here with our families to begin a life together.','Drums & greetings','Wedding','Community feast',12],
  ['Lotus Veil','Northeast India · Meitei','Regional','Thoi','Biren','Imphal','Kangla','9b2553','f9b497','Under a canopy of flowers, our families invite you to gather close as we exchange garlands.','Family welcome','Garland exchange','Wedding feast',14]
];

// Each artwork has its own ornament, framing, paper layout, page turn and calendar.
const editions=[
 ['marigold','alcove','wreath','fold','grid'],
 ['phulkari','gem','banner','spin','block'],
 ['jasmine','temple','arch','leaf','strip'],
 ['mirror','scallop','medal','swing','block'],
 ['alpana','round','banner','fold','strip'],
 ['weave','loom','print','leaf','grid'],
 ['shell','porthole','arch','wave','strip'],
 ['banyan','leaf','medal','swing','grid'],
 ['lotus','temple','wreath','spin','block'],
 ['arabesque','ogee','arch','fold','grid'],
 ['blossom','alcove','print','wave','strip'],
 ['glass','lancet','banner','leaf','grid'],
 ['dharma','round','medal','swing','strip'],
 ['marble','scallop','wreath','wave','block'],
 ['cypress','ogee','print','fold','strip'],
 ['canopy','loom','banner','spin','grid'],
 ['wisteria','lancet','arch','wave','block'],
 ['twin','porthole','wreath','leaf','grid'],
 ['palm','leaf','banner','swing','block'],
 ['cherry','alcove','medal','fold','strip'],
 ['peacock','gem','print','wave','block'],
 ['lamp','temple','medal','spin','grid'],
 ['sal','leaf','wreath','fold','strip'],
 ['orchid','scallop','arch','swing','grid']
];
const designs=portraits.map(([title,style,group,a,b,city,venue,ink,accent,invite,welcome,ceremony,meal,hour],i)=>{
  const [motif,frame,layout,turn,calendar]=editions[i];
  const code='LP-'+String(5+i).padStart(2,'0');
  const start=new Date(Date.UTC(2027,8,5+7*i,hour-6,30));
  const at=delta=>new Date(+start+delta*3600000);
  const format=(date,options)=>date.toLocaleString('en-IN',{...options,timeZone:'Asia/Kolkata'});
  const date=format(start,{day:'numeric',month:'long',year:'numeric'});
  const time=delta=>format(at(delta),{hour:'numeric',minute:'2-digit',hour12:true}).toUpperCase();
  const theme='--ink:#'+ink+';--accent:#'+accent+';--art:url(/keepsakes/set'+Math.floor(i/4)+'.jpg);--pos:'+(i%2?100:0)+'% '+(i%4>1?100:0)+'%;--angle:'+(i%2?-4:4)+'deg';
  const order='https://wa.me/918722890691?text='+encodeURIComponent('Hi LumiPetals! I’d like to order '+code+' – '+title+'. My wedding date is ___. Please share the price and delivery time.');
  return {code,i,title,style,group,a,b,city,venue,invite,welcome,ceremony,meal,theme,order,motif,frame,layout,turn,calendar,date,start,at,time,format,link:'/'+code.toLowerCase()+'/'};
});
if(typeof module!=='undefined') module.exports=designs;
