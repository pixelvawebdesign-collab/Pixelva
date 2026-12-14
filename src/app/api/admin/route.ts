const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const requestOrigin = new URL(request.url).origin;
  if (origin && origin !== requestOrigin) {
    return Response.json({ error: "Origin not allowed" }, { status: 403, headers: { "Cache-Control": "no-store" } });
  }

  const token = request.headers.get("x-admin-token") ?? "";
  if (token.length < 32 || token.length > 256) {
    return Response.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  if (!supabaseUrl || !anonKey) {
    return Response.json({ error: "Admin API is not configured" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const response = await fetch(`${supabaseUrl}/functions/v1/demo-admin`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": anonKey,
        "Authorization": `Bearer ${anonKey}`,
        "x-admin-token": token,
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const data = await response.json().catch(() => ({ error: "Invalid admin response" }));
    return Response.json(data, {
      status: response.status,
      headers: { "Cache-Control": "no-store", "Pragma": "no-cache" },
    });
  } catch {
    return Response.json({ error: "Admin service is unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
