import {drawAccent} from './accents.js';
import { GIFEncoder, quantize, applyPalette } from './vendor/gifenc.esm.js';

const W = 540, H = 864, frames = 48, tau = Math.PI*2;
const fonts = 'LumiHindi,LumiKannada,';
const sans = fonts + 'system-ui,sans-serif';
const serif = fonts + 'Georgia,serif';

function surface() {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  return canvas.getContext('2d',{willReadFrequently:true});
}

// Use measured graphemes to wrap addresses without splitting joined letters.
function typeset(ctx, text, y, maxSize, width, family, rows=1, style='', budget=maxSize) {
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, {granularity:'grapheme'}) : null;
  const units = segmenter ? [...segmenter.segment(text)].map(s=>s.segment) : Array.from(text);
  let lines, size;
  for (size=maxSize; size>=10; size--) {
    ctx.font = style + ' ' + size + 'px ' + family;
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

function still(card, image) {
  const c = surface();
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
  return c.canvas;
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

function decorate(c, card, t) {
  c.save();
  c.beginPath();
  c.roundRect(19,19,W-38,480,20);
  c.clip();
  if (card.effect==='stars') {
    for (let i=0;i<3;i++) {
      const u = (t+i/3)%1;
      const x = 610-u*800, y = 45+u*250+i*58;
      const tail = c.createLinearGradient(x,y,x+104,y-33);
      tail.addColorStop(0,'#fffbd6');
      tail.addColorStop(1,'#fffbd600');
      c.lineWidth=3;
      c.strokeStyle=tail;
      c.beginPath(); c.moveTo(x,y); c.lineTo(x+104,y-33); c.stroke();
      c.fillStyle='#fffde6';
      star(c,x,y,11);
    }
  }
  if (card.effect==='disco') {
    c.save();
    c.translate(270,248);
    c.rotate(t*tau/12);
    for (let i=0;i<12;i++) {
      c.rotate(tau/12);
      const light=c.createLinearGradient(80,0,320,0);
      light.addColorStop(0,'#fff3ff00');
      light.addColorStop(.6,'#ffccfa55');
      light.addColorStop(1,'#ffeaff00');
      c.fillStyle=light;
      c.beginPath(); c.moveTo(76,0); c.lineTo(330,-27); c.lineTo(330,25); c.fill();
    }
    c.restore();
  }
  for (let i=0;i<30;i++) {
    const phase = i*.618034;
    const u = (t+phase)%1;
    const x = 28+(i*179.4)%480, y=30+(i*101.1)%452;
    const depth = .5+((i*13)%17)/25;
    c.save();
    if (['snow','butterflies','bubbles'].includes(card.effect)) {
      c.translate(x+30*Math.sin(tau*u*2+i),card.effect==='snow' ? 540*u-28 : 530-560*u);
      c.scale(depth,depth);
      c.rotate(.4*Math.cos(tau*u+i));
      c.fillStyle = card.colors[i%card.colors.length];
      drawAccent(c,card.effect,tau*u*6+i);
    } else if (card.effect==='hearts') {
      c.translate(x+25*Math.sin(tau*u+i),530-560*u);
      c.rotate(.35*Math.cos(tau*u));
      c.fillStyle=card.colors[i%card.colors.length];
      c.font=20*depth+'px Georgia';
      c.fillText('♥',0,0);
    } else if (card.effect==='petals' || card.effect==='confetti') {
      c.translate(x+24*Math.sin(tau*u*2+i),540*u-28);
      c.rotate(i+u*tau);
      c.scale(depth,depth*Math.cos(tau*u*3));
      c.globalAlpha = .92;
      c.fillStyle = card.colors[i%card.colors.length];
      if (card.effect==='petals') {
        c.beginPath();
        c.moveTo(-9,1); c.bezierCurveTo(-2,-15,15,-8,10,3);
        c.bezierCurveTo(2,12,-5,5,-9,1); c.fill();
      } else c.fillRect(-5,-8,10,16);
    } else {
      const pulse = Math.pow(Math.sin(tau*u),6);
      c.fillStyle = '#fffdeb';
      c.shadowColor = card.colors[i%card.colors.length];
      c.shadowBlur = 12;
      if (card.effect==='sparkle') {
        c.beginPath();
        c.arc(x+12*Math.sin(tau*u),y+14*Math.cos(tau*u),1+5*pulse*depth,0,tau);
        c.fill();
      } else star(c,x,y,(2+18*pulse)*depth);
    }
    c.restore();
  }
  c.restore();
}

export async function createGIF(card, progress) {
  const image = new Image();
  image.src = '/celebrations/'+card.key+'.webp';
  await Promise.all([image.decode(),document.fonts.load('22px LumiHindi','नमस्ते'),
    document.fonts.load('22px LumiKannada','ಕನ್ನಡ')]);
  const base = still(card,image);
  const c = surface();
  const gif = GIFEncoder();
  let palette, previous;
  for (let i=0;i<frames;i++) {
    c.drawImage(base,0,0);
    decorate(c,card,i/frames);
    const rgba=c.getImageData(0,0,W,H).data;
    if (!palette) palette=quantize(rgba,255);
    const indexed=applyPalette(rgba,palette);
    // Keep the previous frame underneath. Only encode changed pixels after frame one.
    const delta = indexed.slice();
    if (previous) {
      for (let j=0;j<delta.length;j++) if (indexed[j]===previous[j]) delta[j]=255;
    }
    gif.writeFrame(delta,W,H,{palette:i ? undefined : [...palette,[0,0,0]], delay:80,
      transparent:i>0,transparentIndex:255,dispose:1,repeat:0});
    previous=indexed;
    if (i%3===0) {
      progress(Math.round((i+1)/frames*100));
      await new Promise(resolve=>setTimeout(resolve,0));
    }
  }
  gif.finish();
  return new Blob([gif.bytes()],{type:'image/gif'});
}
