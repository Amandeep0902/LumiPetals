const CATALOG=require('./catalog.json');
const ORIGIN='https://www.lumipetals.com';
const amounts=[59900,19900,9900,19900,99900,null,7900];
const encode=new TextEncoder();
const ready=e=>/^rzp_(live|test)_[A-Za-z0-9]+$/.test(e.RAZORPAY_KEY_ID)&&!!e.RAZORPAY_KEY_SECRET;
const error=(message,status=400)=>Object.assign(new Error(message),{status});
async function sign(secret,value){
 const key=await crypto.subtle.importKey('raw',encode.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,encode.encode(value))),v=>v.toString(16).padStart(2,'0')).join('');
}
function equal(a,b){if(typeof a!=='string'||!/[a-f0-9]{64}/.test(a)||a.length!==b.length)return false;let diff=0;for(let i=0;i<b.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0}
async function razor(env,path,body){
 const r=await fetch('https://api.razorpay.com/v1/'+path,{method:body?'POST':'GET',headers:{Authorization:'Basic '+btoa(env.RAZORPAY_KEY_ID+':'+env.RAZORPAY_KEY_SECRET),'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(18000)});
 if(!r.ok)throw error('Payment service unavailable. Please try again later.',502);
 return r.json();
}
function item(k,id){
 if(!Number.isInteger(k)||!amounts[k])throw error('This service requires a custom quote.');
 if(!Number.isInteger(id)||!CATALOG.groups[k]?.includes(id))throw error('Please select a design from this collection.');
 return {service:CATALOG.services[k],design:CATALOG.designs[id],amount:amounts[k]};
}
function clean(value,max){return typeof value==='string'?value.trim().slice(0,max):''}
module.exports={async fetch(request,env){
 const url=new URL(request.url),origin=request.headers.get('Origin'),allowed=env.STOREFRONT_ORIGIN||ORIGIN;
 const headers={'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'};
 if(origin===allowed)headers['Access-Control-Allow-Origin']=allowed;
 const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers});
 try{
 if(origin&&origin!==allowed)throw error('Origin not allowed.',403);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'}});
 if(url.pathname==='/health')return json({service:'Lumipetals payments',status:'ok'});
 if(url.pathname==='/config'&&request.method==='GET')return json({enabled:ready(env),mode:ready(env)?(env.RAZORPAY_KEY_ID.startsWith('rzp_test_')?'test':'live'):'unconfigured'});
 if(!ready(env))throw error('Online payments are being set up. Please message @lumipetals.studio to order.',503);
 if(request.method!=='POST')throw error('Not found.',404);
 if(!request.headers.get('Content-Type')?.includes('application/json'))throw error('JSON required.',415);
 const raw=await request.text();if(raw.length>7000)throw error('Request too large.',413);
 let b;try{b=JSON.parse(raw)}catch{throw error('Invalid request.')}
 if(url.pathname==='/create'){
 if(origin!==allowed)throw error('Please pay from the Lumipetals website.',403);
 const p=item(b.service,b.design),name=clean(b.name,80),email=clean(b.email,160),brief=clean(b.brief,250);
 if(!name||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw error('Enter your name and a valid email.');
 const format=b.service===6?(b.format==='Looping GIF'?'Looping GIF':'MP4 video'):'Digital design';
 const ref='LP'+crypto.randomUUID().replaceAll('-','');
 const link=await razor(env,'payment_links',{
 amount:p.amount,currency:'INR',accept_partial:false,reference_id:ref,
 description:p.service+' — '+p.design,customer:{name,email},
 notify:{email:false,sms:false},reminder_enable:false,expire_by:Math.floor(Date.now()/1000)+3600,
 notes:{studio:'lumipetals',service:String(b.service),design_id:String(b.design),design:p.design,format,brief},
 callback_url:allowed+'/payment-return.html',callback_method:'get'
 });
 const destination=new URL(link.short_url);
 if(destination.protocol!=='https:'||!['rzp.io','rzp.io.'].includes(destination.hostname)&&!destination.hostname.endsWith('.razorpay.com'))throw error('Invalid checkout response.',502);
 return json({url:destination.href,reference:ref,link_id:link.id});
 }
 if(url.pathname==='/verify'){
 const id=clean(b.razorpay_payment_link_id,80),ref=clean(b.razorpay_payment_link_reference_id,80),status=clean(b.razorpay_payment_link_status,40),pid=clean(b.razorpay_payment_id,80);
 if(!/^plink_[a-zA-Z0-9]+$/.test(id)||!/^pay_[a-zA-Z0-9]+$/.test(pid)||!/^LP[a-f0-9]{32}$/.test(ref))throw error('Invalid payment reference.');
 const expected=await sign(env.RAZORPAY_KEY_SECRET,[id,ref,status,pid].join('|'));
 if(!equal(b.razorpay_signature,expected))throw error('Payment confirmation could not be authenticated.',403);
 const [link,pay]=await Promise.all([razor(env,'payment_links/'+id),razor(env,'payments/'+pid)]);
 const p=item(Number(link.notes?.service),Number(link.notes?.design_id));
 if(link.reference_id!==ref||link.notes?.studio!=='lumipetals'||link.currency!=='INR'||link.amount!==p.amount||pay.currency!=='INR'||pay.amount!==p.amount||pay.order_id!==link.order_id)throw error('Payment details do not match this order.',409);
 if(link.status!=='paid'||link.amount_paid!==p.amount||pay.status!=='captured'||pay.amount_refunded>0)return json({status:'pending',reference:ref,message:'Payment is not confirmed as captured. Please check with the studio before paying again.'});
 return json({status:'paid',reference:ref,payment_id:pid,service:p.service,design:p.design,amount:p.amount,mode:env.RAZORPAY_KEY_ID.startsWith('rzp_test_')?'test':'live'});
 }
 throw error('Not found.',404);
 }catch(e){return json({error:e.status?e.message:'Unable to process the request. Please try again.'},e.status||500)}
}};
