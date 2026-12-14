const supabaseUrl =
  process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey =
  process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export class SupabaseRestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "SupabaseRestError";
  }
}

export function supabaseRestUrl(resource: string, query: Record<string, string>) {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new SupabaseRestError("Supabase API is not configured", 503);
  }

  const url = new URL(`/rest/v1/${resource}`, supabaseUrl);
  for (const [key, value] of Object.entries(query)) {
    url.searchParams.set(key, value);
  }
  return url;
}

export async function supabaseRead<T>(
  resource: string,
  query: Record<string, string>,
  options: { revalidate?: number } = {},
): Promise<T> {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new SupabaseRestError("Supabase API is not configured", 503);
  }

  const cacheOptions = options.revalidate === 0
    ? { cache: "no-store" as const }
    : { next: { revalidate: options.revalidate ?? 60 } };

  const response = await fetch(supabaseRestUrl(resource, query), {
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${supabaseAnonKey}`,
      Accept: "application/json",
    },
    ...cacheOptions,
  });

  if (!response.ok) {
    throw new SupabaseRestError("Supabase data request failed", response.status);
  }

  return (await response.json()) as T;
}

export function apiError(error: unknown) {
  if (error instanceof SupabaseRestError) {
    return Response.json(
      { error: error.message },
      { status: error.status, headers: { "Cache-Control": "no-store" } },
    );
  }

  return Response.json(
    { error: "Unexpected server error" },
    { status: 500, headers: { "Cache-Control": "no-store" } },
  );
}
