# AfiliGo Pro

The developer offer is ten matched affiliate introductions per paid month, $99 for the first month and $149 per month after that. Free remains available. Matches are opted-in candidates, not guaranteed posts, revenue or accepted invitations. Pilot checkout is disabled until ten developer-approved creators have opted in.

## Try it

- Open the landing page, then Pricing → Estimate your return, or Developer → Plans & fees. The standalone demo supports #pro. The Expo route is /developer/plans.
- Compare introductory and renewal pricing, edit the revenue per sale, and change participation and sales. The estimate subtracts the monthly plan, creator commission and 20% marketplace fee on that commission. It excludes taxes, store fees, refunds and operating costs. The $59.99 example uses five posting affiliates and two qualifying sales each. No forecast is a performance claim.
- Enter an audience and choose a preferred channel. AfiliGo uses a local relevance model with topic synonyms and inverse-document-frequency weighted cosine similarity. With a preferred channel, topic fit accounts for 70% and channel fit for 30%. Reasons are shared terms. This is not an LLM. The demo previews three synthetic profiles and shows ten after activation. Demo invitations stay local.
- In the private Rocco pilot, approved creators can opt into matching, edit their audience, accept or decline and leave matching. The owner can save targeting and invite matched creators. Pending and accepted introductions keep their slot when the brief changes. Declines free a slot. The Stripe billing period resets the list. A returning creator may qualify again. The pilot uses its own web screens and real database, separate from Expo demo state.

## Sandbox configuration

Follow [pilot setup](../pilot/README.md). In the pilot server environment set STRIPE_PRO_CUSTOMER to a dedicated test customer for the one developer, STRIPE_PRO_PRICE to an active $149 monthly USD test price, and STRIPE_PRO_COUPON to a $50 USD coupon with duration once. Use a fresh dedicated price, no trials or other discounts. Enable cancellation in the Stripe test billing portal. Keep Stripe secrets server-side. Checkout uses Stripe test mode and the server reads the subscription directly. Pro billing does not generate Rocco affiliate credits. Test cancellation, reactivation, discounts and renewals with hosted sandbox credentials before launch. Check inventory at renewal and manage any shortfall manually.

## Engineering

Run node --test from pilot/ after npm ci. Run python build.py at the root and python tests/pro.py with Playwright. Pass --expo to also test the exported Expo site. The Expo branch adds Skia on iOS and Android, SVG on web, and Reanimated transitions that respect reduced motion. Run npm ci in client/ and rebuild native clients after adding Skia. Use npm run typecheck and npm test -- --runInBand. The Jest canvas is a mock. Review chart, haptics, backgrounding and motion on a physical device before distribution.

The standalone build embeds pilot/pro-core.cjs. Keep client/src/lib/pro-core.js identical for Metro. The pilot and the walkthrough do not share credentials, activation or financial data.
