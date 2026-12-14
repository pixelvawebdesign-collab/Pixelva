"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

type Media = {
  media_type: string;
  media_url: string;
  alt_fa: string | null;
  alt_en: string | null;
  license_status: string;
  attribution: string | null;
  source_name: string | null;
  source_url: string | null;
  license_url: string | null;
  sort_order: number;
};
type Product = {
  id: string;
  slug: string;
  name_fa: string;
  name_en: string;
  model_code: string | null;
  description_fa: string | null;
  description_en: string | null;
  specifications: Record<string, unknown> | null;
  product_family: string | null;
  release_year: number | null;
  source_name: string | null;
  source_url: string | null;
  source_locale: string | null;
  source_checked_at: string | null;
  verification_status: string;
  brand: { name_fa: string; name_en: string } | null;
  category: { slug: string; name_fa: string; name_en: string } | null;
  variants: { id: string; sku: string | null; model_number: string | null; color_fa: string | null; color_en: string | null; storage_gb: number | null; attributes: Record<string, unknown> | null }[];
  media: Media[];
};

const labels: Record<string, string> = {
  display: "نمایشگر", processor: "پردازنده", camera: "دوربین", battery_charging: "باتری و شارژ",
  connectivity: "اتصالات", memory_storage: "حافظه و فضای ذخیره‌سازی", durability: "مقاومت و دوام",
  dimensions_weight: "ابعاد و وزن", operating_system: "سیستم‌عامل", colors: "رنگ‌ها",
  sensors: "حسگرها", features: "امکانات", materials: "جنس و مواد", compatibility: "سازگاری",
  power: "توان", in_the_box: "محتویات جعبه", notes: "توضیحات تکمیلی", accessories: "لوازم جانبی",
  form_factor: "طراحی بدنه", product_line: "سری محصول", category: "دسته‌بندی",
};

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "بله" : "خیر";
  if (Array.isArray(value)) return value.map(formatValue).join("، ");
  if (typeof value === "object") return Object.entries(value as Record<string, unknown>).map(([k, v]) => `${labels[k] ?? k}: ${formatValue(v)}`).join(" · ");
  return String(value);
}

function ThreeDStage({ product, model, isFa }: { product: Product; model: Media | undefined; isFa: boolean }) {
  const stageRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 0.3, 0.68, 1], [110, -18, 30, -85]);
  const z = useTransform(scrollYProgress, [0, 0.35, 0.7, 1], [-100, 120, 55, -120]);
  const rotateX = useTransform(scrollYProgress, [0, 0.35, 0.7, 1], [13, -2, 4, -10]);
  const scale = useTransform(scrollYProgress, [0, 0.35, 0.7, 1], [0.82, 1.06, 0.98, 0.84]);
  const exact = Boolean(model?.alt_fa?.includes("منطبق") || model?.alt_en?.includes("3D model match"));
  if (!model) return <div className="detail-model-unavailable">{isFa ? "برای این کالا هنوز مدل سه‌بعدی مجاز ثبت نشده است." : "No licensed 3D model has been registered for this product yet."}</div>;

  return (
    <section ref={stageRef} className="detail-model-section" aria-label={isFa ? "نمایش سه‌بعدی محصول" : "Interactive product model"}>
      <div className="detail-model-heading">
        <div><span className="detail-kicker">PIXELVA / 3D LAB</span><h2>{isFa ? "از تمام زوایا کشفش کن" : "Explore from every angle"}</h2></div>
        <span className={exact ? "model-match exact" : "model-match reference"}>{exact ? (isFa ? "مدل منطبق" : "Model match") : (isFa ? "مدل مرجع مشابه" : "Reference model")}</span>
      </div>
      <motion.div className="detail-model-frame" style={{ y, z, rotateX, scale, transformPerspective: 1450 }}>
        <div className="detail-model-glow" />
        <iframe
          src={model.media_url}
          title={`${product.name_en} interactive 3D model`}
          allow="autoplay; fullscreen; xr-spatial-tracking"
          allowFullScreen
          loading="eager"
          referrerPolicy="strict-origin-when-cross-origin"
        />
        <div className="detail-model-hint">{isFa ? "با لمس و کشیدن، مدل را بچرخان؛ اسکرول هم عمق صحنه را تغییر می‌دهد." : "Drag to rotate. Scrolling moves the model through the scene."}</div>
      </motion.div>
      <div className="detail-attribution">
        <div><strong>{isFa ? "سازنده و مجوز مدل" : "Model creator & license"}</strong><span>{model.source_name ?? "Sketchfab creator"}</span></div>
        {model.source_url && <a href={model.source_url} target="_blank" rel="noreferrer">{isFa ? "صفحه اصلی مدل" : "Model source"} ↗</a>}
        {model.license_url && <a href={model.license_url} target="_blank" rel="noreferrer">CC BY 4.0 ↗</a>}
        {model.attribution && <p>{model.attribution}</p>}
      </div>
    </section>
  );
}

