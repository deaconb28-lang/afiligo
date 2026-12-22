# Rocco partner pilot

This is a Stripe **test-mode** web pilot for one developer. It runs separately from the walkthrough and never imports demo balances, clicks or approvals. The Expo role picker opens the hosted pilot if EXPO_PUBLIC_PILOT_URL points to its /pilot page. When this server serves the HTML walkthrough, the role picker also links to /pilot. Standalone index.html stays offline.

## Rehearse locally

Use Node 24. From pilot/ run `npm ci` and `npm test`. With Python Playwright and Chromium installed, run `python ../tests/pilot.py`. The browser test starts a disposable loopback fixture with fake authentication and checkout. Never expose rehearsal.mjs to the internet. The five test creators are synthetic.

## Connect a private test environment

Create a local .env inside pilot/ or set secrets in the hosting environment. Never commit credentials.

```
ORIGIN=https://your-pilot-host.example
PORT=8787
DATABASE=/persistent/afiligo.sqlite
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=sb_publishable_replace
DEVELOPER_ID=replace-with-owner-supabase-user-uuid
STRIPE_KEY=sk_test_replace
STRIPE_WEBHOOK_SECRET=whsec_replace
STRIPE_PRICE=price_replace
```

1. Use Supabase email OTP. Put the numeric {{ .Token }} in the sign-in and confirmation templates. Pre-create and confirm the Rocco owner. Only that user's UUID can approve creators. Only the publishable key can be exposed to the browser. A session expires with its access token. Signing out clears the pilot tab.
2. Use Stripe test mode with US Express Connect enabled, an active annual USD 59.99 recurring price, card checkout and no trial. Point platform events at /stripe and subscribe to checkout.session.completed, checkout.session.async_payment_succeeded, charge.refunded and charge.dispute.created. Use the matching signing secret. Live keys are rejected.
3. Run `node --env-file=.env server.js` behind an HTTPS reverse proxy on the same host. Forward the original Origin, request bytes and Stripe-Signature header. Keep the SQLite volume persistent and private. Use one instance and restrict pilot access and request rates at the proxy, leaving authenticated Stripe deliveries reachable.
4. From /pilot, apply with a creator email and Instagram handle. Review the public profile as the developer in another browser. This is manual review, not OAuth ownership verification. Approve, make two posts, then use the older link in a buyer browser. Previewing the link creates no click. Starting checkout binds a new click to one Stripe session.
5. Confirm a single pending $15 commission against the correct post. Only a verified first paid invoice qualifies, within 24 hours of checkout start. Renewals earn nothing. Matching emails, expired and inactive posts get no credit. Review exceptions in the developer dashboard. A refund of any amount or a dispute reverses the full commission. Dispute wins require manual review.
6. Complete Connect test onboarding. After 30 days the creator may request a transfer. This credits a Stripe connected balance, not a confirmed bank payout. The test suite advances a local clock to check this immediately. For a sending state older than 23 hours, inspect Stripe for the original transfer before reconciling. Never reissue blindly. Investigate any reversal_due entry and replay the signed refund event after resolving provider failures.

## Editor partner

Approved creators can see EDITOR_NAME and EDITOR_CODE or EDITOR_URL (HTTPS) from server configuration. Leave these unset until a partner supplies an approved offer. A possible application is [CapCut's affiliate program](https://www.capcut.com/partners/affiliate-program). Confirm marketplace distribution rights and creator benefits before publishing. An affiliate URL alone does not imply a discount.

Draft for the partner team

> We're piloting AfiliGo with creators making short app demos. Could we offer approved creators an editing trial or referral code in their filming guide? We'd keep your referral separate from their audience links and disclose our commission. Which terms apply to a marketplace placement?

## Boundaries

The checkout demonstrates referral attribution. It does not activate a Rocco account, verify an App Store receipt, or move real funds. Before production, connect subscription entitlements, confirm account ownership and fraud controls, reconcile developer funding, handle provider payout events and obtain a live partner agreement. No outreach is sent by this service.
