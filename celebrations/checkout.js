import {designs} from './catalog.js?v=2';
import {languages} from './languages.js?v=2';

export async function request(body) {
  const response=await fetch('/api/celebrations',{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),
    cache:'no-store',signal:AbortSignal.timeout(24000)
  });
  const data=await response.json();
  if(!response.ok)throw Object.assign(new Error(data.error),{status:response.status});
  return data;
}

const storage='lp-qr-orders-v1';
function recent() {
  try {
    const items=JSON.parse(localStorage.getItem(storage)||'[]');
    const valid=items.filter(i=>i.order?.id && i.card && Object.hasOwn(designs,i.card.key) &&
      Object.hasOwn(languages,i.card.lang) && Date.now()-i.created<30*86400000);
    if(valid.length!==items.length)localStorage.setItem(storage,JSON.stringify(valid));
    return valid;
  } catch {return [];}
}
function save(item) {
  const previous=recent().filter(i=>i.order.id!==item.order.id);
  localStorage.setItem(storage,JSON.stringify([item,...previous].slice(0,12)));
}

export function checkout(form,readCard) {
  const $=selector=>document.querySelector(selector);
  const modal=$('#checkout'), pay=$('#pay'),manual=$('#manual'),review=$('#review');
  const status=$('#status'),poster=$('#poster'),recover=$('#recover');
  const ref=$('#reference'),download=$('#download');
  const utr=$('#utr'),prepare=$('#prepare'),send=$('#verify-proof');
  const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  let current, busy=false, objectUrl, previewOnly=false;

  function showRecent() {
    const items=recent();
    recover.hidden=!items.length;
    if(items.length)recover.textContent='Resume recent orders ('+items.length+')';
  }
  showRecent();
  function lock(state) {
    busy=state;
    for(const el of [pay,prepare,utr,review,recover,$('#edit'),$('#close'),$('#website-preview')])el.disabled=state;
  }
  modal.oncancel=e=>{if(busy)e.preventDefault();};
  $('#edit').onclick=$('#close').onclick=()=>modal.close();
  $('#website-preview').onclick=()=>{modal.close();$('#preview-edits').click();};
  modal.onclose=()=>{
    if(modal.open)return;
    if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl=null;}
    showRecent();
  };

  function orderLabel(item) {
    return designs[item.card.key].title+' · '+languages[item.card.lang].label;
  }
  function reference(){
    ref.textContent=current.order?'Order '+current.order.id:'';
  }
  function clear() {
    $('#delivery').hidden=manual.hidden=pay.hidden=send.hidden=true;
    modal.classList.remove('paying');
    utr.value='';
    prepare.hidden=false;
    $('#inclusions').hidden=$('#explain').hidden=$('#edit').hidden=false;
    $('#website-preview').hidden=false;
    $('#checkout-title').textContent='Check your invitation';
    $('#product').textContent=orderLabel(current);
    reference();
    status.textContent='';
    poster.alt='Personalised poster preview';
    poster.removeAttribute('src');
  }

  async function preview(item) {
    if(busy)return;
    current=item;
    clear();
    lock(true);
    $('#export-status').textContent='Preparing your poster…';
    try {
      const data=await request({action:'preview',card:item.card});
      if(!item.order && JSON.stringify(item.card)!==JSON.stringify(readCard())) {
        $('#export-status').textContent='Your edits changed. Preview the updated invitation.';
        return;
      }
      poster.src='data:image/jpeg;base64,'+data.image;
      await poster.decode();
      $('#website-preview').hidden=JSON.stringify(item.card)!==JSON.stringify(readCard());
      previewOnly=local && !data.enabled;
      pay.hidden=!data.enabled && !previewOnly;
      pay.textContent=previewOnly?'Preview QR screen':item.order?'Resume UPI verification':'Pay ₹99 by UPI QR';
      if(!data.enabled)status.textContent='UPI orders are temporarily unavailable. Please contact the studio before paying.';
      else if(item.order)status.textContent='Already paid? Send your reference without paying again.';
      else status.textContent='The studio verifies your UPI payment manually on WhatsApp.';
      $('#export-status').textContent='Review the poster before checkout.';
      modal.showModal();
      modal.scrollTop=0;
    } catch {
      $('#export-status').textContent='Could not load the poster. Check your connection and try again.';
    } finally {lock(false);}
  }

  form.onsubmit=e=>{
    e.preventDefault();
    const card=readCard();
    const saved=recent().find(i=>JSON.stringify(i.card)===JSON.stringify(card));
    preview(saved || {card});
  };
  recover.onclick=()=>{
    const items=recent();
    if(items.length===1)return preview(items[0]);
    const chooser=$('#orders');
    chooser.querySelector('div').replaceChildren(...items.map(item=>{
      const button=document.createElement('button');
      button.textContent=orderLabel(item)+' · '+item.card.person+' · '+item.order.id;
      button.onclick=()=>{chooser.close();preview(item);};
      return button;
    }));
    chooser.showModal();
  };

  function deliver(data) {
    const card=data;
    current={card};
    clear();
    if(!modal.open)modal.showModal();
    const bytes=Uint8Array.from(atob(data.image),c=>c.charCodeAt(0));
    objectUrl=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));
    download.href=poster.src=objectUrl;
    download.download='LumiPetals-'+designs[card.key].code+'-'+card.lang+'.jpg';
    poster.alt='Your invitation poster';
    const link=new URL('/celebrations/',location.origin);
    link.hash='invite='+data.token+'&v=1';
    $('#url').value=$('#visit').href=link.href;
    $('#send-link').href='https://wa.me/?text='+encodeURIComponent(languages[card.lang].invite+'\n'+link.href);
    $('#send-link').hidden=local;
    $('#checkout-title').textContent='Your invitation is ready';
    $('#delivery').hidden=false;
    $('#explain').hidden=$('#edit').hidden=$('#inclusions').hidden=pay.hidden=manual.hidden=true;
    status.textContent='Payment verified. If the download didn’t start, tap below. Save your website link too.';
    ref.textContent='Order '+data.id;
    download.click();
    download.focus({preventScroll:true});
    modal.scrollTop=0;
  }

  pay.onclick=async()=>{
    if(busy)return;
    lock(true);
    try {
      if(!previewOnly && !current.order){
        current.order=await request({action:'create',card:current.card});
        current.created=Date.now();
      }
      if(!previewOnly)save(current);
      reference();
      pay.hidden=$('#inclusions').hidden=$('#explain').hidden=true;
      $('#checkout-title').textContent=previewOnly?'Preview only · Do not pay':'Pay ₹99 by UPI';
      $('#proof-form').hidden=previewOnly;
      manual.querySelector('a[download]').hidden=previewOnly;
      manual.querySelector('p').hidden=previewOnly;
      manual.querySelector('p:last-child').hidden=previewOnly;
      status.textContent=previewOnly?'Verification is disabled in this preview.':'Already paid? Send the reference. Do not pay twice.';
      manual.hidden=false;
      modal.classList.add('paying');
      modal.scrollTop=0;
    }catch(error){
      status.textContent=error.status?error.message:'Enable browser storage and check your connection before paying.';
    }finally{lock(false);}
  };

  utr.oninput=()=>{
    send.hidden=true;
    send.removeAttribute('href');
    prepare.hidden=false;
  };
  $('#proof-form').onsubmit=async e=>{
    e.preventDefault();
    if(busy||!current.order)return;
    lock(true);
    try {
      const reference=utr.value.trim().toUpperCase();
      const proof=await request({action:'submit',token:current.order.token,utr:reference});
      const link=new URL('/celebrations/verify.html',location.origin);
      link.hash='review='+proof.token+'&v=1';
      const message=['Hi LumiPetals, please verify my ₹99 UPI payment for the poster and 3D website.',
        'Order '+proof.id+' · '+orderLabel(current),'UPI reference '+reference,
        'Studio review link',link.href].join('\n');
      send.href='https://api.whatsapp.com/send?phone=918722890691&text='+encodeURIComponent(message);
      send.hidden=false;
      prepare.hidden=true;
      status.textContent='Your draft is ready. Tap Send for verification and send it in WhatsApp.';
      send.focus();
    }catch(error){
      status.textContent=error.status?error.message:'Could not prepare your message. Keep your receipt and try again.';
    }finally{lock(false);}
  };

  const fragment=new URLSearchParams(location.hash.slice(1));
  if(fragment.has('delivery')){
    lock(true);
    $('#export-status').textContent='Opening your approved invitation…';
    request({action:'redeem',token:fragment.get('delivery')}).then(deliver).catch(()=>{
      $('#export-status').textContent='Could not open the delivery link. Please try again or contact the studio.';
      $('#export-status').scrollIntoView({block:'center'});
    }).finally(()=>lock(false));
  }

  $('#copy').onclick=async()=>{
    try {await navigator.clipboard.writeText($('#url').value);status.textContent='Guest link copied.';}
    catch {$('#url').select();status.textContent='Copy the selected guest link.';}
  };
}
