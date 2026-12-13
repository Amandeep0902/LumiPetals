// Run node keepsakes/generate.cjs to rebuild the public demos from designs.js.
const fs=require('node:fs');
const path=require('node:path');
const designs=require('./designs');
const utc=d=>d.toISOString().replace(/[-:]/g,'').replace('.000','');
const escapeIcs=s=>s.replace(/[,;]/g,'\\$&');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;');
for(const d of designs){
  const dir=path.join(__dirname,'..',d.code.toLowerCase());
  fs.mkdirSync(dir,{recursive:true});
  const names=d.a+' & '+d.b;
  const venue=d.venue+', '+d.city+', India';
  const text=names+' – '+d.ceremony;
  const from=utc(d.start),to=utc(d.at(2));
  const params=new URLSearchParams({action:'TEMPLATE',text,location:venue,dates:from+'/'+to,ctz:'Asia/Kolkata'});
  const maps='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(venue);
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LumiPetals Studio//Wedding//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',
    'UID:'+d.code+'-sample@lumipetals.com','DTSTAMP:20261213T120000Z','DTSTART:'+from,'DTEND:'+to,
    'SUMMARY:'+escapeIcs(text),'LOCATION:'+escapeIcs(venue),'END:VEVENT','END:VCALENDAR',''];
  fs.writeFileSync(path.join(dir,'wedding.ics'),lines.join('\r\n'));
  const shortDate=d.format(d.start,{day:'numeric',month:'short',year:'numeric'});
  const weekday=d.format(d.start,{weekday:'long'});
  const month=d.format(d.start,{month:'long',year:'numeric'});
  const year=d.start.getUTCFullYear(),m=d.start.getUTCMonth(),day=d.start.getUTCDate();
  let days='';
  if(d.calendar==='grid'){
    const skip=new Date(Date.UTC(year,m,1)).getUTCDay();
    const count=new Date(Date.UTC(year,m+1,0)).getUTCDate();
    days='<div class="grid">'+[...'SMTWTFS'].map(x=>'<b>'+x+'</b>').join('')+'<span></span>'.repeat(skip)+Array.from({length:count},(_,i)=>i+1===day?'<strong>'+day+'</strong>':'<span>'+(i+1)+'</span>').join('')+'</div>';
  }else{
    days='<div class="'+d.calendar+'"><b>'+weekday+'</b><strong>'+day+'</strong>'+month+'</div>';
  }
  const img='<div class="pic '+d.frame+'" role="img" aria-label="'+esc(d.style)+' portrait of '+esc(names)+'"></div>';
  const h1='<h1>'+d.a+' <i>&amp;</i> '+d.b+'</h1>';
  const title='<small>'+esc(d.style)+'</small>';
  const body='<p>'+esc(d.invite)+'</p>';
  const intro={
    arch:title+h1+img+body,
    banner:img+title+h1+body,
    print:title+img+h1+body,
    wreath:h1+img+title+body,
    medal:img+h1+body+title
  };
  const events=[[d.welcome,-1],[d.ceremony,0],[d.meal,2]].map(([event,offset])=>'<li><time>'+d.time(offset)+'</time>'+esc(event)+'</li>').join('');
  const svg='<svg class="jewel" aria-hidden="true" viewBox="-50 -50 100 100"><use href="#ornament"/></svg>';
  const html=`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(names)} · ${esc(d.title)} | LumiPetals ${d.code}</title>
<meta name="description" content="${esc(d.style)} · ${esc(names)} · ${d.date}, ${d.city}. A sample invitation by LumiPetals.">
<link rel="icon" href="/lp.svg">
<link rel="stylesheet" href="/keepsakes/reader.css">
<script src="/keepsakes/reader.js" defer></script></head>
<body style="${d.theme}" data-motif="${d.motif}" data-layout="${d.layout}" data-turn="${d.turn}">
<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
<linearGradient id="metal" x2=".8" y2=".9"><stop stop-color="#a65c16"/><stop offset=".4" stop-color="#fff1ab"/><stop offset=".7" stop-color="#e7a84a"/><stop offset="1" stop-color="#ffedab"/></linearGradient>
<g id="ornament"></g>
</defs></svg>
<div class="tapestry" aria-hidden="true"></div>
<main>
<header><a href="/#library" aria-label="Back to gallery">‹ Gallery</a><span>${d.code} · Sample</span><a href="${d.order}" target="_blank" rel="noopener noreferrer">Order ↗</a></header>
<div class="stage">
<div class="scroll">
<div class="rod"></div>
<div class="paper">
<button class="cover" aria-label="Unroll the invitation for ${esc(names)}">
${img}<span class="couple">${esc(names)}</span>
<span class="ribbon"><span class="seal">${svg}</span></span>
</button>
<div class="pages" inert>
<section class="welcome">${intro[d.layout]}</section>
<section class="date" hidden>
<small>Save the date</small>
<h2>${d.calendar==='grid'?month:'Our wedding'}</h2>
${days}
<p>${d.calendar==='grid'?weekday+', '+d.date+'<br>':''}${d.time(0)} IST · ${d.city}</p>
<div id="countdown" data-start="${d.start.toISOString()}"></div>
<button class="pill" id="save">Add to calendar</button>
</section>
<section class="events" hidden>
<small>${shortDate} · IST</small><h2>Celebrations</h2>
<ol>${events}</ol>
</section>
<section class="venue" hidden>
<small>Meet us in</small><h2>${d.city}</h2>
<div class="postcard"></div>
<p>${esc(d.venue)}<br>${d.city}, India</p>
<a class="pill" target="_blank" rel="noopener noreferrer" href="${esc(maps)}">View on map ↗</a>
</section>
<section class="rsvp" hidden>
<small>${esc(names)} · ${shortDate}</small>
<h2>Will you join us?</h2>
<div class="medallion">${svg}</div>
<div class="replies"><button class="pill" aria-pressed="false">With joy</button><button class="pill" aria-pressed="false">Can’t attend</button></div>
<p role="status">Sample RSVP · Your reply stays on this page.</p>
<a href="${d.order}" target="_blank" rel="noopener noreferrer">Order this design ↗</a>
<button id="replay">↻ Replay invitation</button>
</section>
</div>
<div class="corners" aria-hidden="true">${svg.repeat(4)}</div>
</div>
<div class="rod bottom"></div>
</div>
</div>
<div class="controls">
<button id="open">Pull or tap to open ↓</button>
<nav aria-label="Invitation pages" hidden><button id="previous" aria-label="Previous page">‹</button>
<div aria-live="polite" id="progress"></div><button id="next" aria-label="Next page">›</button></nav>
</div>
<footer>${esc(d.title)} · LumiPetals</footer>
</main>
<dialog aria-labelledby="calTitle">
<form method="dialog"><button aria-label="Close calendar">×</button></form>
<small>Sample wedding</small><h2 id="calTitle">${esc(names)}</h2>
<p>${d.date} · ${d.time(0)} IST<br>${esc(venue)}</p>
<a class="pill" href="https://calendar.google.com/calendar/render?${esc(params.toString())}" rel="noopener noreferrer" target="_blank">Google Calendar ↗</a>
<a href="${d.link}wedding.ics" download="${d.code}-wedding.ics">Apple Calendar / Outlook (.ics)</a>
</dialog>
</body></html>`;
  fs.writeFileSync(path.join(dir,'index.html'),html+'\n');
}
