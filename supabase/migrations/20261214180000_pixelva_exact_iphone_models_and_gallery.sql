-- Pixelva: correct the iPhone 18 family models and add the unreleased standard model as a clearly labelled concept.
BEGIN;

-- Correct the Pro page: replace the old Pro Max asset with the actual iPhone 18 Pro model.
UPDATE public.product_media m
SET media_url = CASE
      WHEN m.media_type = 'image' THEN 'https://media.sketchfab.com/models/15c2b8a3f9eb439e82ab706debc076bd/thumbnails/dc888175583843c894bbf82d2ea566e7/814d45c61ecf411c851ddd47b6ef0bfd.jpeg'
      ELSE 'https://sketchfab.com/models/15c2b8a3f9eb439e82ab706debc076bd/embed'
    END,
    source_name = 'Sketchfab — Apple iPhone 18 Pro Burgundy 2026',
    source_url = 'https://sketchfab.com/3d-models/apple-iphone-18-pro-burgundy-2026-15c2b8a3f9eb439e82ab706debc076bd',
    license_url = 'https://sketchfab.com/licenses',
    license_status = 'attribution_required',
    attribution = '"Apple iPhone 18 Pro Burgundy 2026" (https://sketchfab.com/3d-models/apple-iphone-18-pro-burgundy-2026-15c2b8a3f9eb439e82ab706debc076bd) by UnknownOrigin (https://sketchfab.com/UnknownOrigin) is offered under Sketchfab Free Standard License. The model is embedded through the Sketchfab viewer; the source GLB is not redistributed.',
    alt_fa = CASE WHEN m.media_type = 'image'
      THEN 'مدل سه‌بعدی دقیق iPhone 18 Pro رنگ Burgundy؛ رندر مستقل سازنده Sketchfab، نه عکس رسمی Apple.'
      ELSE 'مدل سه‌بعدی دقیق iPhone 18 Pro رنگ Burgundy؛ نمایش تعاملی از طریق Sketchfab.'
    END,
    alt_en = CASE WHEN m.media_type = 'image'
      THEN 'Exact-name iPhone 18 Pro Burgundy 3D model; independent Sketchfab render, not official Apple photography.'
      ELSE 'Exact-name iPhone 18 Pro Burgundy interactive model, embedded from Sketchfab.'
    END,
    sort_order = CASE WHEN m.media_type='image' THEN 0 ELSE 1 END
FROM public.products p
WHERE p.id = m.product_id
  AND p.slug = 'apple-iphone-18-pro'
  AND m.media_type IN ('image','model_3d');

-- Correct Pro Max with a separate, higher-detail model and its own render.
UPDATE public.product_media m
SET media_url = CASE
      WHEN m.media_type = 'image' THEN 'https://media.sketchfab.com/models/00c7189b1cb84cc79dc4d919400f3f03/thumbnails/4e9661c4a41d4498878cff2f7adcfb36/a88a2a12d1164425b2b06ec18341d8ee.jpeg'
      ELSE 'https://sketchfab.com/models/00c7189b1cb84cc79dc4d919400f3f03/embed'
    END,
    source_name = 'Sketchfab — iPhone 18 Pro Max',
    source_url = 'https://sketchfab.com/3d-models/iphone-18-pro-max-00c7189b1cb84cc79dc4d919400f3f03',
    license_url = 'https://creativecommons.org/licenses/by/4.0/',
    license_status = 'attribution_required',
    attribution = '"iPhone 18 Pro Max" (https://sketchfab.com/3d-models/iphone-18-pro-max-00c7189b1cb84cc79dc4d919400f3f03) by Ranguel (https://sketchfab.com/Ranguel) is licensed under Creative Commons Attribution 4.0 International.',
    alt_fa = CASE WHEN m.media_type = 'image'
      THEN 'مدل سه‌بعدی منطبق با iPhone 18 Pro Max؛ مدل مستقل Ranguel با جزئیات بالا، نه CAD رسمی Apple.'
      ELSE 'مدل سه‌بعدی منطبق با iPhone 18 Pro Max؛ نمایش تعاملی ۳۶۰ درجه.'
    END,
    alt_en = CASE WHEN m.media_type = 'image'
      THEN 'Exact-name iPhone 18 Pro Max 3D model by Ranguel; high-detail community model, not official Apple CAD.'
      ELSE 'Exact-name iPhone 18 Pro Max interactive 3D model.'
    END,
    sort_order = CASE WHEN m.media_type='image' THEN 0 ELSE 1 END
