import { notFound } from "next/navigation";
import ProductDetail from "@/components/product-detail";
import { supabaseRead } from "@/lib/supabase-rest";

type ProductRecord = {
  id: string; slug: string; name_fa: string; name_en: string; model_code: string | null;
  description_fa: string | null; description_en: string | null; specifications: Record<string, unknown> | null;
  product_family: string | null; release_year: number | null; source_name: string | null; source_url: string | null;
  source_locale: string | null; source_checked_at: string | null; verification_status: string;
  brand: { name_fa: string; name_en: string } | null;
  category: { slug: string; name_fa: string; name_en: string } | null;
  variants: { id: string; sku: string | null; model_number: string | null; color_fa: string | null; color_en: string | null; storage_gb: number | null; attributes: Record<string, unknown> | null }[];
  media: { id: string; media_type: string; media_url: string; alt_fa: string | null; alt_en: string | null; license_status: string; attribution: string | null; source_name: string | null; source_url: string | null; license_url: string | null; sort_order: number }[];
};

export const revalidate = 60;

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let products: ProductRecord[] = [];
  try {
    products = await supabaseRead<ProductRecord[]>("products", {
      select: "id,slug,name_fa,name_en,model_code,description_fa,description_en,specifications,product_family,release_year,source_name,source_url,source_locale,source_checked_at,verification_status,brand:brands(name_fa,name_en),category:categories(slug,name_fa,name_en),variants:product_variants(id,sku,model_number,color_fa,color_en,storage_gb,attributes),media:product_media(id,media_type,media_url,alt_fa,alt_en,license_status,attribution,source_name,source_url,license_url,sort_order)",
      slug: `eq.${slug}`,
      publication_status: "eq.published",
      limit: "1",
    }, { revalidate: 60 });
  } catch {
    notFound();
  }
  const product = products[0];
  if (!product) notFound();
  const licensedMedia = (product.media ?? []).filter((item) =>
    ["approved", "attribution_required"].includes(item.license_status) ||
    (item.license_status === "pending" && /^(Retailer|Manufacturer) gallery:/.test(item.source_name ?? "") && Boolean(item.source_url))
  );
  return <ProductDetail product={{ ...product, media: licensedMedia, variants: product.variants ?? [] }} />;
}
