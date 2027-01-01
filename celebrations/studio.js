(() => {
  'use strict';
  const designs = {
    carousel: {code:'BD-01', title:'Sweet Carousel', action:'Make a wish', symbol:'🎉', colors:['#f34762','#ffc56b','#fffaee','#c52651']},
    disco: {code:'BD-02', title:'Disco Darling', action:'Light up the party', symbol:'✧', colors:['#fe48d8','#fff','#8eefff','#e09cff']},
    moon: {code:'BS-01', title:'Moonlit Bear', action:'Wish on a star', symbol:'✦', colors:['#fff3b4','#fff','#faba42']},
    garden: {code:'BS-02', title:'Secret Garden', action:'Shower with petals', symbol:'❀', colors:['#ffafaa','#ffe3ca','#fff','#ff96a0']}
  };
  const $ = selector => document.querySelector(selector);
  const requested = new URLSearchParams(location.search).get('design');
  let key = Object.hasOwn(designs, requested) ? requested : 'carousel';
  const shower = key === 'moon' || key === 'garden';
  const occasion = shower ? 'Baby shower' : 'Birthday';
  const form = $('#editor');
  const {person,years,day,hour,venue} = form.elements;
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
  const setText = (selector, value) => document.querySelectorAll(selector).forEach(el => el.textContent = value);
  const urlFor = design => new URL('?design=' + design, location.href);

  // The form is local to this tab. Only an explicit share creates a guest URL.
  const example = new Date();
  example.setDate(example.getDate() + 35 + (6 - example.getDay()));
  const sampleDay = [example.getFullYear(),example.getMonth()+1,example.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
  const sample = {
    person: shower ? 'Diya & Adil' : 'Mira', years:'5', day:sampleDay,
    hour: shower ? '11:30' : '17:00', venue: 'The Rose Garden, Bengaluru'
  };
  years.disabled = $('#age').hidden = shower;
  for (const field of [person, years, day, hour, venue]) {
    let value = guest && payload.get(field.name);
    field.value = value ? value.trim().slice(0,field.maxLength > 0 ? field.maxLength : 10) : '';
    if (!field.value || !field.validity.valid) field.value = sample[field.name];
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
  const format = options => eventTime().toLocaleString('en-IN',{...options,timeZone:'Asia/Kolkata'});
  const dateText = () => format({weekday:'short',day:'numeric',month:'short',year:'numeric'}) + ' · ' +
    format({hour:'numeric',minute:'2-digit',hour12:true}) + ' IST';
  function update() {
    const name = person.value.trim();
    const place = venue.value.trim();
    person.setCustomValidity(name ? '' : 'Enter a name.');
    venue.setCustomValidity(place ? '' : 'Enter a venue.');
    const validDate = day.validity.valid && hour.validity.valid;
    const age = years.validity.valid ? years.valueAsNumber : '';
    const subtitle = shower ? 'A little one is on the way' : age ? 'turns ' + age : 'Birthday party';
    setText('.name', name || 'Your name');
    setText('.subtitle', subtitle);
    setText('.salutation', shower ? 'A baby shower for' : 'You’re invited');
    // Fit the actual lettering on both leaves, including wide and non-Latin names.
    const title = $('.print .name');
    const width = $('.space').clientWidth;
    for (const size of [13.6,11,9,7.5,6.5,5.6,4.8]) {
      stage.style.setProperty('--name-size', size + 'cqw');
      if (title.offsetHeight <= width * .158) break;
    }
    stage.classList.toggle('compact',place.length > 42 || title.offsetHeight > width * .16);
    $('time').textContent = validDate ? dateText() : 'Date to come';
    $('.venue').textContent = place || 'Venue to come';
    $('#calendar').disabled = !validDate;
    const design = designs[key];
    const message = [
      'Hi LumiPetals! I’d like to order the ' + design.title + ' 3D ' + occasion.toLowerCase() + ' invitation (' + design.code + ').',
      'For ' + name + (!shower && age ? ', turning ' + age : ''),
      validDate ? dateText() : '', place,
      'Could you share the price and delivery time?'
    ].join('\n');
    $('#order').href = 'https://wa.me/918722890691?text=' + encodeURIComponent(message);
  }
  function openCard(open) {
    resetTilt();
    stage.classList.toggle('opened',open);
    inside.inert = !open;
    inside.setAttribute('aria-hidden', String(!open));
    cover.hidden = open;
    toggle.textContent = open ? 'Close invitation' : 'Open invitation';
    toggle.setAttribute('aria-expanded',String(open));
    $('#announcement').textContent = open ? 'Invitation opened. ' + $('time').textContent + ', ' + $('.venue').textContent : '';
    if (!open) stopEffects();
  }
  function select(design) {
    key = design;
    document.body.dataset.design = key;
    const art = '/celebrations/' + design + '.webp';
    document.querySelectorAll('.art,.portrait').forEach(img => img.src = art);
    $('#wish').textContent = designs[key].action + '  ✦';
    document.querySelectorAll('#designs button').forEach(button =>
      button.setAttribute('aria-pressed',String(button.value === key)));
    openCard(false);
    update();
  }
  for (const id of shower ? ['moon','garden'] : ['carousel','disco']) {
    const button = document.createElement('button');
    button.value = id;
    const image = new Image();
    image.src = '/celebrations/' + id + '.webp';
    image.alt = '';
    button.append(image,designs[id].title);
    button.onclick = () => {
      if (key === id) return;
      select(id);
      history.replaceState(null,'',urlFor(id));
    };
    $('#designs').append(button);
  }
  form.oninput = update;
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
  $('#expand').onclick = () => {
    const expanded = document.body.classList.toggle('expanded');
    $('#expand').title = expanded ? 'Return to editor' : 'View as guest';
    $('#expand').setAttribute('aria-label',$('#expand').title);
    window.scrollTo(0,0);
  };
  $('#order').onclick = e => { if (!form.reportValidity()) e.preventDefault(); };
  form.onsubmit = e => {
    e.preventDefault();
    const url = urlFor(key);
    const details = new URLSearchParams(new FormData(form));
    details.set('guest','1');
    url.hash = details;
    $('#visit').href = $('#url').value = url.href;
    $('#status').textContent = '';
    $('dialog').showModal();
  };
  $('#close').onclick = () => $('dialog').close();
  $('#copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('#url').value);
      $('#status').textContent = 'Guest link copied.';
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
      'SUMMARY:' + occasion + ' • ' + escape(person.value.trim()), 'LOCATION:' + escape(venue.value.trim()),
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
    $('#announcement').textContent = 'A wish for ' + person.value + '!';
    if (reduced.matches) {
      $('#wish').textContent = 'Wish made  ✦';
      setTimeout(() => { if (design === designs[key]) $('#wish').textContent = design.action + '  ✦'; },2000);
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
        if (key==='garden') {
          x = p.r*w + 44*Math.sin(p.a+u*3);
          y = h*(u*(.38+p.z*.3)-.08);
        } else if (key==='moon') {
          y = h*(.82-u*(.36+p.r*.5));
        } else if (key==='disco') {
          x = w/2 + w*p.r*.68*Math.sin(p.a+u*2);
          y = h/2 + h*p.r*.68*Math.cos(p.a+u*2);
        }
        ctx.save();
        ctx.translate(x,y);
        ctx.scale(depth,depth);
        ctx.rotate(p.a + u*p.spin);
        ctx.globalAlpha = Math.max(0,Math.min(1,(3-t)*2));
        ctx.fillStyle = p.color;
        if (key==='carousel') ctx.fillRect(-4,-7,8*Math.cos(u*p.spin),14);
        else if (key==='garden') {
          ctx.beginPath();
          ctx.ellipse(0,0,3+3*Math.cos(u*6),11,0,0,Math.PI*2);
          ctx.fill();
        } else {
          ctx.shadowColor=p.color;
          ctx.shadowBlur=10;
          ctx.font=(20+10*Math.sin(u*8+p.a))+'px Georgia';
          ctx.fillText(design.symbol,0,0);
        }
        ctx.restore();
      }
      if (t<3) frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  };
  select(key);
})();
