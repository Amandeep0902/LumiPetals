const {randomBytes, createHash, timingSafeEqual} = require('node:crypto');

const fail = (message,status=400)=>{throw Object.assign(new Error(message),{status});};
const digest=value=>createHash('sha256').update(value).digest();
function reference(value){
  if(typeof value!=='string'||!/^[A-Za-z0-9-]{8,35}$/.test(value.trim()))
    fail('Enter the UPI transaction reference from your payment receipt.');
  return value.trim().toUpperCase();
}

function manualOrders(env,sealedLinks){
  const secret=env.LUMI_INVITE_SECRET;
  const password=env.LUMI_STUDIO_PASSWORD?.trim();
  const pending=sealedLinks(secret,'pending-order-v1');
  const submitted=sealedLinks(secret,'manual-review-v1');
  const delivery=sealedLinks(secret,'approved-delivery-v1');
  const enabled=Boolean(pending.enabled && password?.length>=20 && password!==secret.trim());

  function ready(){
    if(!enabled)fail('Orders are unavailable until studio verification is configured.',503);
  }
  function create(card){
    ready();
    const id='LP-'+randomBytes(6).toString('hex').toUpperCase();
    return {id,token:pending.publish({card,id})};
  }
  function submit(token,utr){
    ready();
    const order=pending.open(token);
    return {id:order.id,token:submitted.publish({...order,utr:reference(utr)})};
  }
  function inspect(token,provided){
    ready();
    if(typeof provided!=='string'||!timingSafeEqual(digest(password),digest(provided)))
      fail('Studio access required.',403);
    return submitted.open(token);
  }
  function approve(record,body){
    if(body.confirmed!==true||body.amount!==9900||reference(body.utr)!==record.utr)
      fail('Confirm the ₹99 credit and re-enter the matching reference from your payment records.');
    // Never include the UPI reference or the operator password in either customer link.
    const {id,card}=record;
    return {id,token:delivery.publish({id,card})};
  }
  return {enabled,create,submit,inspect,approve,redeem:delivery.open};
}
module.exports = {manualOrders,fail};