export default function ProductDetail({ product }: { product: Product }) {
  const [language, setLanguage] = useState<"fa" | "en">("fa");
  const isFa = language === "fa";
  const image = useMemo(() => product.media.find((item) => item.media_type === "image"), [product.media]);
  const model = useMemo(() => product.media.find((item) => item.media_type === "model_3d"), [product.media]);
  const specs = Object.entries(product.specifications ?? {}).filter(([, value]) => value !== null && value !== undefined && value !== "");
  const title = isFa ? product.name_fa : product.name_en;
  const brand = isFa ? product.brand?.name_fa : product.brand?.name_en;
  const category = isFa ? product.category?.name_fa : product.category?.name_en;
  const description = isFa ? product.description_fa : product.description_en;
  const matchExact = Boolean(model?.alt_fa?.includes("منطبق") || model?.alt_en?.includes("3D model match"));

  return (
    <main className={isFa ? "product-detail-page" : "product-detail-page ltr"} dir={isFa ? "rtl" : "ltr"}>
      <div className="detail-ambient detail-ambient-a" /><div className="detail-ambient detail-ambient-b" />
      <header className="detail-topbar">
        <Link className="detail-brand" href="/"><span className="brand-mark">P.</span><span>PIXELVA</span></Link>
        <div className="detail-top-actions">
          <Link href="/#catalog">{isFa ? "بازگشت به کاتالوگ" : "Back to catalog"} ↗</Link>
          <button type="button" onClick={() => setLanguage(isFa ? "en" : "fa")}>{isFa ? "EN" : "فا"}</button>
        </div>
      </header>

      <section className="detail-hero">
        <div className="detail-hero-copy">
          <div className="detail-breadcrumb"><Link href="/">{isFa ? "فروشگاه" : "Store"}</Link><span>/</span><span>{category}</span></div>
          <span className="detail-kicker">{brand?.toUpperCase()} / PRODUCT FILE</span>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
          <div className="detail-facts">
            {category && <span>{category}</span>}
            {product.model_code && <span>{isFa ? "کد مدل" : "Model"}: {product.model_code}</span>}
            {product.release_year && <span>{isFa ? "سال عرضه" : "Release"}: {product.release_year}</span>}
            <span className={product.verification_status === "official_specs_verified" ? "detail-verified" : "detail-listed"}>{product.verification_status === "official_specs_verified" ? (isFa ? "مشخصات رسمی بررسی شده" : "Official specs verified") : product.verification_status === "official_listing_verified" ? (isFa ? "فهرست رسمی؛ بخشی از مشخصات نیازمند بررسی" : "Official listing; some specs need review") : (isFa ? "نیازمند بررسی" : "Needs review")}</span>
          </div>
        </div>
        <motion.div className="detail-product-preview" initial={{ opacity: 0, y: 34, rotateY: -9 }} animate={{ opacity: 1, y: 0, rotateY: 0 }} transition={{ duration: 0.85, ease: [0.2, 0.75, 0.25, 1] }}>
          {image ? <Image src={image.media_url} alt={isFa ? (image.alt_fa ?? title) : (image.alt_en ?? title)} width={1024} height={576} unoptimized priority /> : <div className="detail-preview-fallback">PIXELVA / 3D</div>}
          <span>{isFa ? "رندر مدل سه‌بعدی" : "3D model render"}</span>
        </motion.div>
      </section>

      <ThreeDStage product={product} model={model} isFa={isFa} />

      <section className="detail-specs-section">
        <div className="detail-section-title"><span className="detail-kicker">01 / TECHNICAL SHEET</span><h2>{isFa ? "مشخصات فنی و جزئیات" : "Technical specifications"}</h2><p>{isFa ? "اطلاعات ثبت‌شده برای این محصول؛ مقادیر منطقه‌ای ممکن است متفاوت باشند." : "Catalogued product information; regional configurations may differ."}</p></div>
        {specs.length ? <div className="detail-specs-grid">
          {specs.map(([key, value], index) => <motion.div className="detail-spec-card" key={key} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ delay: Math.min(index * 0.025, 0.2) }}>
            <span>{isFa ? (labels[key] ?? key.replaceAll("_", " ")) : key.replaceAll("_", " ")}</span>
            <strong>{formatValue(value)}</strong>
          </motion.div>)}
        </div> : <p className="detail-no-specs">{isFa ? "مشخصات فنی تکمیلی برای این محصول هنوز ثبت نشده است." : "Additional technical specifications have not been recorded yet."}</p>}
      </section>

      {product.variants.length > 0 && <section className="detail-variants-section">
        <div className="detail-section-title"><span className="detail-kicker">02 / CONFIGURATIONS</span><h2>{isFa ? "رنگ‌ها و نسخه‌ها" : "Colors & configurations"}</h2></div>
        <div className="detail-variants-grid">{product.variants.map((variant) => <article className="detail-variant-card" key={variant.id}>
          <strong>{isFa ? (variant.color_fa || variant.color_en || "نسخه محصول") : (variant.color_en || variant.color_fa || "Product variant")}</strong>
          {variant.storage_gb && <span>{variant.storage_gb} GB</span>}
          {variant.model_number && <span>{isFa ? "شماره مدل" : "Model number"}: {variant.model_number}</span>}
          {variant.sku && <small>SKU: {variant.sku}</small>}
          {variant.attributes && Object.keys(variant.attributes).length > 0 && <p>{formatValue(variant.attributes)}</p>}
        </article>)}</div>
      </section>}

      <section className="detail-source-section">
        <div><span className="detail-kicker">03 / SOURCE & VERIFICATION</span><h2>{isFa ? "منابع و اعتبار اطلاعات" : "Sources & verification"}</h2></div>
        <div className="detail-source-card">
          <p>{isFa ? "مشخصات از صفحه رسمی محصول گردآوری شده‌اند. تصاویر و مدل سه‌بعدی، آثار مستقل دارای مجوز هستند و تصویر رسمی سازنده محسوب نمی‌شوند." : "Specifications are sourced from the product's official page. Images and 3D models are separately licensed community works, not official manufacturer photography."}</p>
          {product.source_name && <span>{product.source_name}</span>}
          {product.source_url && <a href={product.source_url} target="_blank" rel="noreferrer">{isFa ? "مشاهده منبع مشخصات" : "Open specification source"} ↗</a>}
          {product.source_checked_at && <small>{isFa ? "آخرین بررسی منبع:" : "Source last checked:"} {new Date(product.source_checked_at).toLocaleString(isFa ? "fa-IR" : "en-GB")}</small>}
        </div>
        <p className="detail-model-caveat">{matchExact ? (isFa ? "مدل سه‌بعدی با نام محصول منطبق است، اما مدل‌سازی جامعه کاربری است و فایل CAD یا اسکن رسمی سازنده نیست." : "The model name matches the product, but it is community-created, not an official manufacturer CAD file or scan.") : (isFa ? "مدل سه‌بعدی بالا صرفاً مرجع بصری نزدیک یا هم‌دسته است؛ تا زمانی که مدل دقیق این SKU پیدا نشود، نباید آن را نسخه دقیق محصول دانست." : "The 3D model above is a close visual or category reference. It should not be treated as an exact SKU model until a matching asset is found.")}</p>
      </section>
      <footer className="detail-footer"><span>© PIXELVA 3D STORE</span><span>{isFa ? "پروژه نمایشی؛ بدون خرید و پرداخت واقعی" : "Demo project; no real purchases or payments"}</span><Link href="/#catalog">{isFa ? "محصولات بیشتر" : "More products"} ↗</Link></footer>
    </main>
  );
}
