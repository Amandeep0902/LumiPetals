# Lumipetals Razorpay setup

The website and a separate payment server are deployed. Manual UPI QR payments are available. Automated payments remain disabled until your Razorpay credentials are added. WhatsApp uses +91 87228 90691, with Instagram also available.

## Where credentials belong

Add the following two names as secret production environment variables on the **Lumipetals Payments** backend Site.

| Variable | Your value |
| --- | --- |
| RAZORPAY_KEY_ID | Your Razorpay Key ID |
| RAZORPAY_KEY_SECRET | Your matching Razorpay Key Secret |

Backend project ID is appgprj_6b1e438ed50c819187138a612a317a00.
Backend origin is https://lumipetals-payments-27.graciousechidna32.chatgpt.site.
Configure these through the Sites production environment-variable tools, marking both values as secrets, then redeploy that backend. The existing frontend does not need the keys. The configured origin is the existing public Lumipetals website.

The local development example is payments-api/.dev.vars.example. Copy it to an untracked .dev.vars only for local Worker development. This local file does not configure the deployed Sites backend.

Never put the secret in index.html, payments.js, GitHub, .openai/hosting.json, or a browser form. No key values have been saved in this package.

## Activation sequence

1. Obtain a matching Test Mode Key ID and Key Secret from Razorpay's API key settings.
2. Set the two backend production environment variables through Sites, with is_secret=true.
3. Redeploy Lumipetals Payments. GET /config should report enabled=true and mode=test.
4. Select a template on the public website and click its choose/personalise button. Review the amount, enter name and email, accept the digital-service acknowledgement and click Pay.
5. Complete a Razorpay test payment and verify the return page says Test payment verified. Also check a failed or cancelled checkout.
6. When ready to charge customers, configure the matching Live Mode keys and redeploy. Confirm automatic payment capture in Razorpay. Test the complete live flow using an owner-authorised payment.

Current fixed checkout prices are wedding website ₹599, card ₹199, standard single poster ₹99, social post ₹199, wedding suite ₹999, and standard video/GIF ₹79. Additional work is quoted separately. Custom graphics retain quote-based ordering because no fixed price was provided.

## What the integration does

The browser submits the service and design IDs, buyer name, email and a brief. The server validates the IDs against the catalogue and determines the price itself. It creates a full-payment Razorpay Payment Link valid for one hour and redirects the customer to the returned HTTPS checkout URL.

Razorpay holds the payment link, customer details, short brief and template metadata in your Razorpay account. Payment confirmation is checked using the callback HMAC signature, the Payment Links API and Payments API, including currency, price, matching order and captured status. The website never treats a redirect alone as payment success.

The confirmation page provides the payment reference and links to WhatsApp and Instagram. Personalised designs are fulfilled manually after discussing the brief and delivery date. There is no instant download, automatic design delivery, merchant order dashboard, or webhook-based fulfilment in this version.

If a customer closes the page or the return verification fails, reconcile in the Razorpay dashboard using the payment reference before asking them to pay again. The supplied backend does not maintain a separate database.

## Testing completed

Mocked API tests cover six server-side prices, amount tampering, invalid collection selections, missing credentials, disallowed origins, forged signatures, pending versus captured payments and mismatched orders. No real payment was attempted because credentials were not supplied.

## Source package

website/ contains the static website. payments-api/ contains the Worker source, fixed catalogue, build script and tests. Run node build.cjs followed by node test.cjs inside payments-api/ with a modern Node runtime.

The payment server and frontend are separate Sites. A frontend deployed to another hostname needs the backend STOREFRONT_ORIGIN environment variable updated to that exact origin and the return-page assets copied there. Rebuild the server after catalogue or price changes.
