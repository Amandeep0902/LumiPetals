// Rows follow the artwork order in each 2×2 illustration sheet.
const collection = [
  ['Marigold Courtyard','Family wedding','Home','Neha','Ravi','Indore','Gandhi Hall','b24613','ffb326','Our families are getting together. Come for the wedding and stay for a homemade lunch.','Flower garlands','Wedding','Family lunch',10],
  ['Phulkari in Bloom','North India · Punjabi','Regional','Simran','Karan','Amritsar','Gobindgarh Fort','921048','fc8495','Join us under a canopy of colour for an evening of dhol, dancing and dinner.','Family welcome','Wedding','Dhol & dancing',17],
  ['Jasmine & Silk','South India · Tamil','Regional','Nila','Arun','Chennai','Mylapore','07533c','ffca50','With jasmine in our hair and our families beside us, we invite you to a morning wedding.','Welcome coffee','Wedding','Banana leaf lunch',9],
  ['Mirrorwork','West India · Gujarati','Regional','Riya','Dhruv','Ahmedabad','Riverfront Flower Park','193773','25caba','Meet us by the river. Bring your brightest colours and your favourite garba steps.','Family welcome','Wedding','Garba & dinner',17],
  ['Red & Ivory','East India · Bengali','Regional','Mou','Anik','Kolkata','Eco Park','981d24','f9b581','Join our families for a wedding in red and white, followed by sweets and stories.','Welcome tea','Wedding','Family feast',18],
  ['Orchid Hills','Northeast India · Assamese','Regional','Junali','Ritom','Guwahati','Dighalipukhuri','81342a','e4ab48','From our two homes to one, we would love you to share this day with us.','Tea & greetings','Wedding','Lunch together',11],
  ['Seaside Vows','Western style · Civil','Home','Maya','Neil','Goa','Colva Beach','115567','71ceca','Come barefoot if you like. We’ll say our vows by the water and dance into the evening.','Seaside welcome','Exchange of vows','Sunset supper',16],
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
  ['Cherry Blossom Hill','Northeast India · Shillong','Regional','Iba','Don','Shillong','Ward’s Lake','712343','f496bc','We’re gathering in the hills with the people we love. Come celebrate with us among the blossoms.','Tea in the garden','Wedding vows','Dinner & music',16]
].map(([title,style,group,a,b,city,venue,ink,accent,invite,welcome,ceremony,meal,hour],i)=>{
  const code='LP-'+String(5+i).padStart(2,'0');
  const pos=(i%2?100:0)+'% '+(i%4>1?100:0)+'%';
  const theme='--ink:#'+ink+';--accent:#'+accent+';--art:url(/scrolls/set'+Math.floor(i/4)+'.jpg);--pos:'+pos;
  const order='https://wa.me/918722890691?text='+encodeURIComponent('Hi LumiPetals! I’d like to order '+code+' – '+title+'. My wedding date is ___. Please share the price and delivery time.');
  return {code,title,style,group,a,b,city,venue,theme,invite,welcome,ceremony,meal,hour,order,variant:i%5};
});
