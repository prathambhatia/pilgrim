# Pilgrim Reimagined

A mock headless storefront demo built to pitch DevX AI Labs to **Pilgrim India** for a stock-Shopify → headless rebuild. Pilgrim's live site (`discoverpilgrim.com`) ships ~1.9 MB of Liquid HTML with `cache-control: private, no-store` — every visitor triggers a full origin render. This demo shows what their storefront could feel like instead.

The architecture mirrors the avimee-website headless build and uses real Pilgrim product images, names, and prices so a stakeholder demo lands.

## What's in here

- **Next.js 15 App Router** + TypeScript + Tailwind v4
- **Server-backed cart** with in-memory inventory (`/api/cart/*`, `/api/inventory`) — simulates a real Shopify Cart API with 350 ms artificial latency
- **Zustand cart store** with the dual-state + sync-queue + rollback pattern (mirrors avimee)
- **Real Pilgrim banner image** for the hero, served from `discoverpilgrim.com` CDN
- 8 real Pilgrim products (skincare, haircare, makeup) with actual Shopify CDN imagery

## The three demo'able features

### 1. Optimistic cart
Click **Add to Bag** and the cart line is in your local state in under 50 ms — no spinner, no network wait. A background sync reconciles with the server. If the server rejects the change (e.g. inventory ran out), the cart **rolls back** to the last known server state and a toast surfaces the reason. Code: `src/stores/cart/optimistic.ts`, `src/stores/cart/sync-service.ts`, `src/stores/cart/store.ts`.

The sync service is single-flight: only one request runs at a time, newer ones queue and only the latest survives — so rapid-fire clicks don't fan out into N requests.

### 2. Floating "Go to cart" bar (PLP)
On the product listing page, adding an item drops a thumbnail into a pill-shaped bar pinned to the bottom of the viewport. Stacked thumbnails offset by 24 px, animate in from above with a slight rotation, and fade out cleanly when removed. Click the bar to open the cart drawer. Code: `src/components/plp/FloatingCartBar/`.

The animation state machine (`entering` → `present` → `exiting`) lives in `useFloatingCartEntries.ts` and survives optimistic→confirmed line-id swaps by keying on `product.id` instead of `lineId`.

### 3. Blinkit-style PLP add-to-cart
Once a product is in the cart, the **Add to Bag** button on its card morphs into a `−  qty  +` stepper in the same teal pill — same UX pattern as Blinkit / Zepto / Swiggy Instamart. Stock-aware: `+` is disabled when you've hit the available inventory. Hitting `−` at qty=1 removes the line entirely. Code: `src/components/product/ProductCard.tsx`.

## Other notable bits

- **Discount tier stepper** in the cart drawer with animated milestone unlocks (gift icons, ring pulse, badge pop) — matches avimee's `StepperSection` exactly: `src/components/cart/StepperSection/`
- **Stock badges** ("Only 3 left", "Sold Out") on PLP cards and PDP, driven by the live inventory endpoint: `src/components/product/StockBadge.tsx`
- **Cart-recovery on stale ID**: if the in-memory server cart vanishes (dev restart), the sync service silently creates a new cart and re-attaches local lines — no error toast: `src/stores/cart/sync-service.ts`

## Running locally

```bash
bun install
bun dev
```

Open `http://localhost:3000`. Two products start with limited stock for the rollback demo: **French Red Vine Cleansing Balm** (5) and **AHA + BHA + PHA Peeling Solution** (3). Add 4+ of either to trigger an inventory rejection and watch the cart roll back.

## Why this exists

The pitch deck talks about three things Pilgrim could do better today, all visible in this demo:

1. **HTML payload**: 1.9 MB Liquid → ~80 KB Next.js shell (with edge caching)
2. **Cart UX**: server round-trip per add → optimistic + background sync
3. **Checkout funnel**: native Shopify checkout (no UTM passthrough, no COD nudge, no tier upsells) → custom Shiprocket-style layer

The mock is the visible proof that #2 is doable in a few hundred lines of code.
