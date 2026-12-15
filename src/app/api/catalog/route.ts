import { apiError, supabaseRead } from "@/lib/supabase-rest";

export const revalidate = 60;

type CatalogProduct = {
  id: string;
  slug: string;
  name_fa: string;
  name_en: string;
  model_code: string | null;
  description_fa: string | null;
  description_en: string | null;
  specifications: Record<string, unknown>;
  product_family: string | null;
  release_year: number | null;
  source_name: string | null;
  source_url: string | null;
  source_locale: string | null;
  source_checked_at: string | null;
  verification_status: string;
  updated_at: string;
  brand: unknown;
  category: unknown;
  variants: unknown[];
  media: unknown[];
};

export async function GET() {
  try {
    const data = await supabaseRead<CatalogProduct[]>("products", {
      select:
        "id,slug,name_fa,name_en,model_code,description_fa,description_en,specifications,product_family,release_year,source_name,source_url,source_locale,source_checked_at,verification_status,updated_at,brand:brands(id,slug,name_fa,name_en,logo_url),category:categories(id,slug,name_fa,name_en,parent_id),variants:product_variants(id,sku,color_fa,color_en,storage_gb,attributes),media:product_media(id,media_type,media_url,alt_fa,alt_en,license_status,attribution,source_name,source_url,license_url,sort_order)",
      publication_status: "eq.published",
      order: "updated_at.desc",
      limit: "100",
    }, { revalidate: 60 });

    return Response.json(
      { data, count: data.length },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
    );
  } catch (error) {
    return apiError(error);
  }
}
