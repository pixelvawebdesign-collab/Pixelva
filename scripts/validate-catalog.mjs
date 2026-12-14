import { readFile } from "node:fs/promises";
const catalog = JSON.parse(await readFile(new URL("../supabase/seed/catalog-stage3.json", import.meta.url), "utf8"));
const brands = new Set(["apple","samsung","xiaomi","google","oneplus","nothing"]);
const states = new Set(["official_specs_verified","official_listing_verified","pending_manual_review","needs_reverification"]);
const slugs = new Set(); const skus = new Set(); const errors = [];
for (const p of catalog) {
 if (slugs.has(p.slug)) errors.push("Duplicate product slug: " + p.slug); slugs.add(p.slug);
 if (!brands.has(p.brand_slug)) errors.push("Unexpected brand: " + p.brand_slug);
 if (!p.source_url || !/^https:\/\//i.test(p.source_url)) errors.push("Missing HTTPS source: " + p.slug);
 if (!p.source_checked_at) errors.push("Missing source checked timestamp: " + p.slug);
 if (!states.has(p.verification_status)) errors.push("Invalid verification state: " + p.slug);
 if (p.verification_status === "official_specs_verified" && !Object.keys(p.specifications ?? {}).length) errors.push("No specs: " + p.slug);
 for (const v of p.variants ?? []) { if (skus.has(v.sku)) errors.push("Duplicate variant SKU: " + v.sku); skus.add(v.sku); }
}
if (errors.length) { console.error(errors.join("\n")); process.exitCode = 1; }
else console.log(`Catalog OK: ${catalog.length} products, ${skus.size} variants, 6 brands.`);
