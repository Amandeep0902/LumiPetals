// The live invitation and GIF share these shapes. Callers isolate canvas state.
export function drawAccent(ctx, effect, phase) {
  switch (effect) {
    case 'bubbles': {
      const r = 9 + 3*Math.sin(phase);
      ctx.strokeStyle = '#efffff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0,0,r,0,Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha *= .23;
      ctx.fill();
      ctx.globalAlpha *= 4;
      ctx.beginPath();
      ctx.arc(0,0,r*.7,3.6,4.6);
      ctx.stroke();
      break;
    }
    case 'snow':
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 1.5;
      ctx.rotate(phase/6);
      ctx.beginPath();
      for(let i=0;i<6;i++) {
        ctx.rotate(Math.PI/3);
        ctx.moveTo(0,0);
        ctx.lineTo(0,9);
        ctx.moveTo(-3,7);
        ctx.lineTo(0,5);
        ctx.lineTo(3,7);
      }
      ctx.stroke();
      break;
    case 'butterflies':
      ctx.scale(.65+.35*Math.cos(phase),1);
      ctx.strokeStyle = '#94408e';
      ctx.lineWidth = .8;
      ctx.beginPath();
      for (const side of [-1,1]) {
        ctx.moveTo(0,0);
        ctx.bezierCurveTo(13*side,-18,17*side,-4,7*side,1);
        ctx.bezierCurveTo(13*side,10,2*side,11,0,0);
      }
      ctx.fill();
      ctx.stroke();
      break;
    default:
      return false;
  }
  return true;
}
