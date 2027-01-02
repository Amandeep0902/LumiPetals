const {createCanvas,GlobalFonts,loadImage}=require('@napi-rs/canvas');
const {join}=require('node:path');
const {designs}=require('../celebrations/catalog.js');
const {languages}=require('../celebrations/languages.js');
const W=540,H=864;

const fonts = [
  [require.resolve('@fontsource/noto-sans/files/noto-sans-latin-400-normal.woff'),'LumiSans'],
  [require.resolve('@fontsource/noto-sans/files/noto-sans-latin-600-normal.woff'),'LumiSans'],
  [require.resolve('@fontsource/noto-serif/files/noto-serif-latin-400-normal.woff'),'LumiSerif'],
  [require.resolve('@fontsource/noto-serif/files/noto-serif-latin-400-italic.woff'),'LumiSerif'],
  [require.resolve('@fontsource/noto-sans-kannada/files/noto-sans-kannada-kannada-400-normal.woff'),'LumiKannada'],
  [require.resolve('@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-400-normal.woff'),'LumiHindi']
];
for(const [path,name] of fonts) {
  if(!GlobalFonts.registerFromPath(path,name)) throw Error('Unable to load '+name);
}
const sans = 'LumiSans,LumiHindi,LumiKannada';
const serif = 'LumiSerif,LumiHindi,LumiKannada';

// Use measured graphemes to wrap addresses without splitting joined letters.
function typeset(ctx, text, y, maxSize, width, family, rows=1, style='', budget=maxSize) {
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, {granularity:'grapheme'}) : null;
  const units = segmenter ? [...segmenter.segment(text)].map(s=>s.segment) : Array.from(text);
  let lines, size;
  for (size=maxSize; size>=10; size--) {
    ctx.font = (style || 'normal') + ' ' + size + 'px ' + family;
    lines = [''];
    for (const letter of units) {
      const line = lines.at(-1);
      if (ctx.measureText(line+letter).width <= width) lines[lines.length-1] += letter;
      else {
        const i = line.lastIndexOf(' ');
        const split = i > line.length*.55 ? i : line.length;
        lines[lines.length-1] = line.slice(0,split);
        lines.push((line.slice(split)+letter).trimStart());
      }
    }
    if (lines.length <= rows && size*lines.length <= budget) break;
  }
  lines.forEach((line,i)=>ctx.fillText(line,W/2,y+(i-(lines.length-1)/2)*size*1.32,width));
}

function star(c,x,y,r) {
  c.beginPath();
  c.moveTo(x,y-r);
  c.quadraticCurveTo(x,y,x+r*.72,y);
  c.quadraticCurveTo(x,y,x,y+r);
  c.quadraticCurveTo(x,y,x-r*.72,y);
  c.quadraticCurveTo(x,y,x,y-r);
  c.fill();
}

async function render(input,preview) {
  const {key,day,hour,lang}=input;
  const copy=languages[lang];
  const shower=designs[key].code.startsWith('BS-');
  const date=new Date(day+'T'+hour+':00+05:30');
  const format=opts=>date.toLocaleString(copy.tag.endsWith('Latn')?'en-IN':copy.tag,{...opts,timeZone:'Asia/Kolkata'});
  const card={...input, greeting:shower?copy.parents:copy.welcome,name:input.person,
    subtitle:shower?copy.baby:copy.age(Number(input.years)),line:input.message||copy[key][1],
    date:format({weekday:'short',day:'numeric',month:'short',year:'numeric'})+' · '+
      format({hour:'numeric',minute:'2-digit',hour12:true})+' IST'};
  const image=await loadImage(join(process.cwd(),'celebrations',key+'.webp'));
  const scale=preview?1:3;
  const canvas=createCanvas(W*scale,H*scale);
  const c=canvas.getContext('2d');
  c.scale(scale,scale);
  c.fillStyle = card.paper;
  c.fillRect(0,0,W,H);
  c.drawImage(image,0,0,image.width,1,0,0,W,19);
  c.drawImage(image,0,19,W,W);
  const veil = c.createLinearGradient(0,454,0,526);
  veil.addColorStop(0,card.paper+'00');
  veil.addColorStop(1,card.paper);
  c.fillStyle = veil;
  c.fillRect(0,454,W,106);
  c.strokeStyle = card.gold;
  for (const inset of [12,18]) {
    c.lineWidth = inset===12 ? 2 : 1;
    c.beginPath();
    c.roundRect(inset,inset,W-inset*2,H-inset*2,24);
    c.stroke();
  }
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = card.ink;
  const native = ['kn','hi'].includes(card.lang);
  typeset(c,card.greeting.toUpperCase(),536,native ? 23 : 18,452,sans,1,'600');
  const modern=card.lettering==='modern';
  typeset(c,card.name,593,60,463,modern?sans:serif,2,modern?'600':card.lettering==='romantic'?'italic':'');
  typeset(c,card.subtitle,644,29,464,serif,1,native ? '' : 'italic');
  c.fillStyle = card.gold;
  c.fillRect(147,672,102,1.5);
  c.fillRect(291,672,102,1.5);
  star(c,270,673,11);
  c.fillStyle = card.ink;
  typeset(c,card.date,704,22,464,sans,1,'600');
  typeset(c,card.venue,754,22,460,sans,3,'',45);
  typeset(c,card.line,810,22,462,serif,2,native ? '' : 'italic',36);

  if(preview) {
    c.translate(W/2,330);
    c.rotate(-.28);
    c.fillStyle='#30121ca6';
    c.beginPath();
    c.roundRect(-117,-21,234,42,21);
    c.fill();
    c.fillStyle='#fff9e8';
    c.font='600 17px LumiSans';
    c.fillText('LumiPetals  ·  PREVIEW',0,-1);
  }
  return canvas.encode('jpeg',preview?84:95);
}
module.exports={render};
