# Pixelva Stage 4 — Original Media and Interactive 3D

Updated: 2026-12-14

## Delivered
- Eight original vector illustrations for smartphone, tablet, smartwatch, audio, charger, keyboard, stylus and accessory categories.
- Product media records are attached to the 29 published catalog products.
- Every media record identifies Pixelva Studio as the creator, links to the exact asset source and asset-license note, includes bilingual alt text, and is approved as original project artwork.
- Product cards display artwork and provide an on-demand 3D viewer.
- The 3D viewer renders category-level procedural geometry with Three.js / React Three Fiber. It supports pointer/touch rotation, auto-rotation and responsive sizing. The hero uses a floating smartphone/tablet/watch composition.
- No third-party image, stock asset, manufacturer press image or third-party 3D model was copied into the repository.

## Accuracy and rights boundaries
These illustrations and 3D meshes are visual category concepts. They are not exact depictions, scans, CAD models, or official product photography for the named manufacturers. The artwork contains no manufacturer logos. Product identity/specifications continue to come from the catalog's separately recorded official product sources.

Apple's public asset guidance says product photography should be sourced from approved asset kits and warns against copying product photos from its public website. Samsung's German image-rights terms restrict media use to authorized distribution partners and specified marketing contexts. Accordingly, the project does not treat ordinary public product-page images as freely reusable.

Before adding any external image/model, record the exact asset URL, source, license URL, attribution text, license status and intended use. Keep the record pending until permission and license scope are verified.

## Asset map
| Category | Asset | 3D visualization |
|---|---|---|
| Smartphones | `/media/devices/smartphone.svg` | Generic phone |
| Tablets | `/media/devices/tablet.svg` | Generic tablet |
| Wearables | `/media/devices/watch.svg` | Generic smartwatch |
| Audio | `/media/devices/audio.svg` | Generic audio product |
| Chargers | `/media/devices/charger.svg` | Generic charger |
| Keyboards | `/media/devices/keyboard.svg` | Generic keyboard |
| Styluses | `/media/devices/stylus.svg` | Generic stylus |
| Other accessories | `/media/devices/accessory.svg` | Generic accessory |

## Operational notes
- The product detail viewer creates one WebGL canvas only when opened; it is not instantiated once per catalog card.
- SVG illustrations are lightweight and use local same-origin assets.
- The original media library is in the GitHub repository under `public/media/devices`; Supabase `product_media` stores their public URLs and provenance metadata.
- No paid asset provider, paid API, new subscription, or deployment upgrade was used.
- Stage 4 does not add real prices or enable real payment/order processing.
