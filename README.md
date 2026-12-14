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

The demo storefront includes a responsive bilingual catalog, RTL/LTR switching, an interactive Three.js hero scene, search, category filtering, side-by-side comparison, a persistent browser cart, quantity controls, server-validated demo checkout, order confirmation and browser-local order history. The protected `/admin` control room supports product/category management, server-side demo-order history and price-source health visibility. Stage 3 adds 29 published catalog records across Apple, Samsung, Xiaomi, Google, OnePlus and Nothing, with 58 active variants and a bilingual accessory taxonomy. Product source URLs, source locale, verification status and last-checked timestamps are stored separately from price offers. The three original fixture products are archived and their sample offers are stale; the demo price source is disabled. Catalog products currently have no live market offers, so the storefront does not present sample values as real prices. Five records are listing-only verified and retain explicit partial-verification status. No real checkout, payment or shipment is implemented.


## Product catalog data governance

- Product facts are curated from official manufacturer pages and official support/specification pages where available.
- `official_specs_verified` means the listed specification fields were checked against an official specification source; it does not imply regional availability or a current retail offer.
- `official_listing_verified` means the official manufacturer listing was found but a complete technical specification sheet was not captured.
- `pending_manual_review` and `needs_reverification` must not be presented as verified technical data.
- Product source metadata (`source_name`, `source_url`, `source_locale`, `source_checked_at`) is distinct from pricing sources and price observations.
- Prices and images are intentionally not fabricated. Product cards without a valid offer remain non-purchasable in the demo.
- Accessory taxonomy includes cases, screen protection, chargers, cables, power banks, wireless charging, audio, stands, car accessories, hubs, styluses, keyboards, watch bands/chargers, storage, controllers, care and connectivity accessories.


## Stage 4/5 — Licensed 3D media and immersive product pages

- The former eight generic Pixelva SVG category illustrations have been removed from the live catalog and deleted from the repository.
- All 29 published products now have a product-specific media record for a model preview image and an interactive 3D embed. The preview renders and model pages are sourced from community-created Sketchfab assets selected under CC BY 4.0, with the artist attribution and license URL stored in `product_media`.
- Three exact-name model matches are currently available: iPhone 18 Pro Max, Samsung Galaxy S26 Ultra and Nothing Phone 4a Pro. Other products use clearly labeled prior-generation, same-family or category-reference models; these are not represented as exact SKU models.
- Product cards are grouped under their actual database category. The product image and information link to `/products/[slug]`, which displays the product description, technical specification object, model code, variants, official specification source, verification date and model attribution.
- The product detail page embeds the 3D model viewer and applies scroll-linked perspective, depth, scale and vertical motion. On the catalog, model preview cards use scroll-linked depth and hover motion; the hero uses a floating composition of credited model renders.
- Sketchfab's public viewer is embedded remotely. The CC BY assets are marked downloadable by their creators, but the platform's archive download flow requires a signed-in Sketchfab account. The GLB archives have not been fetched into the Pixelva repository; no authentication or download restriction was bypassed.
- Official manufacturer photography is not copied from product pages. The model previews are independent artist-created 3D renders, not official product photos, CAD files or manufacturer scans.
- The catalog remains a demo. There are currently no live market-price offers, real checkout, payment or shipment.
