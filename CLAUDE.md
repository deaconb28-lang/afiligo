# AfiliGo | Claude Code handoff

## Your assignment

Build AfiliGo in **React Native with Expo, TypeScript and Expo Router**. Implement the working app in this repository. Start by inspecting the current code and running the reference demo. Give me a short plan, then proceed through implementation, testing and documentation in this session. A plan alone is incomplete.

Repository — https://github.com/deaconb28-lang/afiligo

Reference commit — `bc7e41a0cb4639fcd6be9668efa95944cbf1bb44`. Work from the current checkout. Preserve subsequent changes and unrelated work. The reference commit identifies the integrated 42-screen prototype.

Deliver one Expo project with three experiences.

- **Creators** get a native, mobile-first iOS and Android app. Also support a narrow browser.
- **Developers** get a desktop-first dashboard on Expo Web. Keep the developer role usable on phones with adaptive navigation, stacked panels and readable tables.
- **Public visitors** get the responsive marketing homepage at the web root. Native cold start shows the branded splash, then the role picker for a new user. Returning users resume their appropriate workspace.

Build actual components, inputs, lists, dialogs, navigation and animations. A WebView, iframe, screenshot with hotspots, or link back to the HTML demo does not satisfy this assignment. Use screenshots only for visual comparison. Reuse the original assets.

## Get oriented

Read `README.md`, `docs/CONTEXT.md`, `brand/README.md`, `tests/README.md` and any applicable repo instructions. Inspect git status before changing files. Keep the original prototype runnable while you build the Expo project in `apps/afiligo/`. If the current branch already has an Expo project, extend that instead of creating another one.

Run the reference from the repository root. Use a virtual environment for Python dependencies if needed.

```sh
python3 build.py
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/ and use both roles. In a second terminal run the baseline tests.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/check.py
python3 tests/landing.py
```

`index.html` is generated. The editable reference lives in `src/`. Its scripts share a browser scope in the order defined in `build.py`. Port their behavior into typed modules. Keep generated output, credentials and local environment files out of the new source tree.

| Reference | What to inspect |
| --- | --- |
| `src/landing.html`, `src/landing.css`, `src/routes.js` | Homepage, CTA destinations, calculator, Home and browser history |
| `src/affiliate.js` | Active screen list, approvals, storefront, role picker, notifications |
| `src/creator.js`, `src/discovery.js`, `src/marketplace.js` | Creator onboarding, rankings, campaigns, links, assets, earnings |
| `src/developer.js`, `src/campaigns.js` | Setup, budgets, approvals, analytics, fees |
| `src/state.js`, `src/ledger.js` | Demo fixtures, commission rules, refunds and settlement |
| `src/assistant.js`, `src/agent.js` | Claude, ChatGPT and MCP demonstrations |
| `src/styles.css`, `src/ui.js`, `src/motion.js` | Layout, tokens, transitions and feedback |
| `brand/`, `assets/`, `design/Reference/` | Current identity, artwork, icons, fonts and comparison boards |

Use the running prototype as the visual and behavioral reference. The archive includes earlier names and abandoned ideas. Keep the current affiliate-only direction.

## Architecture and build choices

- Inspect the installed environment and use a stable Expo SDK with compatible dependencies. Use the repository’s package manager and commit the lockfile. Use Expo’s dependency installer for SDK-coupled libraries. Document any development-build requirements.
- Use Expo Router route groups for public pages, onboarding, creator, developer and assistant screens. Share business logic and design tokens across platforms. Use platform-specific components where behavior genuinely differs.
- Use typed shared state with a persistence adapter for native and web. Keep storage versioned, handle hydration before choosing the first route, and separate seed data from user changes. Both roles in one demo installation must see the same applications, decisions, links, sales and balances. Cross-device sync is outside this local milestone.
- Model app ownership, applications, approval status, campaigns, link attribution, fee source, commission events, refunds, disputes and transfers explicitly. Store USD as integer cents. Derive totals from events. Protect against double taps and replayed sale, refund, release or transfer actions.
- Use React Native primitives, safe areas, keyboard-aware forms and accessible touch controls. Use Expo-compatible image, font, SVG, audio and animation packages. Convert the existing Inter and Inter Tight web fonts to supported native font assets or bundle equivalent licensed native files. Retain notices. Use the link-and-spark icon and matching splash assets.
- Keep demo services behind interfaces so real authorization, subscription tracking and payouts can replace them later. No real accounts, outbound posts, credentials, charges, transfers or live AI calls are needed. Clearly label demo actions.
- Keep the desktop demo toolbar and screen selector out of the normal native UI. Provide a reachable demo menu for role switching, sale simulation, advancing time and reset. Make the complete demo possible on a single phone.

## Visual direction

Preserve AfiliGo’s white surfaces, near-black ink #090A09, electric lime #C1FB47, heavy Inter Tight headlines, Inter body text, rounded cards, dimensional art and generous spacing. Reuse the current link-and-spark symbol. The old slashed A and Relay designs are retired.

Recreate the animated splash, spring transitions, press feedback, count-up balances, progress bars, chart reveals, approval celebrations and transfer confirmation. Give new commissions the optional “Ch-ching!” sound and light haptic feedback. Respect reduced motion and mute preferences. Previewing a notification must never change a balance.

Size screens for real viewports. Avoid desktop-scaled phone canvases and tiny dashboards on mobile. Handle safe areas, scroll overflow, keyboard, focus states, navigation history and large text. Check the final onboarding screen so the notification control remains reachable.

## Screen coverage

Create a parity checklist mapping each reference ID to an Expo route or component and a test. The 42 active IDs are below. Gaps are intentional. The 54 reference images include several states of the same screen.

