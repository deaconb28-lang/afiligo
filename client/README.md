# AfiliGo app

The AfiliGo prototype rebuilt with React Native, Expo Router and TypeScript. One codebase ships three things:

| Surface | Where | Notes |
| --- | --- | --- |
| Landing page | `/` on the web | Responsive; links into both roles |
| Creator app | `/creator/*`, iOS and Android | Fills a phone; sits on the prototype's 480 × 1000 board in larger windows |
| Developer dashboard | `/developer/*` | Desktop first; one column with a drawer below 860px |

All accounts, payments, integrations and commissions are simulated and stored on the device. There is no backend.

## Run it

```bash
npm install
npm run web        # or: npm run ios / npm run android
```

## Check it

```bash
npm run typecheck
npm run lint
npm test           # domain rules, plus every screen rendered on React Native's iOS and Android code
npm run build      # static site in dist/
npm run e2e        # drives dist/ in Chromium; needs Python with Playwright
```

If Playwright has no browser of its own, set `CHROMIUM` to the path of one.

## Layout

- `src/lib/model.ts`: commission, budget, approval and payout rules, with no UI in them
- `src/lib/store.ts`, `actions.tsx`, `nav.ts`: saved state, the flows both roles share, and the list of all 42 screens
- `src/ui`: design system. Sizes are the prototype's own units, multiplied by a scale for the window
- `src/screens`, `src/app`: screens and their routes
- `scripts/make-assets.py`: regenerates static fonts, icons, the chime, sample videos and brand images from `../`

## Deploy the website

Point a Vercel project's root directory at `client/`. `vercel.json` has the build command and sends deep links to the app.
