import {request} from './checkout.js?v=4';

const $=selector=>document.querySelector(selector);
const token=new URLSearchParams(location.hash.slice(1)).get('review');
const result=$('#result'),login=$('#login'),confirmForm=$('#confirm');
if (!token){
  login.hidden=true;
  result.textContent='Open the review link sent by the customer.';
}
window.addEventListener('hashchange',()=>location.reload());
async function submit(event,action,fields,success){
  event.preventDefault();
  const button=event.currentTarget.querySelector('button');
  if(button.disabled)return;
  button.disabled=true;
  result.textContent='Please wait…';
  try {
    const data=await request({action,token,password:$('#password').value,...fields});
    result.textContent='';
    success(data);
  } catch(error){
    result.textContent=error.status?error.message:'Cannot reach the studio. Please retry.';
  } finally {button.disabled=false;}
}
login.onsubmit=e=>submit(e,'inspect',{},data=>{
  $('#details').textContent='Order '+data.id+' · Customer reference '+data.utr;
  $('#preview').src='data:image/jpeg;base64,'+data.image;
  login.hidden=true;
  confirmForm.hidden=false;
});
let message;
confirmForm.onsubmit=e=>submit(e,'approve',{
  amount:9900,utr:$('#received').value,confirmed:$('#verified').checked
},data=>{
  login.reset();
  confirmForm.reset();
  confirmForm.hidden=true;
  const link=new URL('/celebrations/',location.origin);
  link.hash='delivery='+data.token+'&v=1';
  $('#link').value=link.href;
  message='Thank you! We verified your ₹99 payment for '+data.id+'. Open your private link to download your poster and copy your 3D invitation website.\n'+link.href;
  result.textContent='Order '+data.id+' approved.';
  $('#done').hidden=false;
});
$('#copy-link').onclick=async()=>{
  try {
    await navigator.clipboard.writeText(message);
    result.textContent='Copied. Paste into the original WhatsApp chat.';
  }catch{
    $('#link').select();
    result.textContent='Copy the selected private link.';
  }
};
