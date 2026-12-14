import { apiError, supabaseRead } from "@/lib/supabase-rest";

export const revalidate = 60;

type PriceOffer = {
  id: string;
  product_id: string;
  variant_id: string | null;
  source_product_url: string;
  seller_name: string | null;
  price: string | number;
  currency: string;
  availability: string;
  offer_status: "active" | "stale" | "unavailable" | "removed";
  observed_at: string;
  expires_at: string | null;
  source: { name: string; market: string; base_url: string };
};

export async function GET() {
  try {
    const offers = await supabaseRead<PriceOffer[]>("offers", {
      select:
        "id,product_id,variant_id,source_product_url,seller_name,price,currency,availability,offer_status,observed_at,expires_at,source:price_sources(name,market,base_url)",
      offer_status: "in.(active,stale)",
      order: "observed_at.desc",
      limit: "500",
    });

    const now = Date.now();
    const data = offers.filter(
      (offer) => !offer.expires_at || new Date(offer.expires_at).getTime() > now,
    );

    return Response.json(
      { data, count: data.length, generated_at: new Date(now).toISOString() },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=180" } },
    );
  } catch (error) {
    return apiError(error);
  }
}
