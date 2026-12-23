# Architecture

One Expo project serves the landing page, the creator app and the developer dashboard. Everything runs on the device today; the only optional network feature is account sync.

```
src/app        routes (Expo Router): / · /demo · /creator/* · /developer/*
   │
src/screens    one file per area, built from src/ui
   │
src/lib/actions.tsx   what buttons do: check rules, change state, navigate, open dialogs
   ├── src/lib/model.ts      pure rules and types, no React or storage
   ├── src/lib/services.ts   stand-ins for social sign-in, purchase tracking, payouts
   └── src/lib/store.ts      saved state (AsyncStorage) ── src/lib/sync.ts ── Supabase (optional)
```

## Money

- Every amount is an integer number of US cents.
- Balances and spend are never stored. `book()` in `model.ts` derives them from the opening sample history, ledger events and transfers.
- Each ledger event keeps the terms in force when the sale happened: rate, source, attribution window and hold.
- A store transaction can be credited once. Repeated sales, refunds, releases and transfers change nothing.
- Disputed commissions stay pending until resolved, so they can't be cashed out.
- Marketplace sales cost the developer the reward plus 20%. The developer's own invitations cost the reward plus 5%.

## Access

A creator can issue a link only for an app that approved them. `model.ts` checks this again when the link is created, so opening the address directly doesn't get around it.

## State

- Saved under `afiligo.state.v2` with a `version`. A save from another version is discarded and the demo starts over.
- `initialState()` is the populated demo. `freshState()` is an empty workspace with a $500 budget.
- Both roles share one state, so an approval on the developer side shows up for the creator at once.

## Platforms

- Sizes use the prototype's units times a scale from the window (`src/ui/theme.ts`).
- The website opens on the landing page. The installed app opens the last workspace used, or role choice for a new person.
- The black demo bar is web only. On phones the same tools are in creator **Settings** and the developer menu.
- Every native module is included in Expo Go, so no custom development build is needed.

## Account sync

Optional email and password accounts through Supabase. Nothing leaves the device before sign-in. Each account has one row in `app_state`, and row-level security limits people to their own. The last device to save wins.

This is a backup of demo data, not a ledger: a signed-in person can write anything to their own row.

## Before real money

The phone must stop being the authority. In order:

1. Tables for apps, applications, links, events and transfers, written only by server functions.
2. Purchase webhooks (such as RevenueCat) checked by signature, with the transaction ID unique in the database.
3. The rules in `model.ts` run on the server. They have no dependencies, so they can move as they are.
4. A payout provider behind `services.payouts`, with the transfer ID as its idempotency key.
5. Real social sign-in behind `services.channels`.
