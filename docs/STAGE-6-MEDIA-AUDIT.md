# Stage 6 — product media and 3D asset audit

Audit date: 2026-12-15  
Repository branch: `feat/stage-6-smooth-3d-catalog`  
Production: unchanged; this audit describes the feature branch and current Supabase media records.

## Current catalog media snapshot

The published catalog contains 30 products, 131 image records, and 30 3D records.

- 128 existing image records are marked `approved`, based on the project owner's prior confirmation that the existing image permissions had been granted.
- 3 newly added manufacturer-source images are marked `pending` until their per-asset permission is recorded. The source URLs are retained.
- 30 products have a 3D media record, but only 5 records pass the strict exact-match / concept allow-list in the product detail viewer.
- 1 published product (standard iPhone 18 Concept Preview) still has no separate still product image. Its community concept model is not used as a substitute product photograph.

The Sketchfab thumbnails stored as `media_type=image` are never used as product photographs. Product-photo rows sort before any legacy viewer thumbnail rows. The product detail gallery also removes repeated image URLs.

## Image-source rules

Image source quality and image reuse rights are separate facts.

1. Manufacturer pages are preferred for product identity and color / generation accuracy.
2. Retailer photographs may be used as secondary product references when the exact SKU is clear.
3. A retailer or manufacturer product page is retained as `source_url`; it is not misrepresented as a Creative Commons licence.
4. Images with native alpha transparency are preferred for cut-out use. White-background photography may visually blend with the product stage, but that is not the same as a transparent PNG.
5. The three newly inserted images below remain `pending` until their own image permissions are recorded.

### Newly filled standalone-image gaps

