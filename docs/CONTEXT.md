# AfiliGo product and engineering context

## Product direction

The first experiment connected developers to paid beta testers. Testing is a brief phase for many apps. AfiliGo focuses on the ongoing problem of acquiring paying customers. The earlier Relay name appears in the design archive. Use AfiliGo for current work.

Start with independent subscription apps. An app owner should be able to set an acquisition limit, publish clear terms and see which creators bring paying subscribers. Rocco is the primary developer example. All figures, people and standings are illustrative.

## Current scope

Launch with affiliate commissions on paid subscriptions only. Earlier concepts explored paid submissions, licensing, challenges and recurring rewards. Those are archived. The retained creative library offers promotional materials for affiliate links.

1. Start with the Creator or Developer choice. The demo lets one person switch perspectives. Production accounts need separate permissions.
2. Creator connects a sample social profile and sends a short pitch. A connected account establishes channel access only. It does not prove identity.
3. The app reviews the public profile and application. A decline includes feedback and permits reapplication. An invitation to apply does not unlock links. Approval is per app, so replacing the terms of a campaign for the same app retains the relationship.
4. Approved creators can issue tracked links. Only approved apps with active links can appear in the combined profile and storefront. Developer review uses the same public profile.
5. A sale creates pending creator earnings and developer spend. The example marketplace rate is 20% of commission and the direct rate is 5%. For a $15 commission that costs the developer $18 or $15.75 respectively. Refund and settlement actions are simulated. Alerts include decisions and sales. A sample notification never credits money.

Free entry, Pro pricing, managed recruitment and the two fee rates are hypotheses. Test creator activation, time to approval, first earnings, developer acquisition cost after refunds and repeat funding before adding other revenue models.

## Implementation

Edit src and assets, run the build and check in index.html. Scripts share one classic scope in the order specified by build.py. The active route order lives in src/affiliate.js. IDs remain stable across the archive and current UI, so gaps are intentional.

| Area | Source |
| --- | --- |
| Public site, calculator, entry routing and return navigation | landing.html, landing.css, routes.js |
| Role choice, application decisions, public profile, alerts and funding | affiliate.js |
| Layout, navigation, persistence and motion | page.html, styles.css, state.js, ui.js, motion.js |
| Creator discovery, onboarding, brand assets and links | creator.js, discovery.js, marketplace.js |
| Developer workspace, pricing, invitations and commissions | developer.js, campaigns.js, ledger.js |
| Simulated Claude, ChatGPT and MCP setup | assistant.js, agent.js |

State persists under afiligoAffiliate1 in local storage. The single demo inbox simulates decisions by different app owners. The + Sale simulator uses Rocco. Storefront URLs, social verification, assistant tools and payouts are local examples. Keep the interface built from HTML controls and preserve spring transitions, reduced motion and sound controls.

## First production milestone

Build one end-to-end Rocco referral using a real developer account, a verified creator and a sandbox purchase. Assign a unique referral, validate a subscription event on the server, prevent duplicate credits and test a refund before building more campaign types. Store the agreed fee and reward terms with each event.

Replace browser balances with a server-side ledger, atomic funding reservations and auditable dispute decisions. Include access controls, consent, content rights, disclosure, payout eligibility and age requirements in the pilot. Introduce hosted storefronts, real social authorization, payout providers and scoped MCP tools only after the transaction path is reliable. Keep real keys, personal data and live funds out of this public demo.

## Landing integration

The root document includes both interfaces. The hash router switches the active stylesheets and hides the inactive view. The two roles share state in one document and the same browser storage. The calculator updates only the draft, and asks before replacing a different saved commission or fee source. Normal screen transitions replace the hash with the active role to keep browser history separate from in-app Back. Static hosting only needs index.html.
