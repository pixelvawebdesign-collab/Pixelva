-- Tighten price-source metadata, price validity and demo-order invariants.
ALTER TABLE public.price_sources
  ADD COLUMN IF NOT EXISTS last_checked_at timestamptz,
  ADD COLUMN IF NOT EXISTS last_success_at timestamptz,
  ADD COLUMN IF NOT EXISTS terms_reviewed_at timestamptz,
  ADD COLUMN IF NOT EXISTS consecutive_failures integer NOT NULL DEFAULT 0;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'price_sources_consecutive_failures_nonnegative') THEN
    ALTER TABLE public.price_sources ADD CONSTRAINT price_sources_consecutive_failures_nonnegative CHECK (consecutive_failures >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'price_sources_base_url_http_check') THEN
    ALTER TABLE public.price_sources ADD CONSTRAINT price_sources_base_url_http_check CHECK (base_url ~* '^https?://');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'offers_currency_iso4217_check') THEN
    ALTER TABLE public.offers ADD CONSTRAINT offers_currency_iso4217_check CHECK (btrim(currency) ~ '^[A-Z]{3}$');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'offers_source_url_http_check') THEN
    ALTER TABLE public.offers ADD CONSTRAINT offers_source_url_http_check CHECK (source_product_url ~* '^https?://');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'offers_expiry_after_observed_check') THEN
    ALTER TABLE public.offers ADD CONSTRAINT offers_expiry_after_observed_check CHECK (expires_at IS NULL OR expires_at > observed_at);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'price_snapshots_currency_iso4217_check') THEN
    ALTER TABLE public.price_snapshots ADD CONSTRAINT price_snapshots_currency_iso4217_check CHECK (btrim(currency) ~ '^[A-Z]{3}$');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'exchange_rates_base_currency_iso4217_check') THEN
    ALTER TABLE public.exchange_rates ADD CONSTRAINT exchange_rates_base_currency_iso4217_check CHECK (btrim(base_currency) ~ '^[A-Z]{3}$');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'exchange_rates_quote_currency_iso4217_check') THEN
    ALTER TABLE public.exchange_rates ADD CONSTRAINT exchange_rates_quote_currency_iso4217_check CHECK (btrim(quote_currency) ~ '^[A-Z]{3}$');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'exchange_rates_distinct_currencies_check') THEN
    ALTER TABLE public.exchange_rates ADD CONSTRAINT exchange_rates_distinct_currencies_check CHECK (base_currency <> quote_currency);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'demo_orders_currency_iso4217_check') THEN
    ALTER TABLE public.demo_orders ADD CONSTRAINT demo_orders_currency_iso4217_check CHECK (btrim(currency) ~ '^[A-Z]{3}$');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'demo_order_items_currency_iso4217_check') THEN
    ALTER TABLE public.demo_order_items ADD CONSTRAINT demo_order_items_currency_iso4217_check CHECK (btrim(currency) ~ '^[A-Z]{3}$');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'demo_orders_cart_snapshot_array_check') THEN
    ALTER TABLE public.demo_orders ADD CONSTRAINT demo_orders_cart_snapshot_array_check CHECK (jsonb_typeof(cart_snapshot) = 'array');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'demo_order_items_quantity_limit_check') THEN
    ALTER TABLE public.demo_order_items ADD CONSTRAINT demo_order_items_quantity_limit_check CHECK (quantity BETWEEN 1 AND 100);
  END IF;
END $$;

ALTER TABLE public.demo_orders ALTER COLUMN currency SET NOT NULL;

DROP POLICY IF EXISTS "public can read offers for published products" ON public.offers;
CREATE POLICY "public can read valid offers for published products"
  ON public.offers FOR SELECT TO anon, authenticated
  USING (
    offer_status IN ('active', 'stale')
    AND (expires_at IS NULL OR expires_at > now())
    AND EXISTS (SELECT 1 FROM public.products p WHERE p.id = offers.product_id AND p.publication_status = 'published')
    AND EXISTS (SELECT 1 FROM public.price_sources s WHERE s.id = offers.source_id AND s.is_active = true)
  );

DROP POLICY IF EXISTS "public can read price history for published products" ON public.price_snapshots;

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

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
GRANT SELECT ON TABLE
  public.brands, public.categories, public.products, public.product_variants,
  public.product_media, public.price_sources, public.offers, public.exchange_rates
TO anon, authenticated;
REVOKE ALL ON TABLE public.demo_orders, public.demo_order_items, public.price_snapshots FROM anon, authenticated;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC, anon, authenticated;

CREATE INDEX IF NOT EXISTS price_sources_active_status_idx ON public.price_sources (is_active, last_checked_at DESC);
CREATE INDEX IF NOT EXISTS exchange_rates_public_pair_observed_idx ON public.exchange_rates (base_currency, quote_currency, observed_at DESC) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS offers_public_product_observed_idx ON public.offers (product_id, observed_at DESC) WHERE offer_status IN ('active', 'stale');

COMMENT ON TABLE public.price_snapshots IS 'Server-only price history. raw_payload is never exposed to anon/authenticated Data API roles.';
COMMENT ON TABLE public.demo_orders IS 'Demo-only order records; no payment or customer PII. Access only through trusted server-side code.';
COMMENT ON TABLE public.demo_order_items IS 'Immutable demo-order line-item snapshots; never exposed to public Data API roles.';
COMMENT ON COLUMN public.price_sources.consecutive_failures IS 'Consecutive failed ingestion checks; reset to zero after a successful source refresh.';