| Product | Primary image | Source page | Notes |
|---|---|---|---|
| CMF Power 65W GaN | [Official CMF/Nothing PNG](https://checkout.nothing.tech/cdn/shop/files/CMFPower65WGaN_DarkGrey_UK_1.png?v=1753439058) | [CMF product page](https://checkout.nothing.tech/products/cmf-power-65w-gan) | Isolated Dark Grey charger image; no unrelated charger substituted. |
| OnePlus Pad 3 Smart Keyboard | [Official OnePlus PNG](https://image01.oneplus.net/media/202505/22/980e6434cee831072c0cf27d24dfd67e.png) | [OnePlus accessory page](https://www.oneplus.com/ca_en/product/oneplus-pad-3-smart-keyboard) | Shows the keyboard + folio accessory without an attached tablet. |
| OnePlus Stylo 2 | [Official OnePlus PNG](https://image01-eu.oneplus.net/media/202407/24/8f4a6d5baaacf440700d906b65462e4f.png) | [OnePlus accessory page](https://www.oneplus.com/fr/product/oneplus-stylo-2) | Separate stylus image; not a generic pen. |

The proxy allow-list includes the official Nothing / OnePlus image hosts required by these media URLs.

## 3D viewer allow-list — models currently eligible to display

These models have an exact-name / positive match or a clearly labelled concept record. “Exact-name” here means the community model title identifies the product; it does not mean manufacturer-certified CAD.

| Product | Existing asset | Attribution / usage note |
|---|---|---|
| iPhone 18 — Concept Preview | [Ranguel model](https://sketchfab.com/3d-models/iphone-18-277f42d6bdd14cf08b47079311575ecb) | CC BY 4.0; independent concept only, not final product geometry. |
| iPhone 18 Pro | [UnknownOrigin model](https://sketchfab.com/3d-models/apple-iphone-18-pro-burgundy-2026-15c2b8a3f9eb439e82ab706debc076bd) | Sketchfab Free Standard; embedded in hosted viewer only. Do not copy or redistribute the GLB. |
| iPhone 18 Pro Max | [Ranguel model](https://sketchfab.com/3d-models/iphone-18-pro-max-00c7189b1cb84cc79dc4d919400f3f03) | CC BY 4.0; independent community model, not official Apple CAD. |
| Nothing Phone (4a) Pro | [PikkmeStudios model](https://sketchfab.com/3d-models/nothing-phone-4a-pro-3d-model-0a395ff04c48463fbbe2698332abb15d) | CC BY 4.0; independent artist model, not a manufacturer scan. |
| Samsung Galaxy S26 Ultra | [Sagar Modi model](https://sketchfab.com/3d-models/samsung-s26-ultra-7ff228963ea446f39f46a5541f71e352) | CC BY 4.0; community model, not official Samsung CAD. |

The viewer's selector requires a positive exact-match label, or the explicit iPhone 18 concept exception. Generic reference models and previous-generation models are not shown as if they were the product.

## 3D records intentionally withheld from product viewers

These records exist in the database but are not exact matches and are therefore hidden by the positive selector:

- AirPods 5 → AirPods 4
- Apple 20W USB-C Power Adapter → Nekteck 95W charger
- Apple Watch Series 12 → Apple Watch Ultra 2
- CMF Power 65W GaN → Nekteck 95W charger
- CMF Watch 3 Pro → KW 19 generic smartwatch
- Google Pixel 11 Pro XL → generic Pixel-family phone
- Google Pixel Buds Pro 2 → generic true-wireless earbuds
- Google Pixel Watch 5 → KW 19 generic smartwatch
- iPad Pro 13-inch (M5) → iPad Pro 2020
- Nothing Headphone (1) Pro → generic low-poly over-ear headphones
- OnePlus 15 → generic smartphone
- OnePlus Buds Pro 3 → generic true-wireless earbuds
- OnePlus Pad 3 → iPad Pro 2020
- OnePlus Pad 3 Smart Keyboard → generic keyboard
- OnePlus Stylo 2 → generic digital stylus
- Samsung 45W PD Power Adapter → Nekteck 95W charger
- Samsung Galaxy Buds4 Pro → Galaxy Buds Live
- Samsung Galaxy Tab S12 Ultra → iPad Pro 2020
- Samsung Galaxy Watch9 → generic Galaxy-style smartwatch
- Samsung Galaxy Z Fold8 → Galaxy Z Flip 3 (different form factor)
- Xiaomi 18 Pro → generic smartphone
- Xiaomi 18 Pro Max → generic smartphone
- Xiaomi 18 Pro Series Silicone Magnetic Case → Samsung Galaxy A5 case
- Xiaomi Pad 8 Pro → iPad Pro 2020
- Xiaomi Watch 5 → KW 19 generic smartwatch

These records are retained for audit history and creator-credit traceability; their presence is not approval to display them as matching models.

## Candidate exact-model leads — not downloaded or purchased

The following listings were found as potential next-step sources. They are leads, not approved assets. Before integrating any of them, verify the exact geometry, SKU, creator, file contents, current license, and whether a protected interactive web viewer is permitted.

| Target product | Candidate source | Current gate |
|---|---|---|
| Xiaomi 18 Pro | [3DModels.org — Xiaomi 18 Pro](https://3dmodels.org/3d-models/xiaomi-18-pro/) | Commercial license is advertised; source asset must be protected against extraction. |
| Google Pixel 11 Pro XL | [CGTrader — Google Pixel 11 Pro XL](https://www.cgtrader.com/3d-models/electronics/phone/google-pixel-11-pro-xl) | Exact-name listing; check purchase price, license, dimensions and file. |
| OnePlus Pad 3 | [CGTrader — OnePlus Pad 3](https://www.cgtrader.com/3d-models/electronics/phone/oneplus-pad-3-storm-blue-and-frosted-silver) | Exact-name listing; paid asset / license check required. |
| Samsung Galaxy Tab S12 Ultra | [CGTrader — Galaxy Tab S12 Ultra](https://www.cgtrader.com/3d-models/electronics/phone/samsung-galaxy-tab-s12-ultra) | Exact-name listing; verify actual file and runtime embedding rights. |
| Samsung Galaxy Z Fold8 | [CGTrader — Galaxy Z Fold8](https://www.cgtrader.com/3d-models/electronics/phone/samsung-galaxy-z-fold8-all-colors) | Exact-name listing; verify hinge / unfolded geometry and license. |
| Samsung Galaxy Buds4 Pro | [Sketchfab — Galaxy Buds4 Pro Black](https://sketchfab.com/3d-models/samsung-galaxy-buds4-pro-black-a1badbaa032e45c2989cf83480940368) / [CGTrader listing](https://www.cgtrader.com/3d-models/sports/music/samsung-galaxy-buds-4-pro-black) | Exact-name model; creator says it uses Samsung reference materials and has 4K PBR. Download is linked to ArtStation and the Sketchfab page does not state a commercial licence; obtain written licence terms first. |
| Google Pixel Buds Pro 2 | [CGTrader — Pixel Buds Pro 2](https://www.cgtrader.com/3d-models/electronics/phone/pixel-buds-pro-2-all-colors) | Exact-name listing; check seller quality and commercial license. |
| Apple Watch Series 12 | [CGTrader — Apple Watch Series 12](https://www.cgtrader.com/3d-models/electronics/other/apple-watch-series-12-3d-model-pack-for-element-3d-cinema-4d-ae) | Exact-name listing; confirm geometry and license scope. |
| Apple 20W USB-C Power Adapter | [CGTrader — Apple 20W adapter](https://www.cgtrader.com/3d-models/electronics/phone/apple-20w-usb-c-power-adapter) | Exact-name listing; review regional plug and license. |
| OnePlus 15 | [TurboSquid — OnePlus 15](https://www.turbosquid.com/FullPreview/2484088) | Candidate model; license and WebGL permission need confirmation. |
| Xiaomi 18 Pro Max | [TurboSquid — Xiaomi 18 Pro Max](https://www.turbosquid.com/FullPreview/2653365) | Candidate model; license and WebGL permission need confirmation. |
| AirPods 5 | [TurboSquid — AirPods 5](https://www.turbosquid.com/FullPreview/2637211) | Exact-name lead; confirm current license and WebGL permission. |
| Nothing Headphone (1) Pro | [CGTrader — Nothing Headphone 1](https://www.cgtrader.com/3d-models/electronics/audio/nothing-headphone-1-high-detail-3d-realistic-model-blender) | Paid royalty-free lead; verify model identity because the catalog SKU includes “Pro”. |

### Leads explicitly rejected for a commercial storefront

- [Sketchfab Galaxy Z Fold8 by zhe_kan](https://sketchfab.com/3d-models/samsung-galaxy-z-fold8-dfbcbd3143e644608c758edaa0289db3) is an exact-name community model, but its CC BY-NC-SA licence is non-commercial; do not use it on the commercial storefront.
- The located TurboSquid CMF Watch 3 Pro listing was marked “Editorial Uses Only”; do not use it in store advertising or product pages.
- The located TurboSquid iPad Pro M5 listing was marked “Editorial Uses Only”; do not use it in the storefront.
- The TurboSquid Buds4 Pro alternative was also identified as Editorial-only; the CGTrader lead above is a separate candidate.

### Important licensing distinction

A license that permits a render or marketing scene does not automatically permit publishing the original GLB/FBX in a public browser viewer. CGTrader royalty-free terms treat a model as an incorporated product and prohibit making the source asset independently retrievable. TurboSquid's standard license may also require prior approval for WebGL applications outside its named engines. 3DModels.org requires the model to be protected against extraction. Do not deploy a downloadable model file or assume an “embed” permission from a marketplace listing.

## Performance changes on the feature branch

- Replaced the image-based hero with an original conceptual floating-tech R3F scene. It supports pointer/touch rotation, bounded OrbitControls, gentle idle movement and reduced-motion preferences.
- Removed per-card `useScroll` / `useTransform` subscriptions from the catalog.
- Removed the per-image 1500×1500 Canvas pixel background-removal loop from the card and product-page image load path.
- Uses responsive `next/image` sizing and lazy loading for non-priority product media.
- Adds `content-visibility: auto` to product cards.
- Adds 60-second server caching for catalog and product detail reads, with stale-while-revalidate for the catalog API.
- Removes repeated gallery URLs and keeps model preview thumbnails out of product-photo galleries.
- Added a CI workflow for lint and production build. It initializes the local repository with SHA-256 object format because this GitHub repository uses SHA-256 object IDs.

## Remaining acceptance checks

- Verify each of the 30 product pages at desktop and mobile widths, including all 4 gallery angles where available.
- Inspect actual alpha channels of all transparent-source PNG/AVIF files; a white-background image blended into a dark stage is not a true cut-out.
- Acquire or commission exact, licensed 3D models for the 25 withheld products; no paid asset has been purchased by this change.
- Complete CI (lint + production build) before merging the pull request.
- Do not merge to `main` or deploy to Railway until tests pass and model/image changes are approved.
