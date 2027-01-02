const {createHmac, timingSafeEqual, randomBytes} = require('node:crypto');

const amount = 4900;
const currency = 'INR';
const fail = (message, status=400) => { throw Object.assign(new Error(message), {status}); };
const sign = (secret, data) => createHmac('sha256',secret).update(data).digest('hex');
const matches = (expected, actual) => typeof actual === 'string' &&
  /^[a-f0-9]{64}$/.test(actual) && timingSafeEqual(Buffer.from(expected),Buffer.from(actual));

function gateway(env, request=fetch) {
  const id = env.RAZORPAY_KEY_ID?.trim();
  const secret = env.RAZORPAY_KEY_SECRET?.trim();
  const enabled = !!secret && /^rzp_(live|test)_[A-Za-z0-9]+$/.test(id);
  const test = enabled && id.startsWith('rzp_test_');
  const config = {enabled, test, amount, currency};

  async function call(path, data) {
    const response = await request('https://api.razorpay.com/v1/'+path, {
      method:data?'POST':'GET',
      headers:{Authorization:'Basic '+Buffer.from(id+':'+secret).toString('base64'), 'Content-Type':'application/json'},
      body:data ? JSON.stringify(data) : undefined,
      signal:AbortSignal.timeout(9000)
    });
    if (!response.ok) fail('Razorpay is unavailable. Please retry shortly.',502);
    return response.json();
  }

  // Only the digest goes to Razorpay. No names, messages or venues in order notes.
  const fingerprint = card => sign(secret, 'celebration-v1|'+JSON.stringify(card));
  const ticket = (order, hash) => sign(secret, ['receipt-v1',id,order,amount,currency,hash].join('|'));

  async function create(card) {
    if (!enabled) fail('Checkout is currently unavailable.',503);
    const hash = fingerprint(card);
    const order = await call('orders', {
      amount,currency,receipt:'lp_'+randomBytes(12).toString('hex'),
      notes:{product:card.product, design:card.key, invitation:hash}
    });
    if (!/^order_[a-zA-Z0-9]+$/.test(order.id) || order.amount!==amount || order.currency!==currency)
      fail('Razorpay could not confirm the order.',502);
    return {id:order.id, ticket:ticket(order.id,hash), key:id, ...config};
  }

  async function verify(card, order, result) {
    if (!enabled) fail('Checkout is currently unavailable.',503);
    if (!order || typeof order.id!=='string' || !/^order_[A-Za-z0-9]+$/.test(order.id) ||
        !matches(ticket(order.id,fingerprint(card)),order.ticket))
      fail('This order does not match the invitation.',403);

    let payment;
    if (result) {
      const {razorpay_payment_id:pid,razorpay_order_id:oid,razorpay_signature:sig}=result;
      if (oid!==order.id || typeof pid!=='string' || !/^pay_[a-zA-Z0-9]+$/.test(pid) ||
          !matches(sign(secret,order.id+'|'+pid),sig)) fail('Payment signature could not be verified.',403);
      payment = await call('payments/'+pid);
      if (payment.id!==pid) fail('Payment reference mismatch.',403);
    } else {
      // A closed tab or interrupted UPI return may lose the checkout callback.
      // Recover only from Razorpay's authenticated record of this signed order.
      const {items} = await call('orders/'+order.id+'/payments');
      payment = items?.find(p=>p.status==='captured' && p.order_id===order.id);
      if (!payment) fail('Payment has not been confirmed. If debited, check again before paying.',409);
    }
    if (payment.order_id!==order.id || payment.amount!==amount || payment.currency!==currency ||
        payment.amount_refunded!==0 || payment.refund_status || payment.status==='refunded')
      fail('This payment is not valid for this order. Contact the studio.',403);
    if (payment.status!=='captured' || payment.captured!==true)
      fail('Waiting for payment confirmation. Please check again without paying twice.',409);
    return payment.id;
  }
  return {config,create,verify};
}

module.exports = {gateway,fail};
