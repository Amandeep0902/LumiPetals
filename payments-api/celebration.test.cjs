const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHmac}=require('node:crypto');
const {gateway}=require('./celebration.cjs');
const {invitation,guestLinks}=require('./invitation.cjs');
const {render}=require('./poster.cjs');
const {loadImage}=require('@napi-rs/canvas');

const env={RAZORPAY_KEY_ID:'rzp_test_local',RAZORPAY_KEY_SECRET:'fake-for-local-tests'};
const card=invitation({key:'dino',lang:'en',years:'5',person:'Aarav',day:'2027-07-21',hour:'15:00',
  venue:'Lotus Gardens',message:'Join the parade!',palette:'original',lettering:'classic',
  paper:'#fffdfa',ink:'#421d31',gold:'#a56530'});
const payment={id:'pay_unique',order_id:'order_unique',amount:4900,currency:'INR',amount_refunded:0,refund_status:null,captured:true,status:'captured'};
const result={razorpay_order_id:payment.order_id,razorpay_payment_id:payment.id,
  razorpay_signature:createHmac('sha256',env.RAZORPAY_KEY_SECRET).update('order_unique|pay_unique').digest('hex')};

function fixture(change={}) {
  return gateway(env,async(url,options)=>{
    if(options.method==='POST') {
      assert.equal(url,'https://api.razorpay.com/v1/orders');
      const data=JSON.parse(options.body);
      assert.equal(data.amount,4900);
      assert.equal(data.currency,'INR');
      assert(!options.body.includes(card.person)&&!options.body.includes(card.venue));
      return Response.json({...data,id:'order_unique'});
    }
    const record={...payment,...change};
    if(url.endsWith('/orders/order_unique/payments'))return Response.json({items:[record]});
    assert(url.endsWith('/payments/pay_unique'));
    return Response.json(record);
  });
}

test('only a verified captured payment releases the exact paid invitation',async()=>{
  const pay=fixture(),order=await pay.create(card);
  assert.equal(await pay.verify(card,order,result),payment.id);
  assert.equal(await pay.verify(card,order),payment.id);
  assert(!JSON.stringify(order).includes(env.RAZORPAY_KEY_SECRET));
  for(const edit of [{person:'Other'},{lang:'hi'},{key:'train'},{venue:'Elsewhere'}])
    await assert.rejects(pay.verify({...card,...edit},order,result),{status:403});
  await assert.rejects(pay.verify(card,{...order,id:'order_another'},result),{status:403});
  await assert.rejects(pay.verify(card,order,{...result,razorpay_signature:'0'.repeat(64)}),{status:403});
  for(const problem of [{amount:1},{currency:'USD'},{order_id:'order_fake'},{amount_refunded:1},
    {status:'refunded'},{captured:false},{status:'authorized'},{status:'failed'}]){
    await assert.rejects(fixture(problem).verify(card,order,result));
    await assert.rejects(fixture(problem).verify(card,order));
  }
  await assert.rejects(gateway({}).create(card),{status:503});
});
test('invalid fields and wedding templates are rejected',()=>{
  for(const edit of [{key:'LP-01'},{key:'../file'},{key:'constructor'},{lang:'missing'},{years:'0'},{person:''},
    {day:'2027-02-30'},{hour:'24:30'},{palette:'blue'},{ink:'invalid'},{message:'a'.repeat(66)}])
    assert.throws(()=>invitation({...card,...edit}));
});
test('guest links survive a new instance, hide details and reject tampering',()=>{
  const secret='testing-only-secret-for-guest-links';
  const token=guestLinks(secret).publish(card);
  assert(!token.includes(card.person));
  assert.deepEqual(guestLinks(secret).open(token),card);
  assert.throws(()=>guestLinks(secret).open(token.slice(0,14)+(token[14]==='A'?'B':'A')+token.slice(15)));
  assert.throws(()=>guestLinks(secret+'2').open(token));
  assert.throws(()=>guestLinks('').publish(card));
});
test('both occasions render watermarked proofs and high resolution JPGs',async()=>{
  const {languages}=require('../celebrations/languages.js');
  for(const [lang,copy] of Object.entries(languages)){
    for(const key of ['dino','lotus']){
      const input=invitation({...card,lang,key,venue:copy.sample[2],person:copy.sample[Number(key==='lotus')],message:''});
      for(const preview of [true,false]){
        const jpg=await render(input,preview);
        const image=await loadImage(jpg);
        assert.equal(image.width,preview?540:1620);
        assert.equal(image.height,preview?864:2592);
        assert(jpg.length<3000000);
      }
    }
  }
});

test('API separates environments and requires payment before guest publication',async t=>{
  const checkout=require('../api/celebrations.js');
  const old={...process.env};
  t.after(()=>{
    for (const key of [...Object.keys(env),'VERCEL_ENV','LUMI_INVITE_SECRET']){
      if(old[key]===undefined)delete process.env[key];else process.env[key]=old[key];
    }
  });
  Object.assign(process.env,env,{LUMI_INVITE_SECRET:'demo-invitation-key-for-test-only',VERCEL_ENV:'production'});
  const send=async body=>{
    const res={setHeader(){},status(code){this.code=code;return this;},json(data){this.body=data;}};
    await checkout({method:'POST',headers:{'content-type':'application/json'},body},res);
    return res;
  };
  assert.equal((await send({action:'create',card})).code,503);
  process.env.VERCEL_ENV='preview';
  process.env.RAZORPAY_KEY_ID='rzp_live_demo';
  assert.equal((await send({action:'create',card})).code,503);
  Object.assign(process.env,env);
  for (const action of ['inspect','submit','approve']) {
    assert.equal((await send({action,card,confirmed:true,amount:4900})).code,400);
  }
  const proof=await send({action:'preview',card});
  assert.equal(proof.body.enabled,true);
  assert.equal(proof.body.token,undefined);
  assert.equal((await send({action:'redeem',card})).code,403);
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    if(options.method==='POST')return Response.json({...JSON.parse(options.body),id:payment.order_id});
    return Response.json(payment);
  });
  const {body:order}=await send({action:'create',card,amount:1});
  assert.equal(order.amount,4900);
  assert.equal(order.key,env.RAZORPAY_KEY_ID);
  assert.equal(order.currency,'INR');
  assert.equal(order.test,true);
  const paid=await send({action:'redeem',order,result,card});
  assert.equal(paid.code,200);
  assert.equal((await loadImage(Buffer.from(paid.body.image,'base64'))).width,1620);
  assert.deepEqual((await send({action:'guest',token:paid.body.token})).body.card,card);
});
