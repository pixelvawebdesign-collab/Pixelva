import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const secretKeys = (() => {
  try {
    return JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}") as Record<string, string>;
  } catch {
    return {};
  }
})();
const serviceKey =
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
  secretKeys.default ??
  Object.values(secretKeys)[0];

const allowedOrigins = new Set([
  "https://pixelva-production.up.railway.app",
  "http://localhost:3000",
]);

const headersFor = (origin: string | null) => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type, x-admin-token",
    "Vary": "Origin",
  };
  if (origin && allowedOrigins.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
};

const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers });

const digest = async (value: string) => {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
};

const safeEqual = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const cleanText = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin");
  const headers = headersFor(origin);

  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, headers);
  if (origin && !allowedOrigins.has(origin)) return json({ error: "Origin not allowed" }, 403, headers);

  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > 64_000) {
    return json({ error: "Request body is too large" }, 413, headers);
  }

  let body: Record<string, unknown>;
  try {
    const parsed = JSON.parse(raw);
    if (!isRecord(parsed)) throw new Error("Invalid body");
    body = parsed;
  } catch {
    return json({ error: "Invalid JSON body" }, 400, headers);
  }

  if (!supabaseUrl || !serviceKey) {
    console.error("Demo admin service credentials are not configured");
    return json({ error: "Admin service is temporarily unavailable" }, 503, headers);
  }

  const token = request.headers.get("x-admin-token") ?? "";
  if (token.length < 32 || token.length > 256) return json({ error: "Unauthorized" }, 401, headers);

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: credential, error: credentialError } = await supabase
    .from("admin_access_keys")
    .select("token_hash")
    .eq("id", true)
    .maybeSingle();

  if (credentialError || !credential?.token_hash) {
    console.error("Admin credential lookup failed", credentialError?.code);
    return json({ error: "Admin access is not configured" }, 503, headers);
  }

  const presentedHash = await digest(token);
  if (!safeEqual(presentedHash, credential.token_hash)) {
    return json({ error: "Unauthorized" }, 401, headers);
  }

  const action = cleanText(body.action, 40);

  if (action === "dashboard") {
    const [products, categories, brands, orders, sources, offers] = await Promise.all([
      supabase.from("products").select("*,brand:brands(id,slug,name_fa,name_en),category:categories(id,slug,name_fa,name_en),variants:product_variants(id,sku,color_fa,color_en,is_active),media:product_media(id,media_type,media_url,license_status)").order("updated_at", { ascending: false }).limit(200),
      supabase.from("categories").select("*").order("sort_order").limit(100),
      supabase.from("brands").select("*").order("name_en").limit(100),
      supabase.from("demo_orders").select("*,items:demo_order_items(*)").order("created_at", { ascending: false }).limit(100),
      supabase.from("price_sources").select("*").order("name").limit(100),
      supabase.from("offers").select("id,product_id,variant_id,source_id,price,currency,availability,offer_status,observed_at,expires_at,source:price_sources(id,name,market,is_active),product:products(id,slug,name_fa,name_en)").order("observed_at", { ascending: false }).limit(300),
    ]);
    const failure = [products, categories, brands, orders, sources, offers].find((item) => item.error);
    if (failure?.error) {
      console.error("Admin dashboard query failed", failure.error.code);
      return json({ error: "Unable to load admin dashboard" }, 500, headers);
    }
    return json({
      data: {
        products: products.data ?? [],
        categories: categories.data ?? [],
        brands: brands.data ?? [],
        orders: orders.data ?? [],
        sources: sources.data ?? [],
        offers: offers.data ?? [],
        generated_at: new Date().toISOString(),
      },
    }, 200, headers);
  }

  if (action === "save_product") {
    const input = body.product;
    if (!isRecord(input)) return json({ error: "Product payload is required" }, 400, headers);
    const slug = cleanText(input.slug, 90).toLowerCase();
    const nameFa = cleanText(input.name_fa, 160);
    const nameEn = cleanText(input.name_en, 160);
    const status = cleanText(input.publication_status, 20) || "draft";
    const verification = cleanText(input.verification_status, 40) || "pending_manual_review";
    const sourceUrl = cleanText(input.source_url, 500);
    const releaseYear = input.release_year == null || input.release_year === "" ? null : Number(input.release_year);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !nameFa || !nameEn) {
      return json({ error: "Slug and Persian/English product names are required" }, 400, headers);
    }
    if (!["draft", "published", "archived"].includes(status)) {
      return json({ error: "Invalid publication status" }, 400, headers);
    }
    if (!["official_specs_verified", "official_listing_verified", "pending_manual_review", "needs_reverification"].includes(verification)) return json({ error: "Invalid verification status" }, 400, headers);
    if (sourceUrl && !/^https?:\/\//i.test(sourceUrl)) return json({ error: "Source URL must use HTTP or HTTPS" }, 400, headers);
    if (releaseYear !== null && (!Number.isInteger(releaseYear) || releaseYear < 2000 || releaseYear > 2100)) return json({ error: "Invalid product release year" }, 400, headers);
    const specifications = isRecord(input.specifications) ? input.specifications : {};
    const payload = {
      ...(typeof input.id === "string" && input.id ? { id: input.id } : {}),
      slug,
      name_fa: nameFa,
      name_en: nameEn,
      brand_id: typeof input.brand_id === "string" && input.brand_id ? input.brand_id : null,
      category_id: typeof input.category_id === "string" && input.category_id ? input.category_id : null,
      model_code: cleanText(input.model_code, 100) || null,
      description_fa: cleanText(input.description_fa, 2000) || null,
      description_en: cleanText(input.description_en, 2000) || null,
      specifications,
      product_family: cleanText(input.product_family, 120) || null,
      release_year: releaseYear,
      source_name: cleanText(input.source_name, 160) || null,
      source_url: sourceUrl || null,
      source_locale: cleanText(input.source_locale, 24) || null,
      source_checked_at: sourceUrl ? new Date().toISOString() : null,
      verification_status: verification,
      publication_status: status,
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabase.from("products").upsert(payload).select("*").single();
    if (error) {
      console.error("Product save failed", error.code);
      return json({ error: error.code === "23505" ? "این شناسه یا نامک قبلاً استفاده شده است." : "ذخیره محصول انجام نشد." }, 400, headers);
    }
    return json({ data }, 200, headers);
  }

  if (action === "archive_product") {
    const id = cleanText(body.id, 64);
    if (!id) return json({ error: "Product id is required" }, 400, headers);
    const { data, error } = await supabase.from("products")
      .update({ publication_status: "archived", updated_at: new Date().toISOString() })
      .eq("id", id).select("id,slug,publication_status").single();
    if (error) return json({ error: "Unable to archive product" }, 400, headers);
    return json({ data }, 200, headers);
  }

  if (action === "save_category") {
    const input = body.category;
    if (!isRecord(input)) return json({ error: "Category payload is required" }, 400, headers);
    const slug = cleanText(input.slug, 90).toLowerCase();
    const nameFa = cleanText(input.name_fa, 120);
    const nameEn = cleanText(input.name_en, 120);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !nameFa || !nameEn) {
      return json({ error: "Slug and Persian/English category names are required" }, 400, headers);
    }
    const payload = {
      ...(typeof input.id === "string" ? { id: input.id } : {}),
      slug, name_fa: nameFa, name_en: nameEn,
      parent_id: typeof input.parent_id === "string" && input.parent_id ? input.parent_id : null,
      description_fa: cleanText(input.description_fa, 500) || null,
      description_en: cleanText(input.description_en, 500) || null,
      sort_order: typeof input.sort_order === "number" && Number.isInteger(input.sort_order) ? input.sort_order : 0,
      is_active: input.is_active !== false,
    };
    const { data, error } = await supabase.from("categories").upsert(payload).select("*").single();
    if (error) {
      console.error("Category save failed", error.code);
      return json({ error: error.code === "23505" ? "این شناسه یا نامک قبلاً استفاده شده است." : "ذخیره دسته‌بندی انجام نشد." }, 400, headers);
    }
    return json({ data }, 200, headers);
  }

  if (action === "archive_category") {
    const id = cleanText(body.id, 64);
    if (!id) return json({ error: "Category id is required" }, 400, headers);
    const { data, error } = await supabase.from("categories")
      .update({ is_active: false }).eq("id", id).select("id,slug,is_active").single();
    if (error) return json({ error: "Unable to deactivate category" }, 400, headers);
    return json({ data }, 200, headers);
  }

  if (action === "rotate_token") {
    const nextToken = Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map((byte) => byte.toString(16).padStart(2, "0")).join("");
    const { error } = await supabase.from("admin_access_keys")
      .update({ token_hash: await digest(nextToken), updated_at: new Date().toISOString() })
      .eq("id", true);
    if (error) return json({ error: "Unable to rotate admin access token" }, 500, headers);
    return json({ data: { token: nextToken } }, 200, headers);
  }

  return json({ error: "Unknown admin action" }, 400, headers);
});
