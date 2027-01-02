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

let sdk;
function razorpay() {
  if(window.Razorpay)return Promise.resolve();
  if(!sdk)sdk=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://checkout.razorpay.com/v1/checkout.js';
    script.onload=()=>window.Razorpay?resolve():reject(new Error('Checkout unavailable'));
    script.onerror=reject;
    const timer=setTimeout(()=>{script.remove();reject(new Error('Checkout timed out'));},18000);
    script.addEventListener('load',()=>clearTimeout(timer));
    script.addEventListener('error',()=>clearTimeout(timer));
    document.head.append(script);
  }).catch(err=>{sdk=null;throw err;});
  return sdk;
}

const storage='lp-orders-v1';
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
  const modal=$('#checkout'), pay=$('#pay'),check=$('#check-payment'),review=$('#review');
  const status=$('#status'),poster=$('#poster'),recover=$('#recover');
  const ref=$('#reference'),download=$('#download');
  let current, busy=false, objectUrl, enabled=false;

  function showRecent() {
    const items=recent();
    recover.hidden=!items.length;
    if(items.length)recover.textContent='Check recent orders ('+items.length+')';
  }
  showRecent();
  function lock(state) {
    busy=state;
    for(const el of [pay,check,review,recover,$('#edit'),$('#close'),$('#website-preview')])el.disabled=state;
    pay.disabled=check.disabled=state||!enabled;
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
    $('#delivery').hidden=check.hidden=pay.hidden=true;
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
      enabled=data.enabled;
      pay.hidden=!!item.paid || !!item.result;
      pay.classList.toggle('unavailable',!enabled);
      pay.textContent=data.test && enabled?'Razorpay test checkout · ₹99':'Pay ₹99 with Razorpay';
      check.hidden=!item.order;
      check.textContent=item.paid?'Get my poster & link':'Check payment';
      if(!enabled)status.textContent='Razorpay checkout is currently unavailable. You can still review your invitation.';
      else if(item.order)status.textContent='Check your previous payment before trying again.';
      else if(data.test)status.textContent='Razorpay test mode. No real money will be charged.';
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
    const {card}=current;
    const bytes=Uint8Array.from(atob(data.image),c=>c.charCodeAt(0));
    objectUrl=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));
    download.href=poster.src=objectUrl;
    download.download='LumiPetals-'+designs[card.key].code+'-'+card.lang+'.jpg';
    poster.alt='Your invitation poster';
    const link=new URL('/celebrations/',location.origin);
    link.hash='invite='+data.token+'&v=1';
    $('#url').value=$('#visit').href=link.href;
    $('#send-link').href='https://wa.me/?text='+encodeURIComponent(languages[card.lang].invite+'\n'+link.href);
    $('#send-link').hidden=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
    $('#checkout-title').textContent='Your invitation is ready';
    $('#delivery').hidden=false;
    $('#explain').hidden=$('#edit').hidden=$('#inclusions').hidden=pay.hidden=check.hidden=true;
    status.textContent='Payment verified. If the download didn’t start, tap below. Save your website link too.';
    ref.textContent='Payment '+data.payment;
    download.click();
    download.focus({preventScroll:true});
    modal.scrollTop=0;
  }

  async function redeem(result) {
    lock(true);
    if(!modal.open)modal.showModal();
    pay.hidden=check.hidden=true;
    status.textContent='Checking payment and preparing your files…';
    if(result) {
      current.result=result;
      try {save(current);} catch {}
    }
    try {
      let data;
      for(let attempt=0;attempt<3;attempt++){
        try {
          data=await request({action:'redeem',card:current.card,order:current.order,result});
          break;
        } catch(error) {
          if(error.status!==409||attempt===2||!result)throw error;
          await new Promise(resolve=>setTimeout(resolve,1600));
        }
      }
      current.paid=true;
      delete current.result;
      try {save(current);} catch {}
      deliver(data);
    } catch(error) {
      check.hidden=false;
      // A cancelled or failed attempt can be retried using the same order.
      pay.hidden=!!current.result || !!current.paid || error.status!==409;
      status.textContent=error.status?error.message:'Could not confirm your download. Check payment again without paying twice.';
    } finally {lock(false);}
  }
  check.onclick=()=>redeem();

  pay.onclick=async()=>{
    if(busy||!enabled)return;
    lock(true);
    status.textContent='Opening secure checkout…';
    try {
      await razorpay();
      if(!current.order) {
        current.order=await request({action:'create',card:current.card});
        current.created=Date.now();
      }
      // Keep the exact order and invitation for recovery before accepting payment.
      save(current);
      reference();
      const order=current.order;
      let returned=false;
      const checkout=new window.Razorpay({
        key:order.key,order_id:order.id,amount:order.amount,currency:order.currency,
        name:'LumiPetals',description:'Invitation poster + 3D website · '+designs[current.card.key].code,
        theme:{color:'#6c1b36'},
        handler:response=>{
          if(returned)return;
          returned=true;
          redeem(response);
        },
        modal:{ondismiss:()=>{
          if(returned)return;
          returned=true;
          lock(false);
          check.hidden=false;
          status.textContent='Checkout closed. If debited, check your payment before trying again.';
          if(!modal.open)modal.showModal();
        }}
      });
      // Razorpay overlays the document, so release the native modal top layer first.
      modal.close();
      checkout.open();
    } catch(error) {
      lock(false);
      if(!modal.open)modal.showModal();
      status.textContent=error.status?error.message:'Checkout could not open. Enable browser storage and check your connection.';
    }
  };

  $('#copy').onclick=async()=>{
    try {await navigator.clipboard.writeText($('#url').value);status.textContent='Guest link copied.';}
    catch {$('#url').select();status.textContent='Copy the selected guest link.';}
  };
}
