# LumiPetals checkout

Vercel serves www.lumipetals.com and /api/payments/{config,create,verify}.
In the Vercel project that owns this domain, open Settings → Environment Variables.
Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET as sensitive server variables for Production and redeploy.
Use matching test credentials on a controlled deployment before enabling live checkout.
Do not commit credentials. Without keys the site offers manual QR payment.
Confirm receipt in Razorpay before delivering any order.

Run the local tests from this directory with `node build.cjs && node test.cjs`.
