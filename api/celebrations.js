const {gateway,fail} = require('../payments-api/celebration.cjs');
const {invitation,guestLinks} = require('../payments-api/invitation.cjs');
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
    const {action,card:data,order,result,token}=req.body||{};
    const links=guestLinks(process.env.LUMI_INVITE_SECRET);
    if (action==='guest') return res.status(200).json({card:links.open(token)});

    const pay=gateway(process.env);
    const prod=process.env.VERCEL_ENV==='production';
    const enabled=pay.config.enabled && links.enabled && (prod ? !pay.config.test : pay.config.test);
    const card=invitation(data);
    if (action==='preview') {
      const image=await render(card,true);
      return res.status(200).json({...pay.config,enabled,image:image.toString('base64')});
    }
    if (!enabled) fail('Online payments are unavailable. Please try later.',503);
    if (action==='create') return res.status(200).json(await pay.create(card));
    if (action!=='redeem') fail('Unknown checkout action.');
    const payment=await pay.verify(card,order,result);
    const image=await render(card,false);
    return res.status(200).json({payment,token:links.publish(card),image:image.toString('base64')});
  } catch (err) {
    const known=Number.isInteger(err.status) && err.status>=400 && err.status<=599;
    res.status(known ? err.status : 500).json({error:known?err.message:'The service is temporarily unavailable. Please retry.'});
  }
};
