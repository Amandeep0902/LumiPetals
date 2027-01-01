(()=>{
  const contacts=['918722890691','919972051911'];
  const host=document.createElement('div');
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`
    <style>
      :host{all:initial}
      dialog{box-sizing:border-box;width:min(94vw,460px);max-height:92dvh;margin:auto;padding:24px;border:1px solid #dabda2;border-radius:22px;color:#631d37;background:#fffaf4;font:15px/1.5 system-ui;box-shadow:0 18px 80px #2d0c2055}
      dialog::backdrop{background:#310b2099}
      button{position:absolute;top:9px;right:9px;background:none;border:none;color:inherit;font:26px Georgia;width:44px;height:44px;cursor:pointer}
      h2{font:30px/1.08 Georgia;margin:4px 32px 14px 0}
      p{font-size:14px;color:#684f50;margin:10px 0}
      textarea{display:block;background:white;font:16px/1.4 system-ui;color:#432830;width:100%;box-sizing:border-box;padding:12px;border:1px solid #d9beab;border-radius:12px;margin:6px 0 16px;resize:vertical}
      a{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px 10px;text-decoration:none;background:#126147;color:white;padding:13px 16px;margin:8px 0;border-radius:14px}
      a:hover{background:#084b36}
      strong{font-size:15px}span{font-size:13px}
      a[aria-disabled=true]{opacity:.5;pointer-events:none}
      :focus-visible{outline:3px solid #b66c31;outline-offset:2px}
      @media(max-width:390px){dialog{padding:18px}a{padding:12px 10px}strong{font-size:14px}}
    </style>
    <dialog aria-labelledby="wa-title">
      <button type="button" aria-label="Close">×</button>
      <h2 id="wa-title">WhatsApp the studio</h2>
      <label>Your message<textarea rows="5" maxlength="2400"></textarea></label>
      <p>Fill in any details you know, then open WhatsApp and tap Send. Use the backup number if you have trouble reaching the studio.</p>
      <a target="_blank" rel="noopener noreferrer"><strong>Open WhatsApp ↗</strong><span>+91 87228 90691</span></a>
      <a target="_blank" rel="noopener noreferrer"><strong>Backup number ↗</strong><span>+91 99720 51911</span></a>
      <p role="status"></p>
    </dialog>`;
  document.body.append(host);
  const modal=root.querySelector('dialog'),text=root.querySelector('textarea'),links=[...root.querySelectorAll('a')];
  root.querySelector('button').onclick=()=>modal.close();
  const sync=()=>{
    links.forEach((a,i)=>{
      if(text.value.trim())a.href='https://wa.me/'+contacts[i]+'?text='+encodeURIComponent(text.value.trim());
      else a.removeAttribute('href');
      a.setAttribute('aria-disabled',String(!text.value.trim()));
    });
    root.querySelector('[role=status]').textContent='';
  };
  text.oninput=sync;
  links.forEach(a=>a.onclick=()=>{
    root.querySelector('[role=status]').textContent='Tap Send in WhatsApp to deliver your message.';
  });
  modal.onclose=()=>{text.value='';sync()};
  document.addEventListener('click',e=>{
    const a=e.target.closest?.('a[href^="https://wa.me/918722890691"]');
    if(!a||a.closest("footer")||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||typeof modal.showModal!=='function')return;
    const url=new URL(a.href);
    if(url.pathname!=='/'+contacts[0])return;
    e.preventDefault();
    const draft=url.searchParams.get('text');
    const order=draft?.match(/\bto order (?:design )?(LP-\d{2})/i);
    text.value=order
      ? `Hi LumiPetals! I’d like a quote for design ${order[1].toUpperCase()}.\n\nWedding date:\nInvitation needed by:\nPreferred language:\n\nCould you share the price, what’s included and the delivery time?`
      : draft||'Hi LumiPetals! I’d like to ask about your wedding invitations.';
    sync();modal.showModal();
  });
})();
