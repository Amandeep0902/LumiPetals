(()=>{
  const $=s=>document.querySelector(s);
  const categories=document.querySelectorAll('#categories button');
  const rows=designs.map(d=>{
    const el=document.createElement('div');
    el.className='edition';
    el.style.cssText=d.theme;
    el.innerHTML=`
      <a class="sample" href="${d.link}" target="_blank" rel="noopener noreferrer" aria-label="Open ${d.title} live demo">
        <div class="mini ${d.frame}"><div></div><em>${d.a} &amp; ${d.b}</em></div>
      </a>
      <div class="copy">
        <span>${d.code} · ${d.style}</span>
        <h3>${d.title}</h3>
        <div class="buy"><a href="${d.link}" target="_blank" rel="noopener noreferrer">Try live demo ↗</a>
        <a href="${d.order}" target="_blank" rel="noopener noreferrer">Order this design</a></div>
      </div>`;
    $('#shelf').append(el);
    return {el,group:d.group,words:[d.title,d.code,d.city,d.style,d.ceremony,d.group,d.code==="LP-05"?"simple home normal middle class intimate Indian wedding":"",d.code==="LP-08"?"west India":"",d.code==="LP-11"?"beach Western":"",d.code==="LP-14"?"Islam Islamic":"",d.code==="LP-19"?"Zoroastrianism":"",d.code==="LP-20"?"Judaism":""].join(' ')};
  });
  document.querySelectorAll('#portfolio > article').forEach(el=>rows.push({el,group:'Original',words:el.textContent}));
  let active='';
  const simplify=s=>s.toLowerCase().normalize('NFD').replace(/indian/g,'india').replace(/[^a-z0-9]/g,'');
  function filter(){
    const words=$('#lookup').value.trim().split(/\s+/).map(simplify);
    let total=0;
    for(const row of rows){
      row.el.hidden=!!active && row.group!==active || !words.every(w=>simplify(row.words).includes(w));
      if(!row.el.hidden) total++;
    }
    $('#matches').textContent=total?total+' design'+(total===1?'':'s')+' · Message for a quote':'No matches. Try another category or search.';
  }
  for(const b of categories) b.onclick=()=>{
    active=b.value;
    for(const other of categories) other.setAttribute('aria-pressed',other===b);
    $('#lookup').value='';
    filter();
  };
  $('#lookup').oninput=filter;
  $('#library').hidden=false;
  filter();
})();
