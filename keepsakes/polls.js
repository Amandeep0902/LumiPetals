// The family link identifies the poll. The browser's private voting key stays out of that link.
const familyPolls=(()=>{
  const valid=id=>/^[0-9a-f]{32}$/.test(id||'');
  const memory=new Map();
  function identity(key){
    try{
      const id=localStorage.getItem(key);
      if(valid(id))return id;
    }catch{}
    if(!memory.has(key)){
      const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
      memory.set(key,id);
      try{localStorage.setItem(key,id)}catch{}
    }
    return memory.get(key);
  }
  function link(list){
    const url=new URL('/',location.origin);
    url.searchParams.set('picks',list);
    url.searchParams.set('poll',identity('lp-poll-'+list));
    url.hash='collection';
    return url.href;
  }
  function mount(poll,rows,update){
    const $=q=>document.querySelector(q);
    const list=rows.map(r=>r.code.slice(3)).join('-');
    const voter=identity('lp-ballot-'+poll);
    const status=$('#poll-status'),lead=$('#leaders'),refresh=$('#refresh-poll');
    $('#poll-panel').hidden=false;
    $('#family-intro p').textContent='Tap ♡ to vote for one or more designs. Tap again to undo. Anyone with this link can see the totals.';
    const counts=new Map();
    for(const r of rows){
      const badge=document.createElement('div');
      badge.className='vote-count';badge.textContent='Checking votes…';
      r.el.querySelector('.info,.copy').prepend(badge);
      counts.set(r.code,badge);
      r.heart.setAttribute('aria-label','Vote for '+r.title+' '+r.code);
      r.heart.onclick=()=>sync({code:r.code.slice(3),on:r.heart.getAttribute('aria-pressed')!=='true'});
    }
    let busy=false,ready=false;
    async function sync(change={}){
      if(busy)return;
      busy=true;
      const write=!!change.code;
      refresh.disabled=true;
      for(const r of rows)r.heart.disabled=true;
      if(write||!ready){
        status.textContent=write?'Saving your vote…':'Loading votes…';
      }
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),10000);
      try{
        const response=await fetch('https://lumipetals-ai.lumipetals14.workers.dev/polls',{
          method:'POST',body:JSON.stringify({poll,list,voter,...change}),signal:controller.signal,
          credentials:'omit',referrerPolicy:'no-referrer'
        });
        if(!response.ok)throw Error();
        const result=(await response.json()).rows;
        const votes=new Map(result.map(row=>['LP-'+row.code,row.votes]));
        const max=Math.max(0,...votes.values());
        const leaders=rows.filter(r=>votes.get(r.code)===max);
        lead.textContent=!max?'Be the first to vote':(leaders.length>1?'Tied for first · ':'Most liked · ')+leaders.map(r=>r.title).join(' · ');
        for(const [code,badge] of counts){
          const n=votes.get(code)||0;
          const top=n>0&&n===max;
          badge.classList.toggle('leader',top);
          badge.textContent=(top?(leaders.length>1?'✦ Joint favourite · ':'✦ Most liked · '):'')+n+(n===1?' vote':' votes');
        }
        update(result.filter(row=>row.mine).map(row=>'LP-'+row.code));
        ready=true;
        status.textContent=write?(change.on?'Vote saved':'Vote removed'):'Updated '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
      }catch{
        if(write)ready=false;
        status.textContent=write?'Vote unconfirmed. Refresh to check.':'Couldn’t update totals. Try Refresh.';
      }finally{
        clearTimeout(timer);busy=false;refresh.disabled=false;
        for(const r of rows)r.heart.disabled=!ready;
      }
    }
    refresh.onclick=()=>sync();
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
    setInterval(()=>{if(!document.hidden)sync()},20000);
    sync();
  }
  return {valid,link,mount};
})();
