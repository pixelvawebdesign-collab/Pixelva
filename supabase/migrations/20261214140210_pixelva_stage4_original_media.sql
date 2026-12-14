-- Pixelva Stage 4: attach original project-created category artwork to each published catalog item.
-- The assets are illustrative category concepts, not official manufacturer product photography.
BEGIN;
INSERT INTO public.product_media (
 product_id, media_type, media_url, alt_fa, alt_en, source_name, source_url,
 license_url, license_status, attribution, sort_order
)
SELECT
 p.id,
 'image',
 '/media/devices/' || CASE
   WHEN c.slug='smartphones' THEN 'smartphone'
   WHEN c.slug='tablets' THEN 'tablet'
   WHEN c.slug='wearables' THEN 'watch'
   WHEN c.slug='audio-headphones' OR c.slug='speakers' THEN 'audio'
   WHEN c.slug='chargers-adapters' OR c.slug='wireless-chargers' THEN 'charger'
   WHEN c.slug='tablet-keyboards' OR c.slug='keyboards' THEN 'keyboard'
   WHEN c.slug='tablet-stylus' OR c.slug='stylus-pens' THEN 'stylus'
   ELSE 'accessory'
 END || '.svg',
 'تصویرسازی مفهومی اختصاصی Pixelva برای ' || p.name_fa,
 'Original Pixelva category illustration for ' || p.name_en,
 'Pixelva Studio — Original Category Artwork',
 'https://github.com/pixelvawebdesign-collab/Pixelva/blob/main/public/media/devices/' || CASE
   WHEN c.slug='smartphones' THEN 'smartphone'
   WHEN c.slug='tablets' THEN 'tablet'
   WHEN c.slug='wearables' THEN 'watch'
   WHEN c.slug='audio-headphones' OR c.slug='speakers' THEN 'audio'
   WHEN c.slug='chargers-adapters' OR c.slug='wireless-chargers' THEN 'charger'
   WHEN c.slug='tablet-keyboards' OR c.slug='keyboards' THEN 'keyboard'
   WHEN c.slug='tablet-stylus' OR c.slug='stylus-pens' THEN 'stylus'
   ELSE 'accessory'
 END || '.svg',
 'https://github.com/pixelvawebdesign-collab/Pixelva/blob/main/public/media/ASSET-LICENSE.md',
 'approved',
 'Original Pixelva Studio vector artwork; generic category concept, not manufacturer product photography or an exact SKU render.',
 0
FROM public.products p
JOIN public.categories c ON c.id=p.category_id
WHERE p.publication_status='published'
AND NOT EXISTS (
 SELECT 1 FROM public.product_media m
 WHERE m.product_id=p.id AND m.media_type='image'
 AND m.source_name='Pixelva Studio — Original Category Artwork'
);
COMMIT;
