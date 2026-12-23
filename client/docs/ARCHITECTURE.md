# Architecture

One Expo project serves the landing page, the creator app and the developer dashboard. The demo runs on the device. Two optional features use Supabase: the shared marketplace and demo sync.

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

## Simulated iPhone

`src/ui/device.tsx` wraps the navigator, dialogs, toasts and confetti. On wide web windows it gives creator screens a 402 × 874 viewport and iPhone safe areas, then scales the whole phone. Use `useViewport()` instead of `useWindowDimensions()` in creator UI, `DeviceModal` instead of `Modal`, and `PointerSpace` around controls that read raw pointer positions.

## Shared marketplace

```
/live screens ── src/lib/live.ts ── public.market_act(action, data) ── market.act ── private tables
/r/<code> ──────────────────────── public.market_click(code) ──────── market.click
```

- Tables are in the private `market` schema with row-level security on and no grants. Browsers can call only the two public functions.
- `market.act` checks the signed-in person and every rule: approval before links, one credit per transaction, budget, window, holds, refunds, disputes and a single cash-out per transfer ID. Each action returns that person's own view.
- The campaign row is locked while a sale is credited, so simultaneous sales can't exceed a budget. A person's row is locked while cashing out.
- A commission becomes available when `due_at` passes. Nothing runs on a schedule.
- `market.sell` is the way in for a verified purchase webhook. Only the service role can call it. No webhook exists yet.
- Open screens refresh every 10 seconds.

## Account sync

Optional email and password accounts through Supabase. Nothing leaves the device before sign-in. Each account has one row in `app_state`, and row-level security limits people to their own. The last device to save wins.

This is a backup of demo data, not a ledger: a signed-in person can write anything to their own row.

## Before real money

1. A purchase webhook (such as RevenueCat), checked by signature, that calls `market.sell` with the store's transaction ID and the click time. Remove owner-recorded test sales.
2. Refund webhooks that reverse the matching sale.
3. Developer funding and a payout provider, with the transfer ID as its idempotency key.
4. Real social sign-in, so channels are verified.
5. Rate limits on sign-up, applications and link clicks, and moderation of app listings.
