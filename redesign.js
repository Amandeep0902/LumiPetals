import {designs,collection} from './celebrations/catalog.js';

(() => {
  const cards = [...document.querySelectorAll('.print-card')];
  let centre = 1;
  document.querySelectorAll('.rotator button').forEach((btn,i)=>{
    btn.onclick = () => {
      centre = (centre + (i ? 1 : 2)) % cards.length;
      cards.forEach((card,j)=>card.dataset.position = ['front','right','left'][(j-centre+3)%3]);
      document.querySelector('.rotator span').textContent = cards[centre].dataset.label;
    };
  });

  const portfolio = document.querySelector('#portfolio');
  const family = portfolio.classList.contains('family-view');
  const occasionButtons = [...document.querySelectorAll('[data-shelf]')];
  const section = document.querySelector('#collection');
  const party = document.querySelector('#party');
  const language = document.getElementById('party-language');
  function showShelf(prefix, scroll=false, first='') {
    if (family) return;
    const weddings = prefix==='LP';
    const url = new URL(location.href);
    if (weddings) url.searchParams.delete('occasion');
    else url.searchParams.set('occasion',prefix);
    if (scroll) url.hash='collection';
    history.replaceState(null,'',url);
    occasionButtons.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.shelf===prefix)));
    document.getElementById('library').hidden = !weddings;
    party.hidden = weddings;
    if (!weddings) {
      party.querySelector('h3').textContent = prefix==='BS' ? 'Baby shower invitations' : 'Birthday invitations';
      const ids = collection(prefix);
      if (first && ids.includes(first)) ids.unshift(...ids.splice(ids.indexOf(first),1));
      const tiles = ids.map(id=>{
        const design=designs[id];
        const link=document.createElement('a');
        link.dataset.design=id;
        link.href='/celebrations/?design='+id+'&lang='+language.value;
        const art=new Image();
        art.loading='lazy';
        art.src='/celebrations/'+id+'.webp';
        art.alt='';
        const name=document.createElement('strong');
        name.textContent=design.title;
        const hint=document.createElement('small');
        hint.textContent=design.caption;
        const edit=document.createElement('span');
        edit.textContent='Personalise ↗';
        link.append(art,name,hint,edit);
        return link;
      });
      document.querySelector('#party-cards').replaceChildren(...tiles);
    }
    if (scroll) section.scrollIntoView({block:'start'});
  }
  language.onchange = () => {
    for(const link of party.querySelectorAll('a')) link.href='/celebrations/?design='+link.dataset.design+'&lang='+language.value;
  };
  const initial = new URLSearchParams(location.search).get('occasion');
  showShelf(['BD','BS'].includes(initial) ? initial : 'LP');
  occasionButtons.forEach(b=>b.onclick=()=>showShelf(b.dataset.shelf));
  document.querySelectorAll('[data-browse]').forEach(link=>link.onclick=e=>{
    if(family || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    showShelf(link.dataset.browse,true);
  });
  // 1. FAQ single-open accordion
  const faqItems = Array.from(document.querySelectorAll('.lp-faq-item'));
  faqItems.forEach((item) => {
    const btn = item.querySelector('.lp-faq-q');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        const ob = other.querySelector('.lp-faq-q');
        if (ob) ob.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // 2. Category cards + nav dropdown filter triggers into #library
  function activateCollection(groupKey) {
    if(family){location.assign('/#collection');return;}
    showShelf('LP');
    const library = document.getElementById('library');
    if (!library) return;
    const targetLabels = {
      All: 'All collections',
      Original: 'Originals',
      Regional: 'Regional',
      Faith: 'Faith & interfaith',
      Home: 'Family & civil',
    };
    const label = targetLabels[groupKey] || groupKey;
    const buttons = Array.from(document.querySelectorAll('#categories button'));
    const targetLower = label.toLowerCase();
    const match = buttons.find((b) => {
      const txt = b.textContent.trim().toLowerCase();
      return txt === targetLower || txt.startsWith(targetLower + ' (');
    });
    if (match && match.getAttribute('aria-pressed')!=='true') {
      match.click();
    }
    library.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.querySelectorAll('[data-lp-filter]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      activateCollection(el.getAttribute('data-lp-filter'));
    });
  });

  // 3. Header Search Overlay Modal wired directly to #lookup
  const searchOpen = document.getElementById('lp-search-open');
  const searchModal = document.getElementById('lp-search-modal');
  const searchClose = document.getElementById('lp-search-close');
  const searchForm = document.getElementById('lp-search-form');
  const searchInput = document.getElementById('lp-search-input');

  function runSearch(term) {
    const words=term.toLowerCase().split(/\s+/);
    const id=Object.keys(designs).find(id=>{
      const d=designs[id];
      const text=[id,d.code,d.title,d.caption,d.code.startsWith('BS')?'baby showers babyshower godh bharai':'birthdays party'].join(' ').toLowerCase();
      return term && words.every(w=>text.includes(w));
    });
    searchModal.hidden=true;
    if (id) {
      showShelf(designs[id].code.slice(0,2),true,id);
      return;
    }
    showShelf('LP');
    if (!document.getElementById('reset').hidden) document.getElementById('reset').click();
    const allBtn = Array.from(document.querySelectorAll('#categories button')).find((b) =>
      b.textContent.trim().toLowerCase().startsWith('all collections')
    );
    if (allBtn && allBtn.getAttribute('aria-pressed') !== 'true') {
      allBtn.click();
    }
    const lookup = document.getElementById('lookup');
    if (lookup) {
      lookup.value = term;
      lookup.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (searchModal) searchModal.hidden = true;
    const library = document.getElementById('library');
    if (library) library.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (searchOpen && searchModal) {
    searchOpen.addEventListener('click', () => {
      searchModal.hidden = false;
      setTimeout(() => searchInput && searchInput.focus(), 40);
    });
    if (searchClose) {
      searchClose.addEventListener('click', () => {
        searchModal.hidden = true;
      });
    }
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) searchModal.hidden = true;
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !searchModal.hidden) searchModal.hidden = true;
    });
  }

  if (searchForm && searchInput) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      runSearch(searchInput.value.trim());
    });
  }

  document.querySelectorAll('[data-quick-search]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const q = chip.getAttribute('data-quick-search');
      if (searchInput) searchInput.value = q;
      runSearch(q);
    });
  });

  // 4. Sync header saved counter badge with #saved button
  const savedBtn = document.getElementById('saved');
  const savedDot = document.getElementById('lp-saved-dot');
  const headerSaved = document.getElementById('lp-saved-jump');

  function syncSaved() {
    if (!savedBtn || !savedDot) return;
    const match = savedBtn.textContent.match(/\d+/);
    const count = match ? Number(match[0]) : 0;
    savedDot.textContent = String(count);
    savedDot.hidden = count === 0;
  }

  if (savedBtn && savedDot) {
    syncSaved();
    new MutationObserver(syncSaved).observe(savedBtn, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  }

  if (headerSaved) {
    headerSaved.addEventListener('click', () => {
      if (savedBtn) {
        showShelf('LP');
        if (savedBtn.getAttribute('aria-pressed')!=='true') savedBtn.click();
        document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

})();
