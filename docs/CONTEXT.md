# AfiliGo product and engineering context

## Product direction

The first experiment connected developers to paid beta testers. Testing is a brief phase for many apps. AfiliGo focuses on the ongoing problem of acquiring paying customers. The earlier Relay name appears in the design archive. Use AfiliGo for current work.

Start with independent subscription apps. An app owner should be able to set an acquisition limit, publish clear terms and see which creators bring paying subscribers. A creator should be able to earn from a small audience, original work, or distributing approved assets. Rocco is the working demo campaign. All figures, people and standings are examples.

## Product decisions represented in the demo

- Affiliate starts with campaign discovery and a tracked link. Creator opens the content studio. Distributor starts with existing assets. People can switch paths without losing earnings.
- Connected social profiles represent channel access. A production service still needs identity, account ownership and payout checks. A linked profile alone cannot prove a person is trustworthy.
- Discovery ranks campaigns by beginner outcomes, earnings per click, payout speed or reward. The trust view shows sample size and refunds. Keep new campaigns separate from measured performance.
- Developers can combine subscriptions, original video, qualified views, activation, trial, recurring revenue, licensing and milestone bonuses. Define precisely what qualifies before taking real funds.
- Free entry, $49/month Pro and managed recruitment are hypotheses. Direct referrals cost 5% of creator rewards. Marketplace referrals cost 20%. A $10 marketplace video reserves $12 and credits $10 upon approval. No fee is deducted from the creator reward.
- Charge for successful outcomes and test whether that margin can fund beginner incentives. There is no live subsidy pool. Track time to first earnings, creator retention, acquisition cost after reversals, and repeat funding before expanding.
- Claude and ChatGPT show the intended MCP experience. Review access, inspect app setup, test attribution, draft terms, shortlist creators, then get explicit launch approval. The prototype uses local scripted responses.

## Implementation map

The standalone page is generated. Edit src and assets, run the build and check in index.html. No build-time network access is necessary. Files share a classic script scope and load in the order in build.py.

| Area | Files |
| --- | --- |
| Demo shell, fonts, styling and interactions | page.html, styles.css, motion.js, ui.js |
| Local storage, dialogs, links and initial data | state.js, marketplace.js |
| Creator onboarding, links, profile and earnings | creator.js, discovery.js |
| Scene editor, captions, local media and export | studio.js |
| Developer dashboard, campaign terms and approval queue | developer.js, campaigns.js |
| Reservations, event credits, holds, reversals and renewals | ledger.js |
| Assistant connection, chat and simulated setup | assistant.js, agent.js |

Screens 1–20 cover creator flows, 21–28 developer tools and 29–31 assistant views. Screens 32–40 extend creator features, 41–47 extend developer features and 48 previews the public storefront. Navigation uses numeric IDs. Add screens without renumbering existing routes.

The creator and developer share one in-memory state object persisted under afiligoPlus1. Use the tabs in one page to switch roles. Reset clears demo progress. Uploaded media can be session-only. The studio renders a canvas and uses browser recording for export. Scripts and recommendations are templates. Keep the UI built from real HTML controls. Preserve the white background, black type, lime accent, spring feedback, counters, celebratory motion and reduced-motion preference.

## First production milestone

Build one end-to-end Rocco referral using a real developer account, a verified creator and a sandbox purchase. Assign a unique referral, validate a subscription event on the server, prevent duplicate credits and test a refund before building more campaign types. Store the agreed fee and reward terms with each event.

Replace browser balances with a server-side ledger, atomic funding reservations and auditable dispute decisions. Include access controls, consent, content rights, disclosure, payout eligibility and age requirements in the pilot. Introduce hosted storefronts, real social authorization, payout providers and scoped MCP tools only after the transaction path is reliable. Keep real keys, personal data and live funds out of this public demo.
