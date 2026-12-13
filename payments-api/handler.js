const worker = require('./worker/payment.js')
module.exports = path => async (req,res)=>{
 const headers = new Headers()
 for(const key of ['origin','content-type']) if(req.headers[key]) headers.set(key,req.headers[key])
 const method=req.method
 const body=method==='POST'?JSON.stringify(req.body??{}):undefined
 const request=new Request('https://www.lumipetals.com/'+path,{headers,method,body})
 const response=await worker.fetch(request,{
  RAZORPAY_KEY_ID:process.env.RAZORPAY_KEY_ID?.trim(),
  RAZORPAY_KEY_SECRET:process.env.RAZORPAY_KEY_SECRET?.trim()
 })
 response.headers.forEach((value,key)=>res.setHeader(key,value))
 res.statusCode=response.status
 res.end(await response.text())
}