FROM public.products p
WHERE p.id = m.product_id
  AND p.slug = 'apple-iphone-18-pro-max'
  AND m.media_type IN ('image','model_3d');

-- The standard iPhone 18 has not been officially announced/released as of 2026-12-14.
-- Add it only as a community concept page, with no fabricated official specifications or price.
INSERT INTO public.products (
  brand_id, category_id, slug, name_fa, name_en,
  description_fa, description_en, product_family, specifications,
  publication_status, verification_status, source_name, source_url,
  source_locale, source_checked_at, release_year
)
SELECT
  'eecfc7a9-cd6d-4d08-842c-4d46d6a29013'::uuid,
  '33777de8-46e9-4171-ac5e-c623670214b4'::uuid,
  'apple-iphone-18',
  'آیفون ۱۸ — مدل مفهومی',
  'iPhone 18 — Concept Preview',
  'پیش‌نمایش مفهومی از iPhone 18 بر پایه مدل سه‌بعدی مستقل جامعه Sketchfab. تا ۱۴ دسامبر ۲۰۲۶ نسخه استاندارد iPhone 18 هنوز عرضه رسمی نشده است؛ طراحی و مشخصات نسخه نهایی ممکن است متفاوت باشد.',
  'Community-created concept preview for iPhone 18. As of December 14, 2026, the standard iPhone 18 has not been officially released; final design and specifications may differ.',
  'iPhone 18',
  '{"release_status":"Unreleased as of 2026-12-14; concept render only","specifications_status":"No official standard iPhone 18 specifications published yet"}'::jsonb,
  'published',
  'pending_manual_review',
  NULL,
  NULL,
  'en-US',
  NULL,
  NULL
WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE slug='apple-iphone-18');

-- Attach the exact-name fan-made concept model under CC BY 4.0 and preserve author credit.
INSERT INTO public.product_media (
  product_id, media_type, media_url, alt_fa, alt_en, source_name,
  source_url, license_url, license_status, attribution, sort_order
)
SELECT p.id, x.media_type, x.media_url, x.alt_fa, x.alt_en,
  'Sketchfab — iPhone 18 concept by Atif Animates',
  'https://sketchfab.com/3d-models/iphone-18-9754f562824148f48da20a0b5b8afbde',
  'https://creativecommons.org/licenses/by/4.0/',
  'attribution_required',
  '"iphone 18" (https://sketchfab.com/3d-models/iphone-18-9754f562824148f48da20a0b5b8afbde) by Atif Animates (https://sketchfab.com/m.atif0502) is licensed under Creative Commons Attribution 4.0 International. Community concept render; not official final hardware.',
  x.sort_order
FROM public.products p
CROSS JOIN (VALUES
  ('image'::text,
   'https://media.sketchfab.com/models/9754f562824148f48da20a0b5b8afbde/thumbnails/45c2d7e0846149e3b407c3127405e675/27cfbfdfc84c4467be03f9b29a6785ed.jpeg',
   'مدل مفهومی iPhone 18؛ رندر مستقل Atif Animates، نه تصویر محصول نهایی یا رسمی Apple.',
   'iPhone 18 concept render by Atif Animates; not an official or final Apple product image.',
   0),
  ('model_3d'::text,
   'https://sketchfab.com/models/9754f562824148f48da20a0b5b8afbde/embed',
   'مدل سه‌بعدی مفهومی iPhone 18؛ طرح طرف‌داری و پیش‌عرضه.',
   'iPhone 18 concept 3D viewer; fan-made pre-release visualization.',
   1)
) AS x(media_type,media_url,alt_fa,alt_en,sort_order)
WHERE p.slug='apple-iphone-18'
AND NOT EXISTS (
  SELECT 1 FROM public.product_media existing
  WHERE existing.product_id=p.id
    AND existing.media_type=x.media_type
    AND existing.source_url='https://sketchfab.com/3d-models/iphone-18-9754f562824148f48da20a0b5b8afbde'
);

COMMIT;