"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { getProductImageProxyUrl, removeNearWhiteBackground } from "@/lib/product-cutout";
import { motion } from "framer-motion";
import SketchfabProductViewer from "@/components/sketchfab-product-viewer";

type Media = {
  id: string;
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

function ThreeDStage({ product, model, image, isFa, title }: { product: Product; model: Media | undefined; image: Media | undefined; isFa: boolean; title: string }) {
  const exact = Boolean(model?.alt_fa?.includes("منطبق") || model?.alt_en?.includes("3D model match") || model?.alt_en?.includes("Exact-name"));
  if (!model) return <div className="detail-model-unavailable">{isFa ? "برای این کالا هنوز مدل سه‌بعدی مجاز ثبت نشده است." : "No licensed 3D model has been registered for this product yet."}</div>;

  return (
    <section className="detail-model-section" aria-label={isFa ? "نمایش سه‌بعدی محصول" : "Interactive product model"}>
      <div className="detail-model-heading">
        <div><span className="detail-kicker">PIXELVA / 3D LAB</span><h2>{isFa ? "از تمام زوایا کشفش کن" : "Explore from every angle"}</h2></div>
        <span className={exact ? "model-match exact" : "model-match reference"}>{product.slug === "apple-iphone-18" ? (isFa ? "مدل مفهومی" : "Concept model") : exact ? (isFa ? "مدل منطبق" : "Model match") : (isFa ? "مدل مرجع مشابه" : "Reference model")}</span>
      </div>
      <SketchfabProductViewer modelUrl={model.media_url} previewUrl={image?.media_url} title={title} isFa={isFa} />
      <div className="detail-attribution">
        <div><strong>{isFa ? "سازنده و مجوز مدل" : "Model creator & license"}</strong><span>{model.source_name ?? "Sketchfab creator"}</span></div>
        {model.source_url && <a href={model.source_url} target="_blank" rel="noreferrer">{isFa ? "صفحه اصلی مدل" : "Model source"} ↗</a>}
        {model.license_url && <a href={model.license_url} target="_blank" rel="noreferrer">{model.license_url.includes("creativecommons.org") ? "CC BY 4.0" : (isFa ? "شرایط مجوز Sketchfab" : "Sketchfab license")} ↗</a>}
        {model.attribution && <p>{model.attribution}</p>}
      </div>
      <p className="detail-model-caveat">{product.slug === "apple-iphone-18" ? (isFa ? "این یک طرح مفهومی پیش از عرضه است؛ مدل استاندارد iPhone 18 تا تاریخ ۱۴ دسامبر ۲۰۲۶ هنوز رسماً معرفی نشده و نسخه نهایی می‌تواند متفاوت باشد." : "This is a pre-release concept. The standard iPhone 18 had not been officially announced as of December 14, 2026; final hardware may differ.") : exact ? (isFa ? "مدل سه‌بعدی با نام محصول منطبق است، اما مدل‌سازی جامعه کاربری است و فایل CAD یا اسکن رسمی سازنده نیست." : "The model name matches the product, but it is community-created, not an official manufacturer CAD file or scan.") : (isFa ? "مدل سه‌بعدی بالا صرفاً مرجع بصری نزدیک یا هم‌دسته است؛ تا زمانی که مدل دقیق این SKU پیدا نشود، نباید آن را نسخه دقیق محصول دانست." : "The 3D model above is a close visual or category reference. It should not be treated as an exact SKU model until a matching asset is found.")}</p>
    </section>
  );
}

function ProductImageGallery({ images, title, isFa }: { images: Media[]; title: string; isFa: boolean }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [cutoutSrc, setCutoutSrc] = useState<string | null>(null);
  const touchStartX = useRef<number | null>(null);
  const activeImage = images[activeIndex] ?? images[0];
  useEffect(() => { setCutoutSrc(null); }, [activeImage?.id]);
  const move = (delta: number) => setActiveIndex((current) => (current + delta + images.length) % images.length);
  if (!activeImage) return null;
  const label = isFa ? (activeImage.alt_fa ?? title) : (activeImage.alt_en ?? title);
  const sourceLabel = activeImage.source_name?.replace(/^(Retailer|Manufacturer) gallery: /, "") ?? (isFa ? "فروشگاه" : "Retailer");

  return (
    <div className="detail-product-gallery" aria-label={isFa ? "گالری تصاویر محصول" : "Product image gallery"}>
      <div
        className="detail-gallery-stage"
        onTouchStart={(event) => { touchStartX.current = event.changedTouches[0]?.clientX ?? null; }}
        onTouchEnd={(event) => {
          const start = touchStartX.current;
          const end = event.changedTouches[0]?.clientX;
          touchStartX.current = null;
          if (start === null || end === undefined) return;
          const delta = end - start;
          if (Math.abs(delta) > 42) move(delta > 0 ? -1 : 1);
        }}
      >
        <motion.div key={activeImage.id} className="detail-gallery-image" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.28 }}>
          <Image
            src={cutoutSrc ?? getProductImageProxyUrl(activeImage.media_url)}
            alt={label}
            crossOrigin="anonymous"
            onLoad={(event) => {
              if (cutoutSrc || event.currentTarget.currentSrc.startsWith("data:")) return;
              const cutout = removeNearWhiteBackground(event.currentTarget);
              if (cutout) setCutoutSrc(cutout);
            }}
            width={1600}
            height={1200}
            unoptimized
            priority
            className={cutoutSrc || activeImage.media_url.includes("/transparent/") ? "detail-gallery-cutout" : undefined}
          />
        </motion.div>
        <button type="button" className="detail-gallery-arrow previous" onClick={() => move(-1)} aria-label={isFa ? "تصویر قبلی" : "Previous image"}>‹</button>
        <button type="button" className="detail-gallery-arrow next" onClick={() => move(1)} aria-label={isFa ? "تصویر بعدی" : "Next image"}>›</button>
        <span className="detail-gallery-count">{String(activeIndex + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</span>
      </div>
      <div className="detail-gallery-footer">
        <strong>{label}</strong>
        <a className="detail-gallery-source" href={activeImage.source_url ?? "#"} target="_blank" rel="noreferrer">
          {isFa ? `منبع تصویر: ${sourceLabel}` : `Image source: ${sourceLabel}`} ↗
        </a>
        <div className="detail-gallery-dots" role="group" aria-label={isFa ? "انتخاب تصویر" : "Choose image"}>
          {images.map((image, index) => (
            <button key={image.id} type="button" className={index === activeIndex ? "active" : ""} onClick={() => setActiveIndex(index)} aria-label={isFa ? (image.alt_fa ?? `تصویر ${index+1}`) : (image.alt_en ?? `Image ${index+1}`)} aria-pressed={index === activeIndex} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProductDetail({ product }: { product: Product }) {
  const [language, setLanguage] = useState<"fa" | "en">("fa");
  const [heroCutoutSrc, setHeroCutoutSrc] = useState<string | null>(null);
  const isFa = language === "fa";
  const galleryImages = useMemo(() => product.media
    .filter((item) => item.media_type === "image" && item.license_status === "pending" && /^(Retailer|Manufacturer) gallery:/.test(item.source_name ?? "") && Boolean(item.source_url))
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)), [product.media]);
  const image = useMemo(() => galleryImages[0] ?? product.media.find((item) => item.media_type === "image" && ["approved", "attribution_required"].includes(item.license_status)), [galleryImages, product.media]);
  useEffect(() => { setHeroCutoutSrc(null); }, [image?.id]);
  const model = useMemo(() => product.media.find((item) => item.media_type === "model_3d" && (item.alt_fa?.includes("منطبق") || item.alt_en?.includes("3D model match") || item.alt_en?.includes("Exact-name"))), [product.media]);
  const specs = Object.entries(product.specifications ?? {}).filter(([, value]) => value !== null && value !== undefined && value !== "");
  const title = isFa ? product.name_fa : product.name_en;
  const brand = isFa ? product.brand?.name_fa : product.brand?.name_en;
  const category = isFa ? product.category?.name_fa : product.category?.name_en;
  const description = isFa ? product.description_fa : product.description_en;
  const matchExact = Boolean(model?.alt_fa?.includes("منطبق") || model?.alt_en?.includes("3D model match") || model?.alt_en?.includes("Exact-name"));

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

      <section className={image ? "detail-hero" : "detail-hero detail-hero-no-image"}>
        <div className="detail-hero-copy">
          <div className="detail-breadcrumb"><Link href="/">{isFa ? "فروشگاه" : "Store"}</Link><span>/</span><span>{category}</span></div>
          <span className="detail-kicker">{brand?.toUpperCase()} / PRODUCT FILE</span>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
          <div className="detail-facts">
            {category && <span>{category}</span>}
            {product.model_code && <span>{isFa ? "کد مدل" : "Model"}: {product.model_code}</span>}
            {product.release_year && <span>{isFa ? "سال عرضه" : "Release"}: {product.release_year}</span>}
          </div>
        </div>
        {galleryImages.length >= 3 ? (
          <ProductImageGallery images={galleryImages} title={title} isFa={isFa} />
        ) : image ? (
          <motion.div className="detail-product-preview" initial={{ opacity: 0, y: 34, rotateY: -9 }} animate={{ opacity: 1, y: 0, rotateY: 0 }} transition={{ duration: 0.85, ease: [0.2, 0.75, 0.25, 1] }}>
            <Image
              src={heroCutoutSrc ?? getProductImageProxyUrl(image.media_url)}
              alt={title}
              width={1024}
              height={576}
              unoptimized
              priority
              crossOrigin="anonymous"
              onLoad={(event) => {
                if (heroCutoutSrc || event.currentTarget.currentSrc.startsWith("data:")) return;
                const cutout = removeNearWhiteBackground(event.currentTarget);
                if (cutout) setHeroCutoutSrc(cutout);
              }}
              className={heroCutoutSrc ? "detail-gallery-cutout" : undefined}
            />
            <span>{isFa ? (model?.license_status === "approved" ? "پیش‌نمایش مجاز" : "تصویر محصول") : "Product image"}</span>
          </motion.div>
        ) : (
          <div className="detail-preview-fallback">{isFa ? "برای این مدل، تصویر مستقلِ قابل استفاده ثبت نشده است؛ مدل سه‌بعدی و کنترل زاویه‌ها در پایین صفحه در دسترس است." : "No standalone image is available for this model; use the interactive 3D viewer and angle controls below."}</div>
        )}
      </section>

      <ThreeDStage product={product} model={model} image={image} isFa={isFa} title={title} />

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
          <p>{product.source_url ? (isFa ? "منبع مشخصات در پیوند زیر آمده است. تصاویر گالری از صفحهٔ محصول فروشگاه‌ها دریافت شده‌اند و پیوند منبع هر تصویر زیر همان اسلاید نمایش داده می‌شود؛ مجوز بازنشر آن‌ها هنوز مستقلاً تأیید نشده است. مدل سه‌بعدی نیز اثر جداگانهٔ سازندهٔ آن است." : "The specification source is linked below. Gallery images are sourced from retailer product pages, with the source shown under each slide; image-reuse permission has not been independently confirmed. The 3D model is a separate creator asset.") : (isFa ? "برای نسخه استاندارد iPhone 18 هنوز منبع رسمی مشخصات منتشر نشده است؛ این صفحه فقط پیش‌نمایش مفهومی را نمایش می‌دهد." : "No official specification source is available yet for the standard iPhone 18; this page is only a concept preview.")}</p>
          {product.source_name && <span>{product.source_name}</span>}
          {product.source_url && <a href={product.source_url} target="_blank" rel="noreferrer">{isFa ? "مشاهده منبع مشخصات" : "Open specification source"} ↗</a>}
          {product.source_checked_at && <small>{isFa ? "آخرین بررسی منبع:" : "Source last checked:"} {new Date(product.source_checked_at).toLocaleString(isFa ? "fa-IR" : "en-GB")}</small>}
        </div>
        <p className="detail-model-caveat">{product.slug === "apple-iphone-18" ? (isFa ? "این یک طرح مفهومی پیش از عرضه است؛ مدل استاندارد iPhone 18 تا تاریخ ۱۴ دسامبر ۲۰۲۶ هنوز رسماً معرفی نشده و نسخه نهایی می‌تواند متفاوت باشد." : "This is a pre-release concept. The standard iPhone 18 had not been officially announced as of December 14, 2026; final hardware may differ.") : matchExact ? (isFa ? "مدل سه‌بعدی با نام محصول منطبق است، اما مدل‌سازی جامعه کاربری است و فایل CAD یا اسکن رسمی سازنده نیست." : "The model name matches the product, but it is community-created, not an official manufacturer CAD file or scan.") : (isFa ? "مدل سه‌بعدی بالا صرفاً مرجع بصری نزدیک یا هم‌دسته است؛ تا زمانی که مدل دقیق این SKU پیدا نشود، نباید آن را نسخه دقیق محصول دانست." : "The 3D model above is a close visual or category reference. It should not be treated as an exact SKU model until a matching asset is found.")}</p>
      </section>
      <footer className="detail-footer"><span>© PIXELVA 3D STORE</span><span>{isFa ? "پروژه نمایشی؛ بدون خرید و پرداخت واقعی" : "Demo project; no real purchases or payments"}</span><Link href="/#catalog">{isFa ? "محصولات بیشتر" : "More products"} ↗</Link></footer>
    </main>
  );
}
