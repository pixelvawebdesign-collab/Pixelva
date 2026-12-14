# Pixelva 3D Store

A bilingual (Persian/English), immersive 3D technology storefront demo.

## Stack

- Next.js 15 + React 19 + TypeScript
- Three.js, React Three Fiber and Drei for 3D scenes
- Framer Motion for interface transitions
- Supabase Postgres with Row Level Security (RLS)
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
- `POST /rest/v1/rpc/create_demo_order` — Supabase RPC for a no-login demo order. Send `p_items` (array of `product_id`, optional `variant_id`, and `quantity`) and `p_currency`. Prices are re-read from current active offers on the server; client-supplied prices are ignored. The function limits requests to five per IP per 15 minutes.

Demo orders contain no customer personal information and do not initiate payment, shipment, or a real purchase. Order tables and raw price snapshots are not readable through the public Data API.

## Database migrations

SQL migrations are stored in `supabase/migrations`. The catalog schema contains brands, categories, products, variants, approved media, price sources, offers, price snapshots, exchange rates and demo-order tables. RLS is enabled on all public tables.

Public roles are read-only for safe catalog and price data. Demo-order creation is limited to the validated RPC; raw snapshots and order records remain private. The Supabase `service_role` / secret key must never be exposed to the browser.

## Production build

```bash
npm run lint
npm run build
npm run start
```

## Railway

Connect this repository's `main` branch to the Pixelva service. Railway should detect the Node application from `package.json` and use the build/start scripts. Configure the Supabase URL and publishable/anon key as Railway service variables. No paid price API or real checkout is included.

## Current scope

The foundation includes a responsive bilingual landing page, RTL/LTR switching, an interactive Three.js hero scene, server-side catalog/price read endpoints and a validated demo-order database RPC. Product records, live provider integrations and the full storefront UI are the next build stage. No real checkout or payment is implemented.
