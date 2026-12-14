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


## Stage 4/5 — Licensed 3D media, model-specific iPhone assets, and multi-angle pages

- The former eight generic Pixelva SVG category illustrations have been removed from the live catalog and deleted from the repository.
- The published catalog now contains 30 products across eight categories. All 30 have an interactive Sketchfab 3D model record. 29 have a separate preview image; the iPhone 18 Pro uses the hosted Free Standard viewer only, with no standalone thumbnail copy.
- The iPhone 18, iPhone 18 Pro and iPhone 18 Pro Max pages now use three distinct Sketchfab model UIDs and distinct artist-created geometry:
  - iPhone 18 — Ranguel, CC BY 4.0, pre-release concept only.
  - iPhone 18 Pro — UnknownOrigin, Sketchfab Free Standard; embedded in the hosted viewer only.
  - iPhone 18 Pro Max — Ranguel, CC BY 4.0.
- The standard iPhone 18 had not yet been officially announced/released by the project verification date (2026-12-14); it is clearly labelled as a concept preview, not a final retail SKU. The Pro and Pro Max community models are exact-name independent models, not official Apple CAD or scans.
- Product cards now keep the 3D viewport/frame fixed. Scroll position changes only the camera distance inside the embedded model viewer, so the model itself moves closer or farther while the surrounding card and backdrop stay still.
- Product detail pages use the Sketchfab Viewer API to generate four transparent view previews (front, right, back, left) at runtime for CC BY 4.0 assets. The images appear in a swipeable carousel, while camera-angle controls and free rotation remain available in the embedded viewer. Angle images are transient in-page previews; they are not stored as independent files or exposed as downloads. The Free Standard iPhone 18 Pro model remains embed-only and does not produce standalone screenshots.
- Product model embeds, exact source page, creator attribution, and license URL are stored in `product_media`. CC BY items show their creator credit; the iPhone 18 Pro is embedded under its Free Standard license and is not redistributed as a thumbnail or GLB file.
- Sketchfab's Download API requires end-user authentication. No login, OAuth or model download has been bypassed, and no GLB archives are bundled in GitHub or Supabase Storage.
- Product cards remain under their canonical database categories. Their details pages display the real catalog record, technical specifications, variants, official-specification source, verification status, and 3D model attribution.
- This remains a demo. It has no live market price offers, real checkout, payment, or shipment.
