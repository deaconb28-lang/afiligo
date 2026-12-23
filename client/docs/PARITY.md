# Parity checklist

All 42 reference screens, their routes and what tests them. Every screen is also:

- rendered through React Native's iOS and Android code by `tests/native.test.tsx`
- opened in Chromium at 390, 768 and 1440 px by the `routes` scenarios in `tests/e2e/check.py`, which fail on overflow, clipped controls or console errors

The last column lists the end-to-end scenarios that also use the screen's controls.

## Role choice and creator onboarding

| ID | Screen | Route | Used in |
| --- | --- | --- | --- |
| 32 | Role picker | `/demo` | first sale |
| 1 | Welcome | `/creator/welcome` | first sale |
| 2 | Interests | `/creator/interests` | first sale |
| 3 | Social profile | `/creator/connect` | first sale |
| 4 | Permissions | `/creator/permissions` | first sale |
| 5 | Connected | `/creator/connected` | first sale |

## Discover and apply

| ID | Screen | Route | Used in |
| --- | --- | --- | --- |
| 6 | Discover | `/creator/discover` | first sale |
| 7 | Campaign details | `/creator/app/[id]` | first sale |
| 39 | App reputation | `/creator/app/[id]/trust` | Rendering checks only |
| 33 | My campaigns | `/creator/campaigns` | Rendering checks only |

## Share and promote

| ID | Screen | Route | Used in |
| --- | --- | --- | --- |
| 8 | Create link | `/creator/app/[id]/link` | first sale |
| 9 | Share link | `/creator/links/[id]/ready` | first sale |
| 13 | My links | `/creator/links` | first sale |
| 14 | Link insights | `/creator/links/[id]` | Rendering checks only |
| 10 | Brand assets | `/creator/app/[id]/assets` | Rendering checks only |
| 11 | Preview | `/creator/app/[id]/asset/[n]` | Rendering checks only |
| 12 | Captions | `/creator/app/[id]/caption` | Rendering checks only |

## Creator identity and earnings

| ID | Screen | Route | Used in |
| --- | --- | --- | --- |
| 18 | Profile and storefront | `/creator/profile` | first sale |
| 48 | Public profile | `/creator/public` | two-sided flow |
| 35 | Settings | `/creator/settings` | Rendering checks only |
| 15 | Alerts | `/creator/alerts` | first sale |
| 17 | Earnings | `/creator/earnings` | first sale |
| 19 | Cash-out | `/creator/cash-out` | first sale |
| 20 | Transfer receipt | `/creator/receipt` | first sale |

## Developer setup

| ID | Screen | Route | Used in |
| --- | --- | --- | --- |
| 21 | Connect app | `/developer/connect` | first sale |
| 22 | Billing | `/developer/settings` | Rendering checks only |
| 44 | Plans and fees | `/developer/plans` | Rendering checks only |
| 41 | Guided setup | `/developer/campaigns/plan` | two-sided flow |
| 23 | Campaign builder | `/developer/campaigns/new` | first sale |
| 24 | Upload assets | `/developer/library` | Rendering checks only |
| 26 | Campaigns | `/developer/campaigns` | first sale |

## Developer operations

| ID | Screen | Route | Used in |
| --- | --- | --- | --- |
| 43 | Recruit | `/developer/creators/find` | Rendering checks only |
| 42 | Applications | `/developer/applications` | first sale |
| 27 | Creators | `/developer/creators` | Rendering checks only |
| 25 | Overview | `/developer/overview` | Rendering checks only |
| 47 | Insights | `/developer/insights` | Rendering checks only |
| 46 | Funding and disputes | `/developer/funding` | first sale |
| 28 | Payouts | `/developer/payouts` | two-sided flow |

## Assistant demos

| ID | Screen | Route | Used in |
| --- | --- | --- | --- |
| 45 | AI and API | `/developer/ai` | Rendering checks only |
| 29 | Connect assistant | `/developer/assistant` | two-sided flow |
| 30 | Claude | `/developer/assistant/claude` | Rendering checks only |
| 31 | ChatGPT | `/developer/assistant/chatgpt` | two-sided flow |

## Also covered

| Item | Where | Test |
| --- | --- | --- |
| Landing page and calculator | `/` | `landing 1440`, `landing 390` |
| Old fragments `#creator #developer #demo #fees #draft #alerts #assistant` | `src/screens/landing.tsx` | `fragments` |
| Decline with feedback, reapply, approve | `/developer/applications`, `/creator/alerts` | `first sale` |
| Sale receipt, refund, settlement, reset | dialogs in `src/lib/actions.tsx` | `two-sided flow`, `tests/model.test.ts` |
| Notification preview never changes a balance; mute persists | `/creator/alerts` | `two-sided flow` |
| Splash, transitions, confetti, reduced motion | `src/ui` | `motion` |
| How to earn guide | `src/ui/earn-guide.tsx`, opened from connected, campaign details, link ready and captions | `earn guide` |
| Scripts and earnings calculator | `src/ui/creator-kit.tsx`, opened from campaign details, link ready and captions | `creator kit` |
| Expired attribution, self-referral, repeat transactions, low budget, disputes | `src/lib/model.ts` | `tests/model.test.ts` |
| Simulated iPhone on wide windows | `src/ui/device.tsx` | `iphone frame` |
| Shared marketplace on two accounts (new, not in the prototype) | `/live`, `/r/[code]`, `supabase/migrations` | `shared marketplace`, `tests/market` |

## Differences from the prototype

- Wide windows show creator screens in an iPhone frame at iOS proportions instead of the prototype's 480 × 1000 board.
- The Zoom and Hints footer and the left swipe between screens are gone. They were presentation aids for the prototype.
- 3D icons from the added artwork replace some line icons on alerts, earnings, cash-out, plans and dialogs.
- The developer dashboard fills the window instead of scaling a fixed board, and becomes one column with a drawer on phones.
- **Reset** also offers an empty workspace for the first-sale walkthrough.
