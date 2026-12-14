# Licensed model media and immersive 3D detail pages

Updated: 2026-12-14

## What is live

The Pixelva catalog contains 29 published product records. Each record now has a CC BY 4.0 model-preview image and a public Sketchfab interactive viewer embed. The former eight generic SVG category artworks were removed from the database and deleted from the repository.

Products are grouped by their canonical `categories` foreign key. Selecting a category filters to that shelf; selecting All displays one shelf for each category. Every product's image and title link to `/products/[slug]`.

The dynamic product page fetches the published record from Supabase and renders:
- product title, brand, category, family and model code;
- the recorded bilingual description and technical specification JSON;
- available product variants, color, capacity, model number, SKU and attributes;
- official product-specification source, verification state and last-check timestamp;
- the CC BY media attribution, license link and model source;
- the interactive 3D model viewer.

## Motion and interaction

Catalog model previews use scroll-linked Framer Motion transforms (perspective, translate depth, scale, rotation and vertical movement), plus hover elevation. The homepage hero layers three credited community model renders with continuous gentle motion.

The product detail stage embeds the third-party Sketchfab viewer in a large responsive frame. Its frame moves on scroll with depth/scale/perspective choreography. Users can also interact directly with the hosted viewer to rotate and inspect the asset.

## Asset provenance and license

All third-party model media were selected from downloadable Sketchfab models filtered to CC BY 4.0 and verified through model metadata. Each product media row stores:
- exact Sketchfab model title and creator credit;
- model page URL;
- thumbnail preview URL;
- interactive embed URL;
- CC BY 4.0 license URL;
- an explicit Persian and English note marking the asset as an exact-name match or a reference model.

A model marked as a reference may represent a previous generation, similar product family or category form. It must not be presented as the exact retail SKU. The exact-name matches in this release are iPhone 18 Pro Max, Samsung Galaxy S26 Ultra and Nothing Phone 4a Pro. The remaining records are explicitly described as reference models.

## Download limitation

Sketchfab reports these models as downloadable, but its Data API does not expose a public archive URL. The downloadable GLB archive requires a signed-in user and the authorized download flow. Therefore the application currently embeds each creator-hosted interactive viewer and uses the licensable preview image; the GLB archives have not been bundled into the repository or Supabase Storage. No sign-in or access control was bypassed.

Official product photos are not scraped or copied from Apple, Samsung, Google, Xiaomi, OnePlus or Nothing product pages. All product specifications continue to cite the manufacturer's specification source separately from the community-created 3D artwork.
