# Pixelva catalog data governance

Snapshot date: 2026-12-14

## Current catalog snapshot

- 28 published product records across Apple, Samsung, Xiaomi, Google, OnePlus and Nothing.
- 56 active variants. `PV-*` SKUs are Pixelva internal identifiers, not manufacturer part numbers.
- 23 products have selected specification fields checked against an official manufacturer specification page.
- 5 products are verified only as official product listings; their specification sheets are incomplete and the storefront labels them accordingly.
- 22 accessory and device-specific subcategories are available under Accessories, Tablets and Wearables.
- 8 categories currently contain published products.
- The 3 original demo fixture products are archived; their offers are stale and the fixture price source is disabled.
- No live market offers, retail prices or product images were fabricated or imported in this stage.

## Verification levels

- `official_specs_verified`: the fields present in the record were checked against the linked official specification source. This does not guarantee every regional SKU, retail availability, or that the full manufacturer's specification sheet is reproduced.
- `official_listing_verified`: the manufacturer's official listing confirms the product name/family, but the full technical specification set has not been captured. Treat missing values as unknown.
- `pending_manual_review` and `needs_reverification`: do not present as verified until reviewed.

## Source fields

- `source_name`: readable label for the official source.
- `source_url`: source page used for the record.
- `source_locale`: source market or locale (for example `global`, `de-DE`, `en-US`).
- `source_checked_at`: timestamp when the record was last checked.
- `verification_status`: verification level; separate from offer/price status.

## Catalog scope

The taxonomy includes cases/covers, screen protectors, chargers/adapters, cables, power banks, wireless chargers, audio/headphones, speakers, stands/grips, car accessories, hubs/adapters, styluses, keyboards, tablet cases, tablet keyboards, tablet styluses, watch bands, watch chargers, storage/memory, game controllers, cleaning/care and connectivity accessories.

The current 28-product set is a curated starting catalog, not a complete global SKU database. Some taxonomy categories have no product assigned yet. Stage 4 should add licensed product imagery and 3D assets; Stage 5 should add regional availability and price providers. Do not infer price, regional stock or compatibility from a product name alone.
