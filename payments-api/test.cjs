const fs=require('fs'),assert=require('assert/strict'),cryptoNode=require('crypto')
;(async()=>{
const worker=(await import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync('dist/server/index.js')).toString('base64'))).default
const origin='https://www.lumipetals.com',env={RAZORPAY_KEY_ID:'rzp_test_mock',RAZORPAY_KEY_SECRET:'mock-secret'}
let called=0,last
global.fetch=async(url,options)=>{
 called++;last=options.body&&JSON.parse(options.body)
 if(options.method==='POST')return Response.json({id:'plink_mock',short_url:'https://rzp.io/i/mock'})
 if(url.includes('payment_links'))return Response.json({reference_id:'LP'+'a'.repeat(32),notes:{studio:'lumipetals',service:'0',design_id:'0'},amount:59900,amount_paid:59900,currency:'INR',status:'paid',order_id:'order_mock'})
 return Response.json({id:'pay_mock',amount:59900,currency:'INR',status:paymentStatus,amount_refunded:0,order_id:paymentOrder})
}
let paymentStatus='captured',paymentOrder='order_mock'
const request=(path,b,e=env,from=origin)=>worker.fetch(new Request('https://api.example'+path,{method:b?'POST':'GET',headers:{Origin:from,'Content-Type':'application/json'},body:b?JSON.stringify(b):undefined}),e)
assert.equal((await (await request('/config',null,{})).json()).enabled,false)
assert.equal((await request('/create',{service:0,design:0},{})).status,503)
assert.equal(called,0)
assert.equal((await request('/create',{service:0,design:0},env,'https://evil.example')).status,403)
assert.equal((await request('/create',{service:0,design:140,name:'A',email:'a@b.com'})).status,400)
assert.equal((await request('/create',{service:5,design:80,name:'A',email:'a@b.com'})).status,400)
for(const [service,design,price] of [[0,0,59900],[1,50,19900],[2,110,9900],[3,70,19900],[4,0,99900],[6,140,7900]]){
 assert.equal((await request('/create',{service,design,name:'Buyer',email:'buyer@example.com',amount:1})).status,200)
 assert.equal(last.callback_url,origin+'/payment-return.html');assert.equal(last.amount,price);assert.equal(last.accept_partial,false);assert.equal(last.notes.design_id,String(design))
}
let body={razorpay_payment_link_id:'plink_mock',razorpay_payment_link_reference_id:'LP'+'a'.repeat(32),razorpay_payment_link_status:'paid',razorpay_payment_id:'pay_mock',razorpay_signature:'0'.repeat(64)}
assert.equal((await request('/verify',body)).status,403)
body.razorpay_signature=cryptoNode.createHmac('sha256',env.RAZORPAY_KEY_SECRET).update(['plink_mock',body.razorpay_payment_link_reference_id,'paid','pay_mock'].join('|')).digest('hex')
assert.equal((await (await request('/verify',body)).json()).status,'paid')
paymentStatus='authorized'
assert.equal((await (await request('/verify',body)).json()).status,'pending')
paymentStatus='captured';paymentOrder='order_other'
assert.equal((await request('/verify',body)).status,409)
console.log('Passed missing-key, origin, collection, quote, six server prices, forged signature, captured/pending and order-mismatch checks.')
})()
