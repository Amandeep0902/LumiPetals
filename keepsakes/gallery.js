(()=>{
  const $=q=>document.querySelector(q), shelf=$('#shelf'), input=$('#lookup'), sort=$('#sort');
  const menu=$('#menu-toggle');
  function showMenu(open){
    $('header').classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
  }
  menu.onclick=()=>showMenu(menu.getAttribute('aria-expanded')!=='true');
  document.addEventListener('click',e=>{if(!menu.contains(e.target))showMenu(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){showMenu(false);menu.focus()}
  });
  const groups={Original:'Originals',Regional:'Regional',Faith:'Faith & interfaith',Home:'Family & civil'};
  const palettes={
    'Rose & ruby':['#a13c54',1,3,4,6,9,13,22,24,28,31],
    'Green & jade':['#24634d',2,7,14,23,27,30],
    'Blue & teal':['#326389',8,11,15,17,20,29],
    'Gold & earth':['#be7c30',5,10,12,18,19,26],
    'Violet & plum':['#704180',16,21,25]
  };
  const formats={1:'Book',2:'Palace doors',3:'Golden dice',4:'Book',29:'Jewel box',30:'Lamp',31:'Train ticket'};
  const extra={5:'simple home intimate',8:'west India',11:'beach western',14:'islam islamic nikkah',19:'zoroastrianism',20:'judaism',21:'bahai',30:'south india kerala',31:'north india shimla'};
  const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'').replace(/indian/g,'india').replace(/lp[ -]*0*(\d+)/g,'lp$1').replace(/[^a-z0-9]+/g,' ').trim();
  let storage='lp-shortlist';
  let saved=new Set(),limit=12;

  function button(text,fn){
    const b=document.createElement('button');
    b.type='button';b.textContent=text;b.onclick=fn;return b;
  }
  function make(el,code,title,group,description){
    const num=Number(code.slice(3)), palette=Object.keys(palettes).find(k=>palettes[k].includes(num));
    const format=formats[num]||'Scroll';
    const heart=button('♡',()=>{
      if(saved.has(code))saved.delete(code);else saved.add(code);
      try{localStorage.setItem(storage,JSON.stringify([...saved]))}catch{}
      render();
    });
    heart.className='save-design';
    heart.setAttribute('aria-label','Save '+title+' '+code);
    el.prepend(heart);
    return {el,code,title,group,palette,format,heart,words:clean([code,title,groups[group],description,extra[num],palette,format,'wedding invitation 3D'].join(' '))};
  }
  const rows=Array.from(document.querySelectorAll('#portfolio > article'),el=>{
    const code=el.querySelector('.code').textContent, title=el.querySelector('h2').textContent;
    const info=el.querySelector('.info'),details=document.createElement('details');
    details.innerHTML='<summary>Design details</summary>';
    const copy=Array.from(info.querySelectorAll('p,strong,small'));
    const description=copy.slice(0,2).map(p=>p.textContent).join(' ');
    details.append(...copy);info.append(details);
    el.querySelector('.code').textContent+=' · '+formats[Number(code.slice(3))];
    return make(el,code,title,'Original',description);
  });
  for(const d of designs){
    const el=document.createElement('div');
    el.className='edition';el.style.cssText=d.theme;
    el.innerHTML=`
      <a class="sample" href="${d.link}" target="_blank" rel="noopener noreferrer" aria-label="Open ${d.title} live demo">
        <div class="mini ${d.frame}"><div></div><em>${d.a} &amp; ${d.b}</em></div>
      </a>
      <div class="copy">
        <span>${d.code} · ${d.style}</span>
        <h3>${d.title}</h3>
        <div class="buy"><a href="${d.link}" target="_blank" rel="noopener noreferrer">Try live demo ↗</a>
        <a href="${d.order}" target="_blank" rel="noopener noreferrer">Order this design</a></div>
        <details><summary>Design details</summary><p>${d.city} · Five-page scroll with ceremony details, venue and RSVP.</p><small>Message for a quote on WhatsApp.</small></details>
      </div>`;
    rows.push(make(el,d.code,d.title,d.group,[d.city,d.style,d.ceremony,d.motif,d.venue].join(' ')));
  }
  const query=new URLSearchParams(location.search);
  const requested=new Set((query.get('picks')||'').split('-'));
  const shared=rows.filter(r=>requested.has(r.code.slice(3)));
  const family=query.has('picks');
  const poll=family&&shared.length&&familyPolls.valid(query.get('poll'))?query.get('poll'):null;
  const params=family?new URLSearchParams():query;
  if(family){
    storage='lp-vote-'+shared.map(r=>r.code).join('-');
    limit=rows.length;
    $('header .brand').href='/';
    const reviews = $('footer a[href="#love-notes"]');
    if (reviews) reviews.href='/#love-notes';
    $('#site-nav').hidden=true;
    $('#menu-toggle').hidden=true;
    $('#portfolio').classList.add('family-view');
    $('#family-intro').hidden=false;
    if(!shared.length){
      $('#family-intro h2').textContent='This shortlist is unavailable';
      $('#family-intro p').textContent='Ask for a new link or browse all the invitations below.';
    }
  }
  if(!poll)try{saved=new Set(JSON.parse(localStorage.getItem(storage)||'[]'))}catch{}
  const choices={group:new Set(),palette:new Set(),format:new Set()};
  // Older shared links may contain several collections. Keep the first valid one.
  const initialGroup=params.getAll('group').find(key=>Object.hasOwn(groups,key));
  if(initialGroup)choices.group.add(initialGroup);
  const controls=[];
  function addChoice(parent,field,key,label){
    const set=choices[field];
    if(field!=='group'&&params.getAll(field).includes(key))set.add(key);
    const b=button(label,()=>{
      if(field==='group'){
        const selected=set.has(key);
        set.clear();
        if(key&&!selected)set.add(key);
      }else if(set.has(key))set.delete(key);
      else set.add(key);
      refresh();
    });
    if(field==='palette')b.style.setProperty('--swatch',palettes[key][0]);
    parent.append(b);controls.push({field,key,label,b,set});
  }
  addChoice($('#categories'),'group','','All collections');
  for(const [key,label] of Object.entries(groups))addChoice($('#categories'),'group',key,label);
  for(const [field,name,keys] of [['palette','Colour palette',Object.keys(palettes)],['format','Opening style',[...new Set(rows.map(r=>r.format))]]]){
    const set=document.createElement('fieldset');
    set.innerHTML='<legend>'+name+'</legend>';
    for(const key of keys)addChoice(set,field,key,key);
    $('#facets').append(set);
  }
  input.value=params.get('q')||'';
  if([...sort.options].some(o=>o.value===params.get('sort')))sort.value=params.get('sort');
  let onlySaved=false;
  const filter=$('#filters'),panel=$('#facets'),more=$('#more'),reset=$('#reset');
  filter.onclick=()=>{panel.hidden=!panel.hidden;filter.setAttribute('aria-expanded',String(!panel.hidden));render()};
  $('#saved').onclick=()=>{onlySaved=!onlySaved;refresh()};
  input.oninput=sort.onchange=refresh;
  reset.onclick=$('#empty button').onclick=()=>{
    Object.values(choices).forEach(set=>set.clear());
    input.value='';sort.value='featured';onlySaved=false;refresh();input.focus();
  };
  more.onclick=()=>{
    const first=limit;limit+=12;render();
    shelf.querySelectorAll(':scope > :not([hidden])')[first]?.querySelector('a').focus({preventScroll:true});
  };
  function refresh(){limit=12;render()}
  let lastSort;
  function render(){
    const words=clean(input.value).split(' ');
    const matches=(r,except)=> (!family||shared.includes(r))&&(!onlySaved||saved.has(r.code))&&words.every(w=>/^lp\d+$/.test(w)?clean(r.code)===w:r.words.includes(w))&&
      Object.entries(choices).every(([field,set])=>field===except||!set.size||set.has(r[field]));
    const list=rows.filter(r=>matches(r));
    const url=new URL(location.href);
    for(const k of ['group','format','palette','sort','q'])url.searchParams.delete(k);
    if(input.value.trim())url.searchParams.set('q',input.value.trim());
    if(sort.value!=='featured')url.searchParams.set('sort',sort.value);
    const applied=$('#applied');applied.replaceChildren();
    for(const {field,key,label,b,set} of controls){
      const on=key?set.has(key):!set.size;
      b.setAttribute('aria-pressed',String(on));
      const count=rows.filter(r=>(!key||r[field]===key)&&matches(r,field)).length;
      b.textContent=label+' ('+count+')';
      if(on&&key){
        url.searchParams.append(field,key);
        if(panel.hidden&&field!=='group')applied.append(button(label+' ×',()=>{b.click();filter.focus()}));
      }
    }
    if(url.href!==location.href)history.replaceState(null,'',url);
    const n=choices.palette.size+choices.format.size;
    filter.lastChild.textContent=n?'Filters ('+n+')':'Filters';
    const favourites=(family?shared:rows).filter(r=>saved.has(r.code));
    const count=favourites.length;
    $('#saved').textContent='♡ Saved ('+count+')';
    $('#shortlist').hidden=!count;
    $('#view-poll').hidden=family||!count;
    const link=$('#share-saved'),friends=$('#share-family');
    if(count){
      $('#shortlist-count').textContent='♥ '+count+' saved';
      const items=favourites.map(r=>r.code+' – '+r.title).join('\n');
      const shortlist=new URL('/',location.origin);
      shortlist.searchParams.set('picks',favourites.map(r=>r.code.slice(3)).join('-'));
      shortlist.hash='collection';
      if(!family){
        shortlist.href=familyPolls.link(shortlist.searchParams.get('picks'));
        $('#view-poll').href=shortlist.href;
      }
      const invite=family?'My favourite wedding invitations 💛\n'+items:'Help me choose a wedding invitation 💛 Open the link and tap the hearts to vote!';
      friends.href='https://wa.me/?text='+encodeURIComponent(invite+'\n\n'+shortlist.href);
      friends.textContent=family?'Send my picks on WhatsApp ↗':'Share with family ↗';
      if(family)$('#shortlist-count').textContent='♥ '+count+' picked';
      const message=[
        count===1?'Hi LumiPetals! I’d like to order this invitation:':'Hi LumiPetals! I’ve shortlisted these invitations and would like to choose one:',
        items,
        'My wedding date is ___. Could you please share pricing, customisation options and delivery time?'
      ].join('\n\n');
      link.href='https://wa.me/918722890691?text='+encodeURIComponent(message);
      link.textContent='Order via WhatsApp ↗';
    }else{
      link.removeAttribute('href');friends.removeAttribute('href');
      $('#shortlist-count').textContent='';
    }
    $('#saved').setAttribute('aria-pressed',String(onlySaved));
    reset.hidden=!(onlySaved||n||choices.group.size||input.value||sort.value!=='featured');
    if(lastSort!==sort.value){
      const sorted=rows.slice();
      if(sort.value==='name')sorted.sort((a,b)=>a.title.localeCompare(b.title));
      if(['new','code'].includes(sort.value))sorted.sort((a,b)=>(sort.value==='new'?-1:1)*a.code.localeCompare(b.code));
      shelf.append(...sorted.map(r=>r.el));lastSort=sort.value;
    }
    let shown=0;
    for(const el of shelf.children){
      const r=rows.find(item=>item.el===el);
      el.hidden=!list.includes(r)||shown>=limit;
      if(!el.hidden)shown++;
      r.heart.setAttribute('aria-pressed',String(saved.has(r.code)));
      r.heart.textContent=saved.has(r.code)?'♥':'♡';
    }
    $('#matches').textContent=list.length+' design'+(list.length===1?'':'s')+' · ₹199–₹1,999';
    $('#empty').hidden=family||!!list.length;
    $('#empty p').textContent=onlySaved?'Save designs with the heart button or clear your filters.':'Try another search or clear your filters.';
    more.hidden=shown===list.length;more.textContent='Show more designs ('+shown+' of '+list.length+')';
  }
  $('#library').hidden=false;render();
  if(poll)familyPolls.mount(poll,shared,codes=>{saved=new Set(codes);render()});
})();
