CREATE TABLE IF NOT EXISTS public.admin_access_keys (
  id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
  token_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_access_keys ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.admin_access_keys FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.admin_access_keys TO service_role;

INSERT INTO public.brands (slug, name_fa, name_en, website_url, is_active)
VALUES ('pixelva-demo', 'پیکسلوا دمو', 'Pixelva Demo', 'https://pixelva.example', true)
ON CONFLICT (slug) DO UPDATE SET name_fa=EXCLUDED.name_fa, name_en=EXCLUDED.name_en, is_active=true;

INSERT INTO public.categories (slug, name_fa, name_en, sort_order, is_active)
VALUES
 ('smartphones', 'گوشی هوشمند', 'Smartphones', 10, true),
 ('tablets', 'تبلت', 'Tablets', 20, true),
 ('wearables', 'ساعت و گجت پوشیدنی', 'Wearables', 30, true),
 ('accessories', 'لوازم جانبی', 'Accessories', 40, true)
ON CONFLICT (slug) DO UPDATE SET name_fa=EXCLUDED.name_fa, name_en=EXCLUDED.name_en, sort_order=EXCLUDED.sort_order, is_active=true;

INSERT INTO public.price_sources (
 slug, name, market, base_url, access_type, free_tier_notes, is_active,
 terms_reviewed_at, last_checked_at, last_success_at, consecutive_failures
)
VALUES (
 'pixelva-demo-fixture',
 'Pixelva Demo Fixture — sample prices, not market offers',
 'DEMO',
 'https://pixelva.example/demo-fixtures',
 'manual',
 'نمایش آزمایشی صرف؛ قیمت‌ها واقعی نیستند و برای خرید یا تصمیم مالی قابل استفاده نیستند.',
 true, now(), now(), now(), 0
)
ON CONFLICT (slug) DO UPDATE SET
 name=EXCLUDED.name, market='DEMO', free_tier_notes=EXCLUDED.free_tier_notes, is_active=true;

WITH brand AS (SELECT id FROM public.brands WHERE slug='pixelva-demo'),
     phone AS (SELECT id FROM public.categories WHERE slug='smartphones')
INSERT INTO public.products (
 brand_id, category_id, slug, name_fa, name_en, model_code,
 description_fa, description_en, specifications, publication_status
)
SELECT brand.id, phone.id, 'demo-phone-pro', 'گوشی نمایشی پرو', 'Demo Phone Pro', 'PV-DEMO-PHONE-01',
 'محصول نمونه برای آزمایش تجربه فروشگاه؛ مشخصات و قیمت آن واقعی نیست.', 'A showcase-only sample product. Specifications and price are not real.', '{"display":"Demo display","connectivity":"Demo connectivity","demo":true}'::jsonb, 'published'
FROM brand, phone
ON CONFLICT (slug) DO UPDATE SET publication_status='published', updated_at=now();

WITH brand AS (SELECT id FROM public.brands WHERE slug='pixelva-demo'),
     tablet AS (SELECT id FROM public.categories WHERE slug='tablets')
INSERT INTO public.products (
 brand_id, category_id, slug, name_fa, name_en, model_code,
 description_fa, description_en, specifications, publication_status
)
SELECT brand.id, tablet.id, 'demo-tablet-air', 'تبلت نمایشی ایر', 'Demo Tablet Air', 'PV-DEMO-TABLET-01',
 'محصول نمونه برای آزمایش تجربه فروشگاه؛ مشخصات و قیمت آن واقعی نیست.', 'A showcase-only sample product. Specifications and price are not real.', '{"screen":"Demo screen","connectivity":"Demo connectivity","demo":true}'::jsonb, 'published'
FROM brand, tablet
ON CONFLICT (slug) DO UPDATE SET publication_status='published', updated_at=now();

WITH brand AS (SELECT id FROM public.brands WHERE slug='pixelva-demo'),
     watch AS (SELECT id FROM public.categories WHERE slug='wearables')
INSERT INTO public.products (
 brand_id, category_id, slug, name_fa, name_en, model_code,
 description_fa, description_en, specifications, publication_status
)
SELECT brand.id, watch.id, 'demo-watch-one', 'ساعت نمایشی وان', 'Demo Watch One', 'PV-DEMO-WATCH-01',
 'محصول نمونه برای آزمایش تجربه فروشگاه؛ مشخصات و قیمت آن واقعی نیست.', 'A showcase-only sample product. Specifications and price are not real.', '{"sensors":"Demo sensors","compatibility":"Demo compatibility","demo":true}'::jsonb, 'published'
FROM brand, watch
ON CONFLICT (slug) DO UPDATE SET publication_status='published', updated_at=now();

INSERT INTO public.product_variants (product_id, sku, color_fa, color_en, attributes, is_active)
SELECT p.id, 'PV-DEMO-' || upper(replace(p.slug,'-','')), 'بنفش', 'Violet', '{"demo":true}'::jsonb, true
FROM public.products p
WHERE p.slug IN ('demo-phone-pro','demo-tablet-air','demo-watch-one')
AND NOT EXISTS (SELECT 1 FROM public.product_variants v WHERE v.product_id=p.id);

WITH source AS (SELECT id FROM public.price_sources WHERE slug='pixelva-demo-fixture')
INSERT INTO public.offers (
 product_id, variant_id, source_id, source_product_url, seller_name,
 price, currency, availability, offer_status, observed_at, expires_at
)
SELECT p.id, NULL, source.id, 'https://pixelva.example/demo-fixtures/' || p.slug,
 'Pixelva Demo (not a real seller)',
 CASE p.slug WHEN 'demo-phone-pro' THEN 1.00 WHEN 'demo-tablet-air' THEN 2.00 ELSE 3.00 END,
 'USD', 'in_stock', 'active', now(), now() + interval '365 days'
FROM public.products p, source
WHERE p.slug IN ('demo-phone-pro','demo-tablet-air','demo-watch-one')
AND NOT EXISTS (
 SELECT 1 FROM public.offers o
 WHERE o.product_id=p.id AND o.source_id=source.id AND o.offer_status='active'
);
