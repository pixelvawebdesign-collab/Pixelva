# Pixelva 3D Store

A bilingual (Persian/English), immersive 3D technology storefront demo.

## Stack

- Next.js 15 + React 19 + TypeScript
- Three.js, React Three Fiber and Drei for 3D scenes
- Framer Motion for interface transitions
- Supabase Postgres with Row Level Security (RLS) and Edge Functions
- Railway deployment

## Requirements

- Node.js 20.9+
- npm

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set the Supabase project URL and **publishable/anon key** in `.env.local`. Never put a Supabase secret or service-role key in a browser environment or commit it to Git.

Open http://localhost:3000.

## API

- `GET /api/catalog` — published products with public brand, category, approved media and active variants.
- `GET /api/prices` — active/stale price offers with source and observed/expiry timestamps. Expired offers are filtered out.
- `POST /functions/v1/demo-orders` — creates a no-login demo order. Send `{ "items": [{ "product_id": "UUID", "variant_id": null, "quantity": 1 }], "currency": "USD" }` with the Supabase publishable key in the `apikey` header. The Edge Function uses a server-only secret to call an internal database RPC. Prices are re-read from current active offers; client-supplied prices are ignored. Requests are limited to five per IP per 15 minutes.
- `POST /api/admin` — server-side proxy to the `demo-admin` Edge Function. Requires the `x-admin-token` header; supports dashboard reads, product/category upserts, soft archive and token rotation.
- `/orders` — browser-local demo order history; `/orders/[orderNumber]` — confirmation page; `/admin` — protected demo control room.

Demo orders contain no customer personal information and do not initiate payment, shipment, or a real purchase. Order tables, rate-limit data and raw price snapshots are not readable through the public Data API.

## Database migrations

SQL migrations are stored in `supabase/migrations`. The catalog schema contains brands, categories, products, variants, approved media, price sources, offers, price snapshots, exchange rates and demo-order tables. RLS is enabled on all public tables. `admin_access_keys` is also RLS-enabled and inaccessible to anon/authenticated roles; only the Edge Function's service role can read or rotate its SHA-256 token hash.

Public roles are read-only for safe catalog and price data. The internal order-writing RPC is executable only by `service_role` and is called by the Edge Function. The Supabase secret/service-role key must never be exposed to the browser.

## Production build

```bash
npm run lint
npm run build
npm run start
```

## Railway

Connect this repository's `main` branch to the Pixelva service. Railway should detect the Node application from `package.json` and use the build/start scripts. Configure the Supabase URL and publishable/anon key as Railway service variables. No paid price API or real checkout is included.

## Current scope

The demo storefront includes a responsive bilingual catalog, RTL/LTR switching, an interactive Three.js hero scene, search, category filtering, side-by-side comparison, a persistent browser cart, quantity controls, server-validated demo checkout, order confirmation and browser-local order history. The protected `/admin` control room supports product/category management, server-side demo-order history and price-source health visibility. Three clearly labeled fixture products and USD sample prices are seeded only to exercise the UI and order flow; they are not real market prices or purchasable offers. Replace them with verified provider data before presenting market pricing. No real checkout, payment or shipment is implemented.
