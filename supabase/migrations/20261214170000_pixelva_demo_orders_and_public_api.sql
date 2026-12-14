-- Pixelva secure demo-order RPC.
-- The function is deliberately public-callable, but it accepts no client prices,
-- writes no personal data, verifies live catalog offers, and rate-limits by caller IP.

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
CREATE TABLE IF NOT EXISTS private.demo_order_rate_limits (
  client_ip text PRIMARY KEY,
  window_started_at timestamptz NOT NULL DEFAULT now(),
  request_count integer NOT NULL DEFAULT 0,
  CONSTRAINT demo_order_rate_count_nonnegative CHECK (request_count >= 0)
);
ALTER TABLE private.demo_order_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private.demo_order_rate_limits FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.create_demo_order(
  p_items jsonb,
  p_currency text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_headers jsonb;
  v_ip text;
  v_count integer;
  v_window timestamptz;
  v_item jsonb;
  v_product_id uuid;
  v_variant_id uuid;
  v_quantity integer;
  v_currency text;
  v_offer record;
  v_lines jsonb := '[]'::jsonb;
  v_snapshot jsonb := '[]'::jsonb;
  v_subtotal numeric(14,2) := 0;
  v_order_id uuid;
  v_order_number text;
  v_line jsonb;
BEGIN
  IF jsonb_typeof(p_items) IS DISTINCT FROM 'array'
     OR jsonb_array_length(p_items) < 1
     OR jsonb_array_length(p_items) > 20 THEN
    RAISE EXCEPTION 'Cart must contain between 1 and 20 items' USING ERRCODE = '22023';
  END IF;

  v_currency := upper(btrim(coalesce(p_currency, '')));
  IF v_currency !~ '^[A-Z]{3}$' THEN
    RAISE EXCEPTION 'Currency must be a three-letter ISO code' USING ERRCODE = '22023';
  END IF;

  v_headers := coalesce(
    nullif(current_setting('request.headers', true), '')::jsonb,
    '{}'::jsonb
  );
  v_ip := coalesce(
    nullif(v_headers->>'cf-connecting-ip', ''),
    nullif(split_part(coalesce(v_headers->>'x-forwarded-for', ''), ',', 1), ''),
    nullif(v_headers->>'x-real-ip', ''),
    'unknown'
  );
  v_ip := left(v_ip, 64);

  -- Serialize requests from the same IP to make the rate-limit check atomic.
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_ip, 0));
  SELECT r.request_count, r.window_started_at
    INTO v_count, v_window
    FROM private.demo_order_rate_limits r
    WHERE r.client_ip = v_ip
    FOR UPDATE;

  IF NOT FOUND THEN
    INSERT INTO private.demo_order_rate_limits(client_ip, window_started_at, request_count)
    VALUES (v_ip, now(), 1);
  ELSIF v_window < now() - interval '15 minutes' THEN
    UPDATE private.demo_order_rate_limits
      SET window_started_at = now(), request_count = 1
      WHERE client_ip = v_ip;
  ELSIF v_count >= 5 THEN
    RAISE EXCEPTION 'Demo order rate limit exceeded; try again later' USING ERRCODE = 'P0001';
  ELSE
    UPDATE private.demo_order_rate_limits
      SET request_count = request_count + 1
      WHERE client_ip = v_ip;
  END IF;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    BEGIN
      v_product_id := (v_item->>'product_id')::uuid;
      v_variant_id := nullif(v_item->>'variant_id', '')::uuid;
      v_quantity := (v_item->>'quantity')::integer;
    EXCEPTION WHEN OTHERS THEN
      RAISE EXCEPTION 'Each cart item requires valid product_id, optional variant_id and integer quantity'
        USING ERRCODE = '22023';
    END;

    IF v_quantity IS NULL OR v_quantity < 1 OR v_quantity > 100 THEN
      RAISE EXCEPTION 'Item quantity must be between 1 and 100' USING ERRCODE = '22023';
    END IF;

    IF v_variant_id IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM public.product_variants pv
      WHERE pv.id = v_variant_id
        AND pv.product_id = v_product_id
        AND pv.is_active = true
    ) THEN
      RAISE EXCEPTION 'Selected product variant is not available' USING ERRCODE = '22023';
    END IF;

    SELECT
      o.id AS offer_id,
      o.price,
      o.currency,
      o.source_product_url,
      o.seller_name,
      o.observed_at,
      p.name_fa,
      p.name_en
    INTO v_offer
    FROM public.offers o
    JOIN public.products p ON p.id = o.product_id
    JOIN public.price_sources s ON s.id = o.source_id
    WHERE o.product_id = v_product_id
      AND o.variant_id IS NOT DISTINCT FROM v_variant_id
      AND o.offer_status = 'active'
      AND (o.expires_at IS NULL OR o.expires_at > now())
      AND p.publication_status = 'published'
      AND s.is_active = true
      AND o.currency = v_currency
    ORDER BY o.observed_at DESC
    LIMIT 1;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'No current offer is available for one of the selected items in the requested currency'
        USING ERRCODE = '22023';
    END IF;

    v_subtotal := v_subtotal + (v_offer.price * v_quantity);
    v_lines := v_lines || jsonb_build_array(jsonb_build_object(
      'product_id', v_product_id,
      'variant_id', v_variant_id,
      'product_name', coalesce(nullif(v_offer.name_en, ''), v_offer.name_fa),
      'quantity', v_quantity,
      'unit_price', v_offer.price,
      'currency', v_currency,
      'offer_id', v_offer.offer_id
    ));
    v_snapshot := v_snapshot || jsonb_build_array(jsonb_build_object(
      'product_id', v_product_id,
      'variant_id', v_variant_id,
      'product_name', coalesce(nullif(v_offer.name_en, ''), v_offer.name_fa),
      'quantity', v_quantity,
      'unit_price', v_offer.price,
      'currency', v_currency,
      'source_url', v_offer.source_product_url,
      'seller_name', v_offer.seller_name,
      'observed_at', v_offer.observed_at
    ));
  END LOOP;

  v_order_number := 'PV-DEMO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
  INSERT INTO public.demo_orders(order_number, status, currency, subtotal, cart_snapshot)
  VALUES (v_order_number, 'demo_pending', v_currency, v_subtotal, v_snapshot)
  RETURNING id INTO v_order_id;

  FOR v_line IN SELECT value FROM jsonb_array_elements(v_lines)
  LOOP
    INSERT INTO public.demo_order_items(
      order_id, product_id, variant_id, product_name_snapshot,
      quantity, unit_price, currency
    )
    VALUES (
      v_order_id,
      (v_line->>'product_id')::uuid,
      nullif(v_line->>'variant_id', '')::uuid,
      v_line->>'product_name',
      (v_line->>'quantity')::integer,
      (v_line->>'unit_price')::numeric,
      v_currency
    );
  END LOOP;

  -- Opportunistically prune only old rate-limit rows; no order data is removed.
  DELETE FROM private.demo_order_rate_limits
  WHERE window_started_at < now() - interval '2 days';

  RETURN jsonb_build_object(
    'id', v_order_id,
    'order_number', v_order_number,
    'status', 'demo_pending',
    'currency', v_currency,
    'subtotal', v_subtotal,
    'item_count', jsonb_array_length(v_lines),
    'demo_only', true
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.create_demo_order(jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_demo_order(jsonb, text) TO anon, authenticated;
GRANT USAGE ON SCHEMA public TO anon, authenticated;
COMMENT ON FUNCTION public.create_demo_order(jsonb, text) IS
  'Creates a non-payment demo order using server-verified active offers. No customer PII or client-supplied prices are accepted. Rate limited to 5 calls per IP per 15 minutes.';
