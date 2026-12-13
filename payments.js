(()=>{
const API='https://lumipetals-payments-27.graciousechidna32.chatgpt.site';
const cost=[599,199,99,199,999,null,79];
const original=window.order;
let configuration;
const config=()=>configuration||(configuration=fetch(API+'/config',{signal:AbortSignal.timeout(8000)}).then(r=>r.ok?r.json():Promise.reject()).catch(()=>{configuration=null;return {enabled:false}}));
window.order=function(...args){
 original(...args);
 const host=document.getElementById('panel'),service=host.querySelector('#service'),design=host.querySelector('#design'),medium=host.querySelector('#medium');
 const box=document.createElement('section');box.className='purchase';
 const fixed=design.selectedIndex>0;
 if(fixed){
  service.hidden=design.hidden=true;
  host.querySelector('h3').textContent=design.value;
 }
 box.innerHTML='<form class="pay-form"><label>Name<input name="name" autocomplete="name" maxlength="80" required></label><label>Email<input name="email" type="email" autocomplete="email" maxlength="160" required></label><button class="pill pay-button" type="submit" disabled>Checking checkout…</button></form><p class="payment-status" role="status" aria-live="polite"></p>';
 const summary=document.createElement('p');
 summary.className='purchase-summary';
 if(fixed)host.querySelector('h3').after(summary);
 host.querySelector('.brief').after(box);
 const button=box.querySelector('.pay-button'),form=box.querySelector('form'),status=box.querySelector('.payment-status');
 const qr=document.createElement('div');
 qr.className='upi-card';
 qr.hidden=true;
 qr.innerHTML='<strong></strong><div class="upi-code"><img src="razorpay.png" alt="Scan to pay Amandeep Nayak via UPI"></div><a href="razorpay.png" download="Lumipetals-UPI.png">Save QR for your UPI app</a><p>Check the recipient is Amandeep Nayak. After paying, share your transaction ID for manual verification.</p><a class="pill whatsapp" target="_blank" rel="noopener">Share payment on WhatsApp</a>';
 box.append(qr);
 let active=false,settings={enabled:false},checking=true;
 function update(){
 const k=service.selectedIndex,price=cost[k];
 summary.textContent=services[k];
 const manual=!!price && !checking && !settings.enabled && design.selectedIndex>0;
 form.hidden=!price||manual;
 qr.hidden=!manual;
 if(manual){
  qr.querySelector('strong').textContent='Scan & enter ₹'+price;
  const details=[services[k],design.value,k===6?medium.value:'',host.querySelector('#msg').value.trim()].filter(Boolean).join(' · ');
  qr.querySelector('.whatsapp').href='https://wa.me/918722890691?text='+encodeURIComponent('Hi LumiPetals! Please verify my ₹'+price+' UPI payment for '+details+'. Transaction ID: ');
 }
 status.hidden=manual;
 for(const label of form.querySelectorAll('label')) label.hidden=!settings.enabled||!design.selectedIndex;
 button.disabled=active||checking||!settings.enabled||design.selectedIndex===0;
 button.textContent=active?'Opening Razorpay…':'Pay ₹'+price+' with Razorpay';
 status.textContent=!price?'Message us for a quote.':checking?'Checking checkout…':!design.selectedIndex?'Choose a design to pay.':settings.mode==='test'?'Test payment only':'Confirm personalisation and delivery with the studio.';
 }
 host.querySelector('#msg').addEventListener('input',update);
 [service,design,medium].forEach(el=>el.addEventListener('change',update));
 update();config().then(c=>{settings=c;checking=false;update()});
 form.onsubmit=async event=>{
 event.preventDefault();if(active||button.disabled||!form.reportValidity())return;
 active=true;update();
 try{
 const k=service.selectedIndex,id=groups[k][design.selectedIndex-1];
 const r=await fetch(API+'/create',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(25000),body:JSON.stringify({service:k,design:id,name:form.elements.name.value,email:form.elements.email.value,format:medium.value,brief:host.querySelector('#msg').value})});
 const result=await r.json();if(!r.ok)throw Error(result.error||'Unable to open checkout.');
 const url=new URL(result.url);if(url.protocol!=='https:'||!(url.hostname==='rzp.io'||url.hostname.endsWith('.razorpay.com')))throw Error('Unable to open checkout.');
 sessionStorage.setItem('lumipetals-payment',JSON.stringify({reference:result.reference,link_id:result.link_id}));
 location.assign(url.href);
 }catch(e){active=false;update();status.textContent=e.message||'Checkout could not open. Please try again or message the studio.';button.disabled=false}
 };
};
if(new URL(location.href).hash==='#checkout')order();
})();