| Flow | Reference IDs in journey order |
| --- | --- |
| Role choice and creator onboarding | 32 role picker, 1 welcome, 2 interests, 3 social profile, 4 permissions, 5 connected |
| Discover and apply | 6 discover, 7 campaign details, 39 app reputation, 33 my campaigns |
| Share and promote | 8 create link, 9 share link, 13 my links, 14 link insights, 10 brand assets, 11 preview, 12 captions |
| Creator identity and earnings | 18 combined profile and storefront, 48 public profile, 35 settings, 15 alerts, 17 earnings, 19 cash-out, 20 transfer receipt |
| Developer setup | 21 connect app, 22 billing, 44 plans and fees, 41 guided setup, 23 campaign builder, 24 upload assets, 26 campaigns |
| Developer operations | 43 recruit, 42 applications, 27 creators, 25 overview, 47 insights, 46 funding and disputes, 28 payouts |
| Assistant demos | 45 AI and API, 29 connect assistant, 30 Claude, 31 ChatGPT |

Also implement the landing page, splash, calculator, approval and decline dialogs, reapplication, permission prompts, sale receipt, notification preview, confirmation sheets and empty, loading and error states.

## Product rules

1. Launch with paid subscription referrals only. No Create tab, paid submissions, distribution paths, recurring rewards, challenges, licensing or beta-testing marketplace. The creative library contains promotional assets for approved campaigns.
2. Creator tabs are Discover, Campaigns, Alerts, Earnings and Profile. Reputation, performance and storefront live together. Keep one public profile preview. A connected social channel demonstrates account access only. Retain the manual review alternative.
3. An app owner must approve a creator before that creator can issue a link for that app. An invitation alone grants no link. Guard direct routes, restored state and action handlers. A decline includes feedback and allows reapplication. Existing approval belongs to the app.
4. Developers can set a cap and commission, compare fees, invite creators, review applications, pause or resume and see ledger activity. The public calculator can prefill a draft. Confirm before overwriting a different draft. Only an explicit launch confirmation changes live demo terms.
5. The website’s creator and developer buttons, feature previews and navigation must open the working Expo experiences. Explore Demo opens role choice. The notification preview opens Alerts. Developer entry prioritizes pending applications, then initial setup or the existing dashboard. Preserve Home and browser Back. Support equivalent destinations for the existing fragments `#creator`, `#developer`, `#demo`, `#fees`, `#draft`, `#alerts` and `#assistant`.
6. A valid subscription creates one pending commission. Credit the creator the full reward and charge the developer the reward plus the applicable fee. Snapshot the rate, source, attribution and hold terms. Block unfunded, paused, restricted, duplicate and ineligible events. A refund reverses the corresponding amounts exactly once. Exclude disputed funds from cash-out until resolved.
7. Keep the assistant flows visibly simulated. Preserve read and write permission controls and explicit approval before any campaign change. Do not expose a real MCP endpoint in this milestone.

## First vertical slice and acceptance test

Implement this path before filling out secondary screens. Include a reproducible fresh-start fixture alongside the populated demo account. Use actual UI controls in the end-to-end test.

1. Rocco’s developer configures a $500 budget, $15 subscriber commission, 30-day attribution window and 30-day hold. The example annual plan costs $59.99.
2. Maya connects her demo Instagram profile and applies to Rocco. Before approval, attempt direct link creation and confirm it is blocked.
3. Switch roles, inspect her profile, decline with feedback, reapply, then approve. Return as Maya. Open the alert, generate the link, copy it and add Rocco to her profile.
4. Trigger one eligible marketplace sale. Maya has $15 pending and $0 available. The platform fee is $3. Developer spend is $18 and remaining budget is $482. Another delivery of the same event creates no change.
5. Advance 30 simulated days. Maya now has $15 available. Confirm a single $15 cash-out, show the receipt and verify that the available balance is $0 after restart. The receipt says transfer started.
6. Separately test a direct invitation with the same reward. The 5% fee is $0.75 and the total cost is $15.75. Test refund, dispute, expired attribution, insufficient budget, muted notifications and reset independently.

## Finish and report

- Run type checking, lint, unit tests for the business rules, browser tests for Expo Web and a web export. Run Expo diagnostics. Fix failures and repeat.
- Exercise phone widths around 390 px and desktop widths around 1440 px. Check iOS and Android on available simulators or devices. Report precisely which platforms were actually run. A browser-only check is insufficient evidence of native behavior.
- Compare screenshots of onboarding, Discover, application review, dashboards, earnings and transfer receipt with the reference. Document meaningful differences and missing integrations.
- Update the README with exact install, start, iOS, Android, web, test and reset commands. Include the parity checklist and a short guide to the first-sale demo.
- Leave the existing web prototype intact. Summarize changed files, test results, limitations and the next concrete production step. Keep production deployment, live integrations and money movement separate from this migration.

## Creator education and reserve artwork

Keep How to earn accessible from profile connection, campaign details, the ready link and Caption studio. Explain app approval, recording a product demo, link placement and commission disclosure, holds and reversals. The graphic compares a hypothetical $150 flat UGC deal with $15 per qualifying sale. Always include the zero-sales outcome. Editor invites are separate from audience links. Keep the code empty in src/earn.js and client/src/ui/earn-guide.tsx until the partner supplies one.

Browse [64 optional assets](assets/reserve/README.md) and [the next pilot](docs/PILOT.md). The retired A mark is archival only.

## First-sale pilot

Read [pilot/README.md](pilot/README.md) before changing the pilot. Keep its account, checkout and transfer paths separate from local demo state. Never enable real money from the walkthrough. Keep src/scripts.json and client/src/lib/scripts.json identical. Test creator scripts at phone width with tests/kit.py and the two-role pilot with tests/pilot.py.
