(()=>{
const API='https://lumipetals-payments-27.graciousechidna32.chatgpt.site',q=s=>document.querySelector(s);
const params=Object.fromEntries(new URLSearchParams(location.search));
history.replaceState(null,'',location.pathname);
let summary='';
async function verify(){
 q('#check').disabled=true;
 try{
 if(!params.razorpay_signature)throw Error('No payment confirmation was received. Check your Razorpay receipt or contact the studio before paying again.');
 const r=await fetch(API+'/verify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(params)});
 const result=await r.json();if(!r.ok)throw Error(result.error);
 if(result.status!=='paid'){q('#title').textContent='Payment awaiting confirmation';q('#status').textContent=result.message;return}
 q('#title').textContent=result.mode==='test'?'Test payment verified':'Payment confirmed';
 q('#status').textContent=result.mode==='test'?'This was a test payment. No live order has been placed.':'Thank you! Send your payment reference and design details to @lumipetals.studio so we can confirm your personalisation and delivery date.';
 summary=result.service+' — '+result.design+'\n₹'+(result.amount/100)+'\nReference '+result.reference+'\nPayment '+result.payment_id;
 q('#details').textContent=summary;q('#copy').hidden=false;q('#check').hidden=true;
 sessionStorage.removeItem('lumipetals-payment');
 }catch(e){q('#title').textContent='We could not confirm this payment';q('#status').textContent=e.message||'Please check with the studio before paying again.'}
 finally{q('#check').disabled=false}
}
q('#check').onclick=verify;q('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(summary);q('#copy').textContent='Copied'}catch{q('#details').focus()}};
verify();
})();
