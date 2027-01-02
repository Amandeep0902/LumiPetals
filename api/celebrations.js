const {manualOrders,fail} = require('../payments-api/celebration.cjs');
const {invitation,guestLinks,sealedLinks} = require('../payments-api/invitation.cjs');
const {render} = require('../payments-api/poster.cjs');

module.exports = async function checkout(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  try {
    if (req.method!=='POST') fail('Use POST.',405);
    if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) fail('Expected JSON.',415);
    if (req.headers.origin && !['http://'+req.headers.host,'https://'+req.headers.host].includes(req.headers.origin))
      fail('Open checkout on the studio website.',403);
    if (JSON.stringify(req.body||{}).length>6500) fail('Request too large.',413);
    const {action,card:data,token}=req.body||{};
    const secret=process.env.LUMI_INVITE_SECRET;
    const links=guestLinks(secret);
    const orders=manualOrders(process.env,sealedLinks);
    if(action==='guest')return res.status(200).json({card:links.open(token)});
    if(action==='preview'){
      const image=await render(invitation(data),true);
      return res.status(200).json({enabled:orders.enabled,image:image.toString('base64')});
    }
    if(action==='create')return res.status(200).json(orders.create(invitation(data)));
    if(action==='submit')return res.status(200).json(orders.submit(token,req.body.utr));
    if(action==='inspect'||action==='approve'){
      const record=orders.inspect(token,req.body.password);
      if(action==='approve'){
        return res.status(200).json(orders.approve(record,req.body));
      }
      const image=await render(record.card,true);
      return res.status(200).json({id:record.id,utr:record.utr,design:record.card.key,image:image.toString('base64')});
    }
    if(action!=='redeem')fail('Unknown checkout action.');
    const {card,id}=orders.redeem(token);
    const image=await render(card,false);
    return res.status(200).json({id,key:card.key,lang:card.lang,token:links.publish(card),image:image.toString('base64')});
  } catch (err) {
    const known=Number.isInteger(err.status) && err.status>=400 && err.status<=599;
    res.status(known ? err.status : 500).json({error:known?err.message:'The service is temporarily unavailable. Please retry.'});
  }
};
