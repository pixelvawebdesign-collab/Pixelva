-- Free Standard media must be displayed only through the Sketchfab viewer, not copied as a standalone thumbnail.
DELETE FROM public.product_media m
USING public.products p
WHERE p.id=m.product_id
  AND p.slug='apple-iphone-18-pro'
  AND m.media_type='image'
  AND m.source_name='Sketchfab — Apple iPhone 18 Pro Burgundy 2026';