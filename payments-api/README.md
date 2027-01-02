# LumiPetals checkout

## Birthday and baby shower bundle

The celebration editor sells a 1620 × 2592 JPG poster and an interactive guest website together for ₹99. Wedding enquiries remain on WhatsApp. The older payment-link verification route stays separate.

Run `npm ci`, `npm test` and `npm start` at the repository root with Node 22. Open [the editor](http://127.0.0.1:8000/celebrations/). A plain static server cannot render posters or verify orders. To run local Razorpay test checkout with a private file outside the site, use `node --env-file=/path/to/private.env tools/preview.cjs`. Use test credentials locally. The studio password from the old manual flow is no longer used.

## Vercel configuration

Set these server variables separately for Preview and Production. Keep them out of the repository, browser code, screenshots and chat.

- `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` must be a matching pair. Use test credentials for preview and live credentials for production.
- `LUMI_INVITE_SECRET` is a separate random secret for guest websites. Generate 32 random bytes with a password manager or `openssl rand -hex 32`. Use separate values in Preview and Production. Back up the production value securely. Replacing it breaks published links.
- Make sure Vercel exposes its system variable `VERCEL_ENV`. Live payments are accepted only when it equals `production`. Missing or mismatched configuration leaves preview available and payments disabled.

Redeploy after changing the variables. Confirm automatic capture in the [Razorpay settings](https://razorpay.com/docs/payments/payments/capture-settings/). An authorised payment awaiting capture does not release an invitation.

Before launch, use [Razorpay test checkout](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/) on a controlled preview. Check poster rendering, cancel checkout, then complete a test payment. Confirm the download and open the guest URL in a separate browser. Reload the original editor and recover the poster through recent orders. Do not share preview URLs with customers.

## Delivery and recovery

`/api/celebrations` creates the order at 9900 paise and binds its signed ticket to the exact invitation content. The browser stores up to 12 orders for recovery for 30 days on this device. After checkout the server verifies the signature and [payment status](https://razorpay.com/docs/api/payments/fetch-with-id/). Recovery uses [payments for the original order](https://razorpay.com/docs/api/orders/fetch-payments/) and the signed ticket. Only captured, unrefunded INR payments for the matching amount and order qualify.

The encrypted guest URL contains a snapshot. Anyone with the URL can open the invitation. No database is needed. Clearing site data removes browser recovery. If a customer loses access, verify the transaction and order reference in Razorpay before offering manual help. Rolling Razorpay credentials invalidates old recovery tickets. Already published guest links use the separate invitation secret.

## Legacy payment links

The existing `/api/payments/verify` route handles old payment links. Its create route remains disabled.

Run the legacy payment tests from this directory with `node build.cjs && node test.cjs`.
