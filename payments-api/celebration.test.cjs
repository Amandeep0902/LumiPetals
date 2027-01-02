const {test}=require('node:test');
const assert=require('node:assert/strict');
const {invitation,guestLinks}=require('./invitation.cjs');
const {render}=require('./poster.cjs');
const {loadImage}=require('@napi-rs/canvas');

const card=invitation({key:'dino',lang:'en',years:'5',person:'Aarav',day:'2027-07-21',hour:'15:00',
  venue:'Lotus Gardens',message:'Join the parade!',palette:'original',lettering:'classic',
  paper:'#fffdfa',ink:'#421d31',gold:'#a56530'});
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

test('UPI proof, staff approval, delivery and guest links cannot substitute for each other',async t=>{
  const checkout=require('../api/celebrations.js');
  const old={...process.env};
  t.after(()=>{
    for (const key of ['LUMI_INVITE_SECRET','LUMI_STUDIO_PASSWORD']){
      if(old[key]===undefined)delete process.env[key];else process.env[key]=old[key];
    }
  });
  const password='example-studio-password-for-testing';
  const utr='123456789012';
  process.env.LUMI_INVITE_SECRET='test-only-invitation-secret-32-characters';
  delete process.env.LUMI_STUDIO_PASSWORD;
  const send=async body=>{
    const res={setHeader(){},status(code){this.code=code;return this;},json(data){this.body=data;}};
    await checkout({method:'POST',headers:{'content-type':'application/json'},body},res);
    return res;
  };
  assert.equal((await send({action:'create',card})).code,503);
  process.env.LUMI_STUDIO_PASSWORD=password;
  const proof=await send({action:'preview',card});
  assert.equal(proof.body.enabled,true);
  assert.equal(proof.body.token,undefined);
  const order=(await send({action:'create',card})).body;
  assert.equal((await send({action:'submit',token:order.token,utr:'12'})).code,400);
  const {token}=(await send({action:'submit',token:order.token,utr})).body;
  assert(!token.includes(utr));
  for(const invalid of [order.token,token]){
    assert.equal((await send({action:'redeem',token:invalid})).code,404);
    assert.equal((await send({action:'guest',token:invalid})).code,404);
  }
  assert.equal((await send({action:'inspect',token})).code,403);
  assert.equal((await send({action:'inspect',token,password})).body.utr,utr);
  const approve={action:'approve',token,utr,amount:9900,confirmed:true,password};
  for(const edit of [{password:'wrong'},{confirmed:false},{utr:'111111111111'},{amount:1},{token:order.token}])
    assert((await send({...approve,...edit})).code>=400);
  const release=await send(approve);
  assert.equal(release.code,200);
  assert.equal((await send({action:'guest',token:release.body.token})).code,404);
  const paid=await send({action:'redeem',token:release.body.token,card:{...card,person:'Other'}});
  assert.equal(paid.code,200);
  assert.equal(paid.body.id,order.id);
  assert.equal((await send({action:'redeem',token:paid.body.token})).code,404);
  assert.equal((await loadImage(Buffer.from(paid.body.image,'base64'))).width,1620);
  assert.deepEqual((await send({action:'guest',token:paid.body.token})).body.card,card);
});
