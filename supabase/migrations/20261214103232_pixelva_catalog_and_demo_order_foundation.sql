-- Initial Pixelva catalog, pricing and demo-order schema.
CREATE TABLE public.brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_fa text NOT NULL,
  name_en text NOT NULL,
  website_url text,
  logo_url text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  slug text NOT NULL UNIQUE,
  name_fa text NOT NULL,
  name_en text NOT NULL,
  description_fa text,
  description_en text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id uuid REFERENCES public.brands(id) ON DELETE RESTRICT,
  category_id uuid REFERENCES public.categories(id) ON DELETE RESTRICT,
  slug text NOT NULL UNIQUE,
  name_fa text NOT NULL,
  name_en text NOT NULL,
  model_code text,
  description_fa text,
  description_en text,
  release_date date,
  specifications jsonb NOT NULL DEFAULT '{}'::jsonb,
  publication_status text NOT NULL DEFAULT 'draft'
    CHECK (publication_status IN ('draft','published','archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sku text UNIQUE,
  model_number text,
  color_fa text,
  color_en text,
  storage_gb integer CHECK (storage_gb IS NULL OR storage_gb > 0),
  attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.product_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id uuid REFERENCES public.product_variants(id) ON DELETE SET NULL,
  media_type text NOT NULL CHECK (media_type IN ('image','model_3d','video')),
  media_url text NOT NULL,
  alt_fa text,
  alt_en text,
  source_name text,
  source_url text,
  license_url text,
  license_status text NOT NULL DEFAULT 'pending'
    CHECK (license_status IN ('pending','approved','attribution_required','restricted','rejected')),
  attribution text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.price_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  market text NOT NULL,
  base_url text NOT NULL,
  api_docs_url text,
  terms_url text,
  access_type text NOT NULL DEFAULT 'public'
    CHECK (access_type IN ('public','api_key','oauth','manual')),
  free_tier_notes text,
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id uuid REFERENCES public.product_variants(id) ON DELETE SET NULL,
  source_id uuid NOT NULL REFERENCES public.price_sources(id) ON DELETE RESTRICT,
  source_product_url text NOT NULL,
  seller_name text,
  price numeric(14,2) NOT NULL CHECK (price >= 0),
  currency char(3) NOT NULL,
  availability text NOT NULL DEFAULT 'unknown'
    CHECK (availability IN ('in_stock','out_of_stock','preorder','unknown')),
  offer_status text NOT NULL DEFAULT 'active'
    CHECK (offer_status IN ('active','stale','unavailable','removed')),
  observed_at timestamptz NOT NULL,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.price_snapshots (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  offer_id uuid NOT NULL REFERENCES public.offers(id) ON DELETE CASCADE,
  price numeric(14,2) NOT NULL CHECK (price >= 0),
  currency char(3) NOT NULL,
  availability text NOT NULL DEFAULT 'unknown',
  observed_at timestamptz NOT NULL,
  raw_payload jsonb
);

CREATE TABLE public.exchange_rates (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  base_currency char(3) NOT NULL,
  quote_currency char(3) NOT NULL,
  rate numeric(20,8) NOT NULL CHECK (rate > 0),
  source_name text NOT NULL,
  observed_at timestamptz NOT NULL,
  is_public boolean NOT NULL DEFAULT false,
  CHECK (base_currency <> quote_currency)
);

CREATE TABLE public.demo_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'demo_pending'
    CHECK (status IN ('demo_pending','demo_confirmed','demo_cancelled')),
  currency char(3),
  subtotal numeric(14,2) NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
  cart_snapshot jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.demo_order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.demo_orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  variant_id uuid REFERENCES public.product_variants(id) ON DELETE SET NULL,
  product_name_snapshot text NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price numeric(14,2) NOT NULL CHECK (unit_price >= 0),
  currency char(3) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exchange_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demo_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demo_order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public can read brands used by published products"
  ON public.brands FOR SELECT TO anon, authenticated
  USING (is_active AND EXISTS (
    SELECT 1 FROM public.products p
    WHERE p.brand_id = brands.id AND p.publication_status = 'published'
  ));
CREATE POLICY "public can read active categories"
  ON public.categories FOR SELECT TO anon, authenticated USING (is_active);
CREATE POLICY "public can read published products"
  ON public.products FOR SELECT TO anon, authenticated
  USING (publication_status = 'published');
CREATE POLICY "public can read active variants of published products"
  ON public.product_variants FOR SELECT TO anon, authenticated
  USING (is_active AND EXISTS (
    SELECT 1 FROM public.products p
    WHERE p.id = product_variants.product_id AND p.publication_status = 'published'
  ));
CREATE POLICY "public can read approved media of published products"
  ON public.product_media FOR SELECT TO anon, authenticated
  USING (license_status IN ('approved','attribution_required') AND EXISTS (
    SELECT 1 FROM public.products p
    WHERE p.id = product_media.product_id AND p.publication_status = 'published'
  ));
CREATE POLICY "public can read active price sources"
  ON public.price_sources FOR SELECT TO anon, authenticated USING (is_active);
CREATE POLICY "public can read offers for published products"
  ON public.offers FOR SELECT TO anon, authenticated
  USING (
    offer_status IN ('active','stale')
    AND EXISTS (SELECT 1 FROM public.products p WHERE p.id = offers.product_id AND p.publication_status = 'published')
    AND EXISTS (SELECT 1 FROM public.price_sources s WHERE s.id = offers.source_id AND s.is_active)
  );
CREATE POLICY "public can read price history for published products"
  ON public.price_snapshots FOR SELECT TO anon, authenticated
  USING (EXISTS (
    SELECT 1 FROM public.offers o
    JOIN public.products p ON p.id = o.product_id
    JOIN public.price_sources s ON s.id = o.source_id
    WHERE o.id = price_snapshots.offer_id
      AND p.publication_status = 'published'
      AND s.is_active
  ));
CREATE POLICY "public can read public exchange rates"
  ON public.exchange_rates FOR SELECT TO anon, authenticated USING (is_public);

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT ON TABLE
  public.brands, public.categories, public.products, public.product_variants,
  public.product_media, public.price_sources, public.offers, public.price_snapshots,
  public.exchange_rates
TO anon, authenticated;
REVOKE ALL ON TABLE public.demo_orders, public.demo_order_items FROM anon, authenticated;
