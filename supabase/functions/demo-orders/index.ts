import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const serviceKey =
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
  (() => {
    try {
      return JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}").default;
    } catch {
      return undefined;
    }
  })();

const allowedOrigins = new Set([
  "https://pixelva-production.up.railway.app",
  "http://localhost:3000",
]);

function corsHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    Vary: "Origin",
  };
  if (origin && allowedOrigins.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin");
  const cors = corsHeaders(origin);

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: cors });
  }
  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405, headers: cors });
  }
  if (origin && !allowedOrigins.has(origin)) {
    return Response.json({ error: "Origin not allowed" }, { status: 403, headers: cors });
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > 16_384) {
    return Response.json({ error: "Request body is too large" }, { status: 413, headers: cors });
  }

  let body: { items?: unknown; currency?: unknown };
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 16_384) {
      return Response.json({ error: "Request body is too large" }, { status: 413, headers: cors });
    }
    body = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400, headers: cors });
  }

  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 20) {
    return Response.json({ error: "Cart must contain between 1 and 20 items" }, { status: 400, headers: cors });
  }
  if (typeof body.currency !== "string" || !/^[A-Za-z]{3}$/.test(body.currency.trim())) {
    return Response.json({ error: "Currency must be a three-letter ISO code" }, { status: 400, headers: cors });
  }

  // Supabase's edge proxy provides cf-connecting-ip; x-forwarded-for is the fallback.
  const clientIp =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip");
  if (!clientIp) {
    return Response.json({ error: "Unable to verify client network address" }, { status: 503, headers: cors });
  }

  if (!supabaseUrl || !serviceKey) {
    console.error("Supabase server credentials are not configured for demo-orders");
    return Response.json({ error: "Order service is temporarily unavailable" }, { status: 503, headers: cors });
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Commit the attempt in its own DB transaction, so invalid carts cannot roll back the rate limit.
  const { data: allowed, error: rateError } = await supabase.rpc("check_demo_order_rate_limit", {
    p_client_ip: clientIp.slice(0, 64),
  });
  if (rateError) {
    console.error("Demo order rate-limit check failed", { code: rateError.code });
    return Response.json({ error: "Order service is temporarily unavailable" }, { status: 503, headers: cors });
  }
  if (allowed !== true) {
    return Response.json({ error: "Too many demo order attempts. Please try again later." }, { status: 429, headers: cors });
  }

  const { data, error } = await supabase.rpc("create_demo_order", {
    p_items: body.items,
    p_currency: body.currency.trim().toUpperCase(),
  });

  if (error) {
    if (error.code === "22023" || error.code === "22P02") {
      return Response.json({ error: error.message }, { status: 400, headers: cors });
    }
    console.error("Demo order RPC failed", { code: error.code });
    return Response.json({ error: "Unable to create demo order" }, { status: 500, headers: cors });
  }

  return Response.json({ data }, { status: 201, headers: cors });
});
