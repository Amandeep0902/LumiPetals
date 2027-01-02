const {randomBytes, createCipheriv, createDecipheriv, createHash} = require('node:crypto');
const {designs} = require('../celebrations/catalog.js');
const {languages} = require('../celebrations/languages.js');
const {fail} = require('./celebration.cjs');

function invitation(data) {
  const field = (key, max, required=true) => {
    const value = data?.[key];
    if (typeof value !== 'string' || value.length>max || (required && !value.trim()) || /[\x00-\x1f]/.test(value))
      fail('Check the '+key+' field.');
    return value.trim();
  };
  const key=field('key',24),lang=field('lang',16);
  if(!Object.hasOwn(designs,key)||!Object.hasOwn(languages,lang))fail('Choose a valid design and language.');
  const shower=designs[key].code.startsWith('BS-');
  const years=shower?'':field('years',3);
  if(!shower && (!/^[1-9]\d{0,2}$/.test(years)||Number(years)>125))fail('Check the birthday age.');
  const day=field('day',10),hour=field('hour',5);
  if(!/^\d{4}-\d\d-\d\d$/.test(day)||day<'1900-01-01'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(hour)||
    !Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day)fail('Check the date and time.');
  const palette=field('palette',10),lettering=field('lettering',10);
  if(!['original','champagne','rose','emerald','night'].includes(palette)||
     !['classic','romantic','modern'].includes(lettering))fail('Check the card style.');
  const colors=['paper','ink','gold'].map(k=>field(k,7));
  if(!colors.every(c=>/^#[\da-f]{6}$/i.test(c)))fail('Check the colours.');
  return {product:'poster-and-website-v1',key,lang,person:field('person',36),years,day,hour,
    venue:field('venue',85),message:field('message',65,false),palette,lettering,
    paper:colors[0],ink:colors[1],gold:colors[2]};
}

// A guest URL contains only an authenticated, encrypted snapshot. It isn't a payment receipt.
function sealedLinks(secret, purpose) {
  const enabled = typeof secret==='string' && secret.trim().length>=32;
  const key = enabled && createHash('sha256').update(secret.trim()).digest();
  function publish(card) {
    if(!key)fail('Website publishing is unavailable.',503);
    const nonce=randomBytes(12);
    const cipher=createCipheriv('aes-256-gcm',key,nonce);
    if(purpose)cipher.setAAD(Buffer.from(purpose));
    const bytes=Buffer.concat([nonce,cipher.update(JSON.stringify(card)),cipher.final(),cipher.getAuthTag()]);
    return 'v1.'+bytes.toString('base64url');
  }
  function open(token) {
    if(!key)fail('Website publishing is unavailable.',503);
    if(typeof token!=='string'||!/^v1\.[\w-]{48,3000}$/.test(token))fail('Invalid invitation link.',404);
    try {
      const bytes=Buffer.from(token.slice(3),'base64url');
      const decipher=createDecipheriv('aes-256-gcm',key,bytes.subarray(0,12));
      if(purpose)decipher.setAAD(Buffer.from(purpose));
      decipher.setAuthTag(bytes.subarray(-16));
      const data=Buffer.concat([decipher.update(bytes.subarray(12,-16)),decipher.final()]);
      const value=JSON.parse(data.toString());
      return purpose ? value : invitation(value);
    } catch {fail('Invalid invitation link.',404);}
  }
  return {enabled,publish,open};
}
const guestLinks=secret=>sealedLinks(secret,'');
module.exports={invitation,guestLinks,sealedLinks};
