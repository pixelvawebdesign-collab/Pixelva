-- Index foreign-key lookup paths and common catalog/order query paths.
CREATE INDEX categories_parent_idx ON public.categories(parent_id);
CREATE INDEX products_brand_idx ON public.products(brand_id);
CREATE INDEX products_category_idx ON public.products(category_id);
CREATE INDEX products_status_idx ON public.products(publication_status);
CREATE INDEX variants_product_idx ON public.product_variants(product_id);
CREATE INDEX media_product_sort_idx ON public.product_media(product_id, sort_order);
CREATE INDEX product_media_variant_idx ON public.product_media(variant_id);
CREATE INDEX offers_product_observed_idx ON public.offers(product_id, observed_at DESC);
CREATE INDEX offers_source_idx ON public.offers(source_id);
CREATE INDEX offers_variant_idx ON public.offers(variant_id);
CREATE INDEX snapshots_offer_observed_idx ON public.price_snapshots(offer_id, observed_at DESC);
CREATE INDEX demo_orders_created_idx ON public.demo_orders(created_at DESC);
CREATE INDEX demo_order_items_order_idx ON public.demo_order_items(order_id);
CREATE INDEX demo_order_items_product_idx ON public.demo_order_items(product_id);
CREATE INDEX demo_order_items_variant_idx ON public.demo_order_items(variant_id);
