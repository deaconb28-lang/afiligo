# AfiliGo app

The AfiliGo prototype rebuilt with React Native, Expo Router and TypeScript. One codebase ships three things:

| Surface | Where | Notes |
| --- | --- | --- |
| Landing page | `/` on the web | Responsive; links into both roles |
| Creator app | `/creator/*`, iOS and Android | Fills a phone. Wide browser windows show it inside a simulated iPhone |
| Developer dashboard | `/developer/*` | Desktop first; one column with a drawer below 860px |

Accounts, payments, integrations and commissions are simulated and stored on the device. The exceptions are the optional shared marketplace and account sync, below.

See [how it is built](docs/ARCHITECTURE.md) and the [42-screen checklist](docs/PARITY.md).

## Start

```bash
npm install
```

| To open | Command |
| --- | --- |
| Expo Go on a phone | `npx expo start --go`, then scan the QR code. Phone and computer need the same network; otherwise add `--tunnel` |
| iOS simulator | `npx expo start --go --ios` (needs Xcode) |
| Android emulator | `npx expo start --go --android` (needs Android Studio) |
| Website | `npm run web` |

Expo Go must support SDK 58.

## First sale, on one device

1. **Reset → Start empty · First sale walkthrough**. The website has Reset in the black bar. On a phone it is in creator **Settings** or the developer menu.
2. As **Developer**, open **Campaigns → New campaign**. Keep $15 and $500, then launch.
3. As **Creator**, finish onboarding, open **Rocco** and apply.
4. As **Developer**, open **Applications** and decline or approve.
5. As **Creator**, open the alert, create the link and copy it.
6. Choose **+ Sale**, or **Simulate activity** on a phone. The creator has $15 pending. The developer has spent $18 and has $482 left.
7. Advance 30 days, then cash out $15.

## Check

```bash
npm run typecheck
npm run lint
npm test           # rules, plus every screen on React Native's iOS and Android code
npm run test:market # shared marketplace rules, on a real Postgres in memory
npm run build      # website in dist/
npm run e2e        # drives dist/ in Chromium; needs Python with Playwright
npx expo-doctor
```

If Playwright has no browser of its own, set `CHROMIUM` to the path of one.

## The simulated iPhone

On a computer, in any window wider than 440px, creator screens and the marketplace sign-in run inside an iPhone 17 Pro frame. The app inside is laid out at the phone's real size, 402 × 874 points with a 62-point top and 34-point bottom safe area, then scaled to fit. Dialogs, toasts and confetti stay inside its screen. It copies layout, not iOS itself: check scrolling feel, haptics, sound and the keyboard on a real iPhone.

## Shared marketplace (optional, beta)

At `/live`, creators and developers sign in to their own accounts and see the same applications, links and sales. It is separate from the demo.

1. Set up Supabase as described under Account sync, and run **both** files in `supabase/migrations/`, oldest first.
2. Set `EXPO_PUBLIC_MARKETPLACE=1` to show its button on the role picker. `/live` works without it.

Sales are **test sales** recorded by the app's owner, and cash-outs are test transfers. No real money moves, social accounts are not verified, and nothing yet reports a real subscription. Links (`/r/<code>`) do count clicks and open the app's website.

## Account sync (optional)

1. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key.
2. Run the files in `supabase/migrations/`, oldest first, in the Supabase SQL editor.
3. In Supabase, set **Authentication → URL Configuration → Site URL** to the website's address.

**Account sync** then appears in creator Settings.

## Deploy the website

The Vercel project's root directory is `client`. `vercel.json` has the build command and sends deep links to the app. Set the two `EXPO_PUBLIC_SUPABASE_*` variables there for sync.

`scripts/make-assets.py` and `scripts/cut-icons.py` regenerate the fonts, icons and images.
