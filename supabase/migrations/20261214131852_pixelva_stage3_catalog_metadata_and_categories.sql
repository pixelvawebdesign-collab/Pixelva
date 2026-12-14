-- Pixelva Stage 3 catalog metadata, category taxonomy and demo-fixture retirement.
BEGIN;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS product_family text, ADD COLUMN IF NOT EXISTS release_year integer, ADD COLUMN IF NOT EXISTS source_name text, ADD COLUMN IF NOT EXISTS source_url text, ADD COLUMN IF NOT EXISTS source_locale text, ADD COLUMN IF NOT EXISTS source_checked_at timestamptz, ADD COLUMN IF NOT EXISTS verification_status text NOT NULL DEFAULT 'pending_manual_review';
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='products_release_year_check') THEN ALTER TABLE public.products ADD CONSTRAINT products_release_year_check CHECK (release_year IS NULL OR release_year BETWEEN 2000 AND 2100); END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='products_verification_status_check') THEN ALTER TABLE public.products ADD CONSTRAINT products_verification_status_check CHECK (verification_status IN ('official_specs_verified','official_listing_verified','pending_manual_review','needs_reverification')); END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='products_source_url_check') THEN ALTER TABLE public.products ADD CONSTRAINT products_source_url_check CHECK (source_url IS NULL OR source_url ~* '^https?://'); END IF;
END $$;
CREATE INDEX IF NOT EXISTS idx_products_verification_status ON public.products(verification_status);
CREATE INDEX IF NOT EXISTS idx_products_category_publication ON public.products(category_id,publication_status);
INSERT INTO public.categories(slug,name_fa,name_en,parent_id,sort_order,is_active)
SELECT v.slug,v.name_fa,v.name_en,p.id,v.sort_order,true FROM (VALUES ('cases-covers','قاب و کاور','Cases & Covers','accessories',10,true),
('screen-protectors','محافظ صفحه‌نمایش','Screen Protectors','accessories',20,true),
('chargers-adapters','شارژر و آداپتور','Chargers & Adapters','accessories',30,true),
('cables','کابل و مبدل شارژ','Cables & Charging','accessories',40,true),
('power-banks','پاوربانک','Power Banks','accessories',50,true),
('wireless-chargers','شارژر بی‌سیم','Wireless Chargers','accessories',60,true),
('audio-headphones','هدفون و هندزفری','Audio & Headphones','accessories',70,true),
('speakers','اسپیکر','Speakers','accessories',80,true),
('stands-grips','پایه و نگهدارنده','Stands & Grips','accessories',90,true),
('car-accessories','لوازم جانبی خودرو','Car Accessories','accessories',100,true),
('hubs-adapters','هاب و مبدل','Hubs & Adapters','accessories',110,true),
('stylus-pens','قلم لمسی','Stylus & Pens','accessories',120,true),
('keyboards','کیبورد','Keyboards','accessories',130,true),
('tablet-cases','قاب و کیف تبلت','Tablet Cases & Folios','tablets',10,true),
('tablet-keyboards','کیبورد تبلت','Tablet Keyboards','tablets',20,true),
('tablet-stylus','قلم تبلت','Tablet Stylus','tablets',30,true),
('watch-bands','بند ساعت','Watch Bands','wearables',10,true),
('watch-chargers','شارژر ساعت','Watch Chargers','wearables',20,true),
('storage-memory','حافظه و ذخیره‌سازی','Storage & Memory','accessories',140,true),
('controllers','دسته بازی','Game Controllers','accessories',150,true),
('cleaning-care','نظافت و نگهداری','Cleaning & Care','accessories',160,true),
('connectivity-accessories','اتصال و شبکه','Connectivity Accessories','accessories',170,true)) AS v(slug,name_fa,name_en,parent_slug,sort_order,is_active) JOIN public.categories p ON p.slug=v.parent_slug
ON CONFLICT(slug) DO UPDATE SET name_fa=EXCLUDED.name_fa,name_en=EXCLUDED.name_en,parent_id=EXCLUDED.parent_id,sort_order=EXCLUDED.sort_order,is_active=true;
UPDATE public.products SET publication_status='archived',updated_at=now() WHERE slug IN ('demo-phone-pro','demo-tablet-air','demo-watch-one');
UPDATE public.offers SET offer_status='stale',expires_at=now() WHERE product_id IN (SELECT id FROM public.products WHERE slug IN ('demo-phone-pro','demo-tablet-air','demo-watch-one'));
UPDATE public.price_sources SET is_active=false WHERE slug='pixelva-demo-fixture';
UPDATE public.brands SET is_active=false WHERE slug='pixelva-demo';
COMMIT;