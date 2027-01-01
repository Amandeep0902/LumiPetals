import {drawAccent} from './accents.js?v=2';
import {languages} from './languages.js?v=2';
import {designs, collection} from './catalog.js?v=2';

(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const params = new URLSearchParams(location.search);
  const requested = params.get('design');
  const language = $('#language');
  language.value = Object.hasOwn(languages,params.get('lang')) ? params.get('lang') : 'en';
  let copy = languages[language.value];
  let key = Object.hasOwn(designs, requested) ? requested : 'carousel';
  const shower = designs[key].code.startsWith('BS-');
  const occasion = shower ? 'Baby shower' : 'Birthday';
  const form = $('#editor');
  const {person,years,day,hour,venue,message:note,palette,lettering} = form.elements;
  const stage = $('#stage');
  const inside = $('.inside');
  const toggle = $('#toggle');
  const cover = $('#cover');
  const door = $('.left').cloneNode(true);
  door.classList.replace('left','right');
  $('.book').append(door);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const payload = new URLSearchParams(location.hash.slice(1));
  const guest = payload.has('guest');
  // Pasting a guest link into the matching editor tab changes only its fragment.
  window.addEventListener('hashchange', () => {
    if (guest || new URLSearchParams(location.hash.slice(1)).has('guest')) location.reload();
  });
  const setText = (selector, value) => document.querySelectorAll(selector).forEach(el => el.textContent = value);
  const urlFor = design => new URL('?design=' + design + '&lang=' + language.value, location.href);
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);

  // The form is local to this tab. Only an explicit share creates a guest URL.
  const example = new Date();
  example.setDate(example.getDate() + 35 + (6 - example.getDay()));
  const sampleDay = [example.getFullYear(),example.getMonth()+1,example.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
  const defaultAge = id => String(designs[id].age || 5);
  const sample = {
    person: copy.sample[Number(shower)], years:defaultAge(key), day:sampleDay,
    hour: shower ? '11:30' : '17:00', venue: copy.sample[2]
  };
  years.disabled = $('#age').hidden = shower;
  const edited = new Set();
  const draftKey='lp-celebration-v2-'+(shower?'BS':'BD');
  const inputs=[person,years,day,hour,venue,note,palette,lettering];
  const undo=[],redo=[];
  let draft;
  if (!guest) {
    try { draft=JSON.parse(sessionStorage.getItem(draftKey)); } catch {}
  }
  for (const field of [person, years, day, hour, venue]) {
    let value = guest && payload.get(field.name);
    field.value = value ? value.trim().slice(0,field.maxLength > 0 ? field.maxLength : 10) : '';
    if (!field.value || !field.validity.valid) field.value = sample[field.name];
  }
  function applyChoice(select,value){
    if([...select.options].some(option=>option.value===value))select.value=value;
  }
  if (guest) {
    note.value=(payload.get('message')||'').trim().slice(0,note.maxLength);
    applyChoice(palette,payload.get('palette'));
    applyChoice(lettering,payload.get('lettering'));
  } else if (draft?.values) {
    for(const input of inputs) {
      if(!Object.hasOwn(draft.values,input.name))continue;
      if(input.tagName==='SELECT')applyChoice(input,draft.values[input.name]);
      else input.value=draft.values[input.name];
      edited.add(input);
    }
  }
  $('#occasion').textContent = occasion;
  if (shower) {
    $('#label').textContent = 'Celebrating';
    $('#birthdays').removeAttribute('aria-current');
    $('#showers').setAttribute('aria-current','page');
  }
  // Activating the current occasion must not clear a personalised draft.
  $('.occasions [aria-current]').onclick = e => e.preventDefault();
  document.body.classList.toggle('guest',guest);
  document.title = guest ? 'You’re invited • LumiPetals' : occasion + ' invitations | LumiPetals Studio';
  const eventTime = () => new Date(day.value + 'T' + hour.value + ':00+05:30');
  const format = options => eventTime().toLocaleString(copy.tag.endsWith('Latn') ? 'en-IN' : copy.tag,{...options,timeZone:'Asia/Kolkata'});
  const dateText = () => format({weekday:'short',day:'numeric',month:'short',year:'numeric'}) + ' · ' +
    format({hour:'numeric',minute:'2-digit',hour12:true}) + ' IST';
  function update() {
    stage.dataset.palette=palette.value;
    stage.dataset.lettering=lettering.value;
    const name = person.value.trim();
    const place = venue.value.trim();
    person.setCustomValidity(name ? '' : 'Enter a name.');
    venue.setCustomValidity(place ? '' : 'Enter a venue.');
    const validDate = day.validity.valid && hour.validity.valid;
    const age = years.validity.valid ? years.valueAsNumber : '';
    const subtitle = shower ? copy.baby : age ? copy.age(age) : copy.birthday;
    setText('.name', name || 'Your name');
    setText('.subtitle', subtitle);
    setText('.salutation', shower ? copy.parents : copy.welcome);
    note.placeholder=copy[key][1];
    $('.line').textContent = note.value.trim() || copy[key][1];
    // Fit the actual lettering on both leaves, including wide and non-Latin names.
    const title = $('.print .name');
    const width = $('.space').clientWidth;
    for (const size of [13.6,11,9,7.5,6.5,5.6,4.8]) {
      stage.style.setProperty('--name-size', size + 'cqw');
      if (title.offsetHeight <= width * .158) break;
    }
    stage.classList.toggle('compact',place.length > 34 || title.offsetHeight > width * .16 || note.value.length>32);
    $('time').textContent = validDate ? dateText() : 'Date to come';
    $('.venue').textContent = place || 'Venue to come';
    stage.classList.remove('dense');
    if ($('.portrait').offsetTop < width*.065 || inside.scrollHeight>inside.clientHeight)stage.classList.add('dense');
    $('#calendar').disabled = !validDate;
    const design = designs[key];
    const message = [
      'Hi LumiPetals! I’d like to order the ' + design.title + ' 3D ' + occasion.toLowerCase() + ' invitation (' + design.code + ').',
      'Language: ' + copy.label,
      'Style: ' + palette.selectedOptions[0].text + ' · ' + lettering.selectedOptions[0].text,
      $('.line').textContent,
      'For ' + name + (!shower && age ? ', turning ' + age : ''),
      validDate ? dateText() : '', place,
      'Could you share the price and delivery time?'
    ].join('\n');
    $('#order').href = 'https://wa.me/918722890691?text=' + encodeURIComponent(message);
  }
  function localise() {
    copy = languages[language.value];
    stage.dataset.script = language.value;
    $('.space').lang = toggle.lang = copy.tag;
    cover.setAttribute('aria-label',copy.open);
    toggle.textContent = cover.hidden ? copy.close : copy.open;
    $('#calendar').textContent = '+ ' + copy.calendar;
    $('#wish').textContent = copy[key][0] + '  ✦';
    $('#showers').href = urlFor('moon');
    $('#birthdays').href = urlFor('carousel');
    if (guest) {
      document.documentElement.lang = copy.tag;
      document.title = (shower ? copy.shower : copy.birthday) + ' • LumiPetals';
    }
    update();
    document.fonts.ready.then(update);
  }
  function snapshot(){
    return {key,lang:language.value,values:Object.fromEntries(inputs.map(i=>[i.name,i.value])),edited:[...edited].map(i=>i.name)};
  }
  let current=snapshot(),lastInput,lastTime;
  function remember(){
    current=snapshot();
    $('#undo').disabled=!undo.length;
    $('#redo').disabled=!redo.length;
    if(guest)return;
    let status='Draft saved in this tab. Download a GIF or share a 3D link.';
    try{
      const values=Object.fromEntries([...edited].map(i=>[i.name,i.value]));
      sessionStorage.setItem(draftKey,JSON.stringify({values}));
    }catch{status='Storage unavailable. Download a GIF or copy your link before closing.'}
    if(!$('#gif').disabled)$('#export-status').textContent=status;
  }
  function checkpoint(target){
    if(!target || target!==lastInput || Date.now()-lastTime>600){
      undo.push(current);
      if(undo.length>40)undo.shift();
    }
    lastInput=target;lastTime=Date.now();redo.length=0;
  }
  function restore(from,to){
    if(!from.length)return;
    lastInput=null;
    to.push(current);
    const old=from.pop();
    language.value=old.lang;
    edited.clear();
    for(const input of inputs){
      input.value=old.values[input.name];
      if(old.edited.includes(input.name))edited.add(input);
    }
    const wasOpen=cover.hidden;
    select(old.key);
    openCard(wasOpen);
    history.replaceState(null,'',urlFor(key));
    remember();
  }
  $('#undo').onclick=()=>restore(undo,redo);
  $('#redo').onclick=()=>restore(redo,undo);
  $('#restore').onclick=()=>{
    checkpoint();
    edited.clear();
    person.value=copy.sample[Number(shower)];venue.value=copy.sample[2];
    years.value=defaultAge(key);
    day.value=sample.day;hour.value=sample.hour;
    note.value='';palette.value='original';lettering.value='classic';
    openCard(false);update();remember();
    $('#export-status').textContent='Design reset. Choose Undo to bring your changes back.';
  };
  language.onchange = () => {
    if(!guest)checkpoint();
    const next = languages[language.value];
    if (!guest && !edited.has(person)) person.value = next.sample[Number(shower)];
    if (!guest && !edited.has(venue)) venue.value = next.sample[2];
    const url = urlFor(key);
    if (guest) {url.hash = location.hash;url.searchParams.set('view','guest')}
    history.replaceState(null,'',url);
    localise();
    if(!guest)remember();
  };
  function openCard(open) {
    resetTilt();
    stage.classList.toggle('opened',open);
    inside.inert = !open;
    inside.setAttribute('aria-hidden', String(!open));
    cover.hidden = open;
    toggle.textContent = open ? copy.close : copy.open;
    toggle.setAttribute('aria-expanded',String(open));
    $('#announcement').textContent = open ? copy.invite + ' ' + $('time').textContent + ', ' + $('.venue').textContent : '';
    if (!open) stopEffects();
  }
  const options = collection(shower ? 'BS' : 'BD');
  const strip = $('#designs');
  const picker = $('#design-picker');
  function showSelection() {
    if (guest) return;
    const index = options.indexOf(key);
    picker.value = key;
    $('#position').textContent = (index+1) + ' / ' + options.length;
    const active = strip.children[index];
    const offset = active.getBoundingClientRect().left - strip.getBoundingClientRect().left;
    if (offset < -1 || offset + active.offsetWidth > strip.clientWidth+1)
      strip.scrollLeft += offset - (strip.clientWidth - active.offsetWidth)/2;
  }
  function select(design) {
    key = design;
    document.body.dataset.design = key;
    document.body.dataset.tone = designs[key].tone || '';
    showSelection();
    const art = '/celebrations/' + design + '.webp';
    document.querySelectorAll('.art,.portrait').forEach(img => img.src = art);
    document.querySelectorAll('#designs button').forEach(button =>
      button.setAttribute('aria-pressed',String(button.value === key)));
    openCard(false);
    localise();
  }
  function choose(id) {
    if (key === id) return;
    checkpoint();
    if (!shower && !edited.has(years)) years.value = defaultAge(id);
    const wasOpen = cover.hidden;
    select(id);
    if (wasOpen) openCard(true);
    history.replaceState(null,'',urlFor(id));
    remember();
  }
  if (!guest) {
    picker.onchange = () => choose(picker.value);
    const step = n => choose(options[(options.indexOf(key)+n+options.length)%options.length]);
    $('#previous-design').onclick = () => step(-1);
    $('#next-design').onclick = () => step(1);
    new ResizeObserver(showSelection).observe(strip);
  }
  for (const id of guest ? [] : options) {
    picker.add(new Option(designs[id].code+' · '+designs[id].title,id));
    const button = document.createElement('button');
    button.value = id;
    const image = new Image();
    image.loading = 'lazy';
    image.src = '/celebrations/' + id + '.webp';
    image.alt = '';
    button.title = designs[id].caption;
    const label = document.createElement('span');
    label.textContent = designs[id].title;
    button.append(image,label);
    button.onclick = () => choose(id);
    strip.append(button);
  }
  form.oninput = e => {
    checkpoint(e.target);
    edited.add(e.target);
    if ([note,venue,day,hour].includes(e.target) && !cover.hidden)openCard(true);
    update();remember();
  };
  $('#preview-edits').onclick=()=>{
    openCard(true);
    $('#expand').click();
    $('#expand').focus({preventScroll:true});
  };
  function resetTilt() {
    stage.classList.remove('tracking');
    stage.style.removeProperty('--rx');
    stage.style.removeProperty('--ry');
  }
  stage.onpointermove = e => {
    if (e.pointerType !== 'mouse' || reduced.matches || cover.hidden) return;
    const bounds = stage.getBoundingClientRect();
    stage.classList.add('tracking');
    stage.style.setProperty('--rx', (9 - 12 * (e.clientY-bounds.top)/bounds.height) + 'deg');
    stage.style.setProperty('--ry', (-14 + 23 * (e.clientX-bounds.left)/bounds.width) + 'deg');
  };
  stage.onpointerleave = resetTilt;
  cover.onclick = () => {
    openCard(true);
    $('#wish').focus({preventScroll:true});
  };
  toggle.onclick = () => openCard(!stage.classList.contains('opened'));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || $('dialog').open) return;
    if (stage.classList.contains('opened')) {
      openCard(false);
      toggle.focus({preventScroll:true});
    } else if (document.body.classList.contains('expanded')) $('#expand').click();
  });
  let editorTop=0;
  $('#expand').onclick = () => {
    if(!document.body.classList.contains('expanded'))editorTop=window.scrollY;
    const expanded = document.body.classList.toggle('expanded');
    $('#expand').title = expanded ? 'Return to editor' : 'View as guest';
    $('#expand').setAttribute('aria-label',$('#expand').title);
    window.scrollTo(0,expanded?0:editorTop);
  };
  $('#order').onclick = e => { if (!form.reportValidity()) e.preventDefault(); };
  $('#gif').onclick = async e => {
    if (!form.reportValidity()) return;
    const button = e.currentTarget;
    const status = $('#export-status');
    const style = getComputedStyle(stage);
    // Freeze one consistent version even if the editor changes during encoding.
    const card = {
      key, lang:language.value, colors:designs[key].colors, effect:designs[key].effect, lettering:lettering.value,
      greeting:$('.salutation').textContent, name:person.value.trim(),
      subtitle:$('.subtitle').textContent, line:$('.line').textContent,
      date:dateText(), venue:venue.value.trim(),
      paper:style.getPropertyValue('--card').trim(), ink:style.getPropertyValue('--ink').trim(),
      gold:style.getPropertyValue('--gold').trim()
    };
    const exported=current;
    button.disabled = true;
    status.textContent = 'Preparing animation…';
    try {
      const {createGIF} = await import('./gif.js');
      const blob = await createGIF(card, n => { status.textContent = 'Creating your GIF… ' + n + '%'; });
      if(exported!==current){
        status.textContent='Your details changed during export. Download again for the latest version.';
        return;
      }
      const download = document.createElement('a');
      download.href = URL.createObjectURL(blob);
      download.download = 'LumiPetals-' + card.key + '-' + card.lang + '.gif';
      download.textContent = 'Save GIF again';
      status.replaceChildren('Your GIF is ready. ',download);
      download.click();
      setTimeout(() => {
        URL.revokeObjectURL(download.href);
        if (download.isConnected) status.textContent = 'Download a GIF or share a 3D invitation link.';
      },120000);
    } catch (error) {
      console.error(error);
      status.textContent = 'Could not create the GIF. Reload and try again, or share the link.';
    } finally {
      button.disabled = false;
    }
  };
  form.onsubmit = e => {
    e.preventDefault();
    const url = urlFor(key);
    const details = new URLSearchParams(new FormData(form));
    details.set('guest','1');
    url.searchParams.set('view','guest');
    url.hash = details;
    $('#visit').href = $('#url').value = url.href;
    $('#send-link').hidden = local;
    if (!local) $('#send-link').href = 'https://wa.me/?text=' + encodeURIComponent(copy.invite + '\n' + url.href);
    $('#status').textContent = local ? 'This preview link works on this computer only. Download the GIF to send it now.' : '';
    $('dialog').showModal();
  };
  $('#close').onclick = () => $('dialog').close();
  $('#copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('#url').value);
      $('#status').textContent = local ? 'Local preview copied. It opens only on this computer.' : 'Guest link copied.';
    } catch {
      $('#url').select();
      $('#status').textContent = 'Copy the selected link to share it.';
    }
  };

  // Calendar entries use UTC so guests see the right instant outside India.
  $('#calendar').onclick = () => {
    const stamp = date => date.toISOString().replace(/[-:]/g,'').split('.')[0] + 'Z';
    const escape = s => s.replace(/[\\,;]/g,'\\$&').replace(/\r?\n/g,'\\n');
    const start = stamp(eventTime());
    const uid = crypto.getRandomValues(new Uint32Array(4)).join('-');
    const data = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LumiPetals//Invitations//EN','BEGIN:VEVENT',
      'UID:' + uid + '@lumipetals.com','DTSTAMP:' + stamp(new Date()),'DTSTART:' + start,
      'SUMMARY:' + (shower ? copy.shower : copy.birthday) + ' • ' + escape(person.value.trim()), 'LOCATION:' + escape(venue.value.trim()),
      'END:VEVENT','END:VCALENDAR',''].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'}));
    a.download = 'lumipetals-' + key + '.ics';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };

  // Project spinning pieces with depth, gravity and drag over the open gatefold.
  const canvas = $('canvas');
  const ctx = canvas.getContext('2d');
  let frame;
  function stopEffects() {
    cancelAnimationFrame(frame);
    ctx.clearRect(0,0,canvas.width,canvas.height);
  }
  $('#wish').onclick = () => {
    stopEffects();
    const design = designs[key];
    $('#announcement').textContent = copy.done + ' ✦';
    if (reduced.matches) {
      $('#wish').textContent = copy.done + '  ✦';
      setTimeout(() => { if (design === designs[key]) $('#wish').textContent = copy[key][0] + '  ✦'; },2000);
      return;
    }
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio,2);
    canvas.width = w*dpr;
    canvas.height = h*dpr;
    ctx.scale(dpr,dpr);
    const pieces = Array.from({length:100},(_,i) => ({
      a:Math.random()*Math.PI*2, r:Math.random(), spin:Math.random()*12,
      z:Math.random(), color:design.colors[i%design.colors.length]
    }));
    const begin = performance.now();
    function draw(now) {
      const t = (now-begin)/1000;
      ctx.clearRect(0,0,w,h);
      for (const p of pieces) {
        const u = t - p.z*.35;
        if (u<0) continue;
        const depth = 1/(1.5 - p.z*.7);
        let x = w/2 + Math.sin(p.a)*w*(1-Math.exp(-2*u))*.6*depth;
        let y = h*(.7 - (.6+p.r)*u + .58*u*u);
        if (design.effect==='petals' || design.effect==='snow') {
          x = p.r*w + 44*Math.sin(p.a+u*3);
          y = h*(u*(.38+p.z*.3)-.08);
        } else if (['bubbles','butterflies'].includes(design.effect)) {
          x = p.r*w + 24*Math.sin(p.a+u*5);
          y = h*(1.05-u*(.4+p.z*.35));
        } else if (['stars','hearts','sparkle'].includes(design.effect)) {
          y = h*(.82-u*(.36+p.r*.5));
        } else if (design.effect==='disco') {
          x = w/2 + w*p.r*.68*Math.sin(p.a+u*2);
          y = h/2 + h*p.r*.68*Math.cos(p.a+u*2);
        }
        ctx.save();
        ctx.translate(x,y);
        ctx.scale(depth,depth);
        ctx.rotate(design.effect==='butterflies' ? .3*Math.sin(5*u+p.a) : p.a + u*p.spin);
        ctx.globalAlpha = Math.max(0,Math.min(1,(3-t)*2));
        ctx.fillStyle = p.color;
        if (drawAccent(ctx,design.effect,12*u+p.a)) {
          ctx.restore();
          continue;
        }
        if (design.effect==='confetti') ctx.fillRect(-4,-7,8*Math.cos(u*p.spin),14);
        else if (design.effect==='petals') {
          ctx.beginPath();
          ctx.ellipse(0,0,3+3*Math.cos(u*6),11,0,0,Math.PI*2);
          ctx.fill();
        } else {
          ctx.shadowColor=p.color;
          ctx.shadowBlur=10;
          ctx.font=(20+10*Math.sin(u*8+p.a))+'px Georgia';
          ctx.fillText(({disco:'✧',hearts:'♥',sparkle:'•'})[design.effect] || '✦',0,0);
        }
        ctx.restore();
      }
      if (t<3) frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  };
  select(key);
  new ResizeObserver(update).observe($('.space'));
})();
