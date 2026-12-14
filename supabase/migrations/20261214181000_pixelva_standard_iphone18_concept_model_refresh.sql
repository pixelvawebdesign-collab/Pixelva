BEGIN;
UPDATE public.product_media m
SET media_url = CASE
      WHEN m.media_type='image' THEN 'https://media.sketchfab.com/models/277f42d6bdd14cf08b47079311575ecb/thumbnails/886d16246a3f4a27bba954497424971b/cd0e4c94356b4b9488d7aed40ff2c1e6.jpeg'
      ELSE 'https://sketchfab.com/models/277f42d6bdd14cf08b47079311575ecb/embed'
    END,
    source_name='Sketchfab — iPhone 18 concept by Ranguel',
    source_url='https://sketchfab.com/3d-models/iphone-18-277f42d6bdd14cf08b47079311575ecb',
    license_url='https://creativecommons.org/licenses/by/4.0/',
    license_status='attribution_required',
    attribution='"iPhone 18" (https://sketchfab.com/3d-models/iphone-18-277f42d6bdd14cf08b47079311575ecb) by Ranguel (https://sketchfab.com/Ranguel) is licensed under Creative Commons Attribution 4.0 International. Community-created conceptual visualization; not official final hardware.',
    alt_fa=CASE WHEN m.media_type='image'
      THEN 'مدل سه‌بعدی مفهومی iPhone 18 با جزئیات بالا؛ اثر مستقل Ranguel، نه محصول نهایی یا تصویر رسمی Apple.'
      ELSE 'مدل سه‌بعدی مفهومی iPhone 18؛ نمایش تعاملی از مدل مستقل Ranguel.'
    END,
    alt_en=CASE WHEN m.media_type='image'
      THEN 'High-detail conceptual iPhone 18 3D model by Ranguel; not final retail hardware or official Apple photography.'
      ELSE 'High-detail iPhone 18 concept model by Ranguel; interactive 3D viewer.'
    END,
    sort_order=CASE WHEN m.media_type='image' THEN 0 ELSE 1 END
FROM public.products p
WHERE p.id=m.product_id
  AND p.slug='apple-iphone-18'
  AND m.source_name='Sketchfab — iPhone 18 concept by Atif Animates';
COMMIT;