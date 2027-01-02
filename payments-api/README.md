# LumiPetals checkout

## Birthday and baby shower bundle

Customers buy a 1620 × 2592 JPG poster and a private 3D guest website together for ₹99. They scan the existing Amandeep Nayak UPI QR or save it to their phone, enter ₹99 and send a verification request on WhatsApp. The studio checks each payment manually. Wedding enquiries stay on WhatsApp.

Use Node 22. At the repo root, run `npm ci`, `npm test` and `npm start` to preview the editor. A plain static server cannot render or release an invitation. For a configured local checkout use `node --env-file=/path/to/private.env tools/preview.cjs`. Keep the file outside the site directory. The QR accepts real payments even on localhost. Review, delivery and guest links created on localhost open on that computer only.

## Activation

Configure two separate secrets in Vercel and redeploy. Use different values for preview and production. Never put the secrets in GitHub, chat, the WhatsApp draft or a URL.

- `LUMI_INVITE_SECRET` encrypts pending orders, reviews, deliveries and guest links. Generate 32 random bytes using a password manager or `openssl rand -hex 32`. Back up the production value securely. Replacing it invalidates existing links.
- `LUMI_STUDIO_PASSWORD` authenticates the operator. Generate a unique password of at least 20 characters in a password manager. Use the password only on the studio verification page. It can be changed independently of published links.

Checkout stays disabled until both values are set. The QR flow requires no Razorpay API keys. Confirm that `razorpay.png` still belongs to the receiving account, scans correctly and accepts ₹99 before launch. The code is real even on preview deployments. Do not make a payment while testing the interface.

## Manual review

1. Open the review URL from the customer's WhatsApp message. Check the hostname is your own LumiPetals domain before entering the studio password. The review path is `/celebrations/verify.html`.
2. Compare the order and reference with a successful ₹99 credit in the receiving account. Never approve from a screenshot or customer statement alone.
3. Check your shared order register for an unused transaction reference. Record the credit, reference and order ID before issuing the link. The app has no central transaction database and cannot detect duplicates across separate orders. For a repeat request for the same paid order, resend the original delivery link.
4. Enter the actual reference from the payment record and approve. Copy the returned delivery message into the original customer chat. The customer opens the delivery link to download their poster and copy the separate guest URL. No messages are sent automatically.

The editor remembers up to 12 orders on the same browser for 30 days. Customers who close the payment screen can resume the order and re-enter their reference. The console never needs the customer's PIN, OTP or bank login.

## Legacy payment links

The existing `/api/payments/verify` route handles old payment links. Its create route remains disabled.

Run the legacy payment tests from this directory with `node build.cjs && node test.cjs`.
