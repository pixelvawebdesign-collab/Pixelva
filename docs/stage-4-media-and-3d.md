# Licensed model media and immersive 3D detail pages

Updated: 2026-12-14

## What is live

The Pixelva catalog contains 30 published products across eight categories. Each product has an interactive Sketchfab 3D viewer record. 29 products also have a separate preview image. The iPhone 18 Pro model is a Free Standard asset and is displayed only through the hosted Sketchfab viewer, not copied as a standalone thumbnail.

The eight generic Pixelva SVG category illustrations have been deleted from the repository and removed from the live media records.

## iPhone 18 family model mapping

The three iPhone model pages now use three different model UIDs and distinct geometry:
- iPhone 18 — Ranguel, 54k-face conceptual fan render under CC BY 4.0. This is not a final announced retail device.
- iPhone 18 Pro — UnknownOrigin, exact-name Burgundy 2026 model under Sketchfab Free Standard. Embedded only; no standalone preview copy.
- iPhone 18 Pro Max — Ranguel, high-detail 67k-face model under CC BY 4.0.

The standard iPhone 18 had not yet been officially announced/released as of 2026-12-14. Its product record, name, model badge, and details page explicitly mark the asset as a pre-release concept. Pro and Pro Max models are community-created exact-name renders, not official Apple CAD files, factory scans or manufacturer photographs.

## Catalog and detail pages

Products are grouped by their canonical `categories` foreign key. Selecting a category filters to that shelf; selecting All displays one shelf for each category. Every product image/title and details link leads to `/products/[slug]`.

The dynamic product detail page fetches the published record from Supabase and renders:
- product title, brand, category, family and model code;
- bilingual description and technical specification JSON;
- available product variants, color, capacity, model number, SKU and attributes;
- official product-specification source, verification state and last-check timestamp;
- model page, artist credit and license URL;
- an interactive 3D viewer.

## Motion and multi-angle gallery

Catalog cards keep their outer frame and background fixed. Scroll-linked behavior changes only the Sketchfab camera distance inside the embedded viewer, which moves the product geometry toward or away from the viewer. Card and image-panel translations/rotations are disabled.

The product detail page uses the Sketchfab Viewer API. On page load it:
1. Reads the hosted model's initial camera.
2. Computes initial, right, back, left and three-quarter camera positions.
3. Moves the 3D camera to each position and obtains an in-page preview via the Viewer API screenshot function.
4. Displays the captured angle previews as selectors, which move the same interactive model to that position.
5. Leaves manual drag-to-rotate available.

For assets with an embed-only Free Standard license, the page also uses the hosted viewer API and angle controls; it does not redistribute the model archive or create a standalone thumbnail file. The Sketchfab watermark and attribution are not removed.

## Asset provenance and license

Each product media record stores model title/creator, page URL, interactive embed URL, source thumbnail where its license permits it, license URL, status and attribution. CC BY 4.0 models show creator credit and their license link. The Free Standard iPhone 18 Pro is embedded from Sketchfab and is not copied into a separate image file.

The Sketchfab Download API requires users to authenticate. No OAuth, login, or model download restriction was bypassed; GLB files are not stored in this repository or Supabase Storage. See the [Sketchfab Download API](https://sketchfab.com/developers/download-api) and [Viewer API](https://sketchfab.com/developers/viewer).

Official manufacturer product photography is not copied from Apple, Samsung, Google, Xiaomi, OnePlus or Nothing product pages. Product specifications remain separate from independent community-created 3D assets.

## Current limitations

- Standard iPhone 18 is shown as a concept until official retail hardware is released.
- The exact iPhone 18 Pro asset is community-created and embedded under Free Standard; it is not an official Apple CAD/scan.
- The catalog remains a demo, with no live market-price offers, real payment or shipping.
