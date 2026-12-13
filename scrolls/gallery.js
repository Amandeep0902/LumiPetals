(()=>{
  const grid=document.querySelector('#scroll-grid');
  const filters=document.querySelectorAll('#collections button');
  const search=document.querySelector('#find');
  const list=collection.map(d=>{
    const card=document.createElement('article');
    const demo='/scrolls/?design='+d.code;
    card.id=d.code.toLowerCase();
    card.style.cssText=d.theme;
    card.innerHTML=`
      <a class="mini" href="${demo}" target="_blank" rel="noopener noreferrer" aria-label="Open ${d.title} live demo">
       <div class="mini-paper shape${d.variant}"><div></div><i>${d.a} &amp; ${d.b}</i></div>
      </a>
      <div class="caption"><small>${d.code} · ${d.style}</small>
      <h3>${d.title}</h3>
      <div class="actions"><a class="demo" href="${demo}" target="_blank" rel="noopener noreferrer">Try live demo ↗</a>
      <a class="order" target="_blank" rel="noopener noreferrer" href="${d.order}">Order this design</a></div></div>`;
    grid.append(card);
    return {card,group:d.group,words:[d.style,d.title,d.city,d.code,d.group].join(' ').toLowerCase()};
  });
  const originals=[...document.querySelectorAll('#portfolio > article')];
  originals.forEach((card,i)=>list.push({card,group:'Original',words:'original lp-0'+(4-i)+' '+card.querySelector('h2').textContent.toLowerCase()}));
  function simplify(text){
    return text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/indian/g,'india').replace(/[^a-z0-9]/g,'');
  }
  function filter(group){
    filters.forEach(b=>b.setAttribute('aria-pressed',b.value===group));
    const query=search.value.trim().toLowerCase();
    let count=0;
    list.forEach(({card,group:g,words})=>{
      card.hidden=Boolean(group && g!==group)||!(words.includes(query) || (simplify(query) && simplify(words).includes(simplify(query))));
      if(!card.hidden) count++;
    });
    document.querySelector('#matches').textContent=count?count+' design'+(count===1?'':'s'):'No matches. Try another name or choose All designs.';
    grid.hidden=!collection.some((d,i)=>!list[i].card.hidden);
  }
  filters.forEach(b=>b.onclick=()=>{search.value='';filter(b.value)});
  search.oninput=()=>filter('');
  filter('');
})();
