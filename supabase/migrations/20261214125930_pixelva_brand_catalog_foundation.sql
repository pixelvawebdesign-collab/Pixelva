INSERT INTO public.brands (slug, name_fa, name_en, website_url, is_active)
VALUES
 ('apple', 'اپل', 'Apple', 'https://www.apple.com', true),
 ('samsung', 'سامسونگ', 'Samsung', 'https://www.samsung.com', true),
 ('xiaomi', 'شیائومی', 'Xiaomi', 'https://www.mi.com', true),
 ('google', 'گوگل', 'Google', 'https://store.google.com', true),
 ('oneplus', 'وان‌پلاس', 'OnePlus', 'https://www.oneplus.com', true),
 ('nothing', 'ناتینگ', 'Nothing', 'https://nothing.tech', true)
ON CONFLICT (slug) DO UPDATE SET
 name_fa=EXCLUDED.name_fa, name_en=EXCLUDED.name_en,
 website_url=EXCLUDED.website_url, is_active=true;
