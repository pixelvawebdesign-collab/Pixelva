"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { getProductImageProxyUrl, removeNearWhiteBackground } from "@/lib/product-cutout";

type ShowcaseMedia = {
  media_type: string;
  media_url: string;
  alt_fa: string | null;
  alt_en: string | null;
  license_status: string;
  source_name?: string | null;
  source_url?: string | null;
  sort_order?: number;
};

type ShowcaseProduct = {
  id: string;
  slug: string;
  name_fa: string;
  name_en: string;
  brand?: { name_fa: string; name_en: string } | null;
  category?: { slug: string; name_fa: string; name_en: string } | null;
  media?: ShowcaseMedia[];
};

const cardClasses = ["hero-model-phone", "hero-model-samsung", "hero-model-nothing"];

function HeroProductCard({ product, index, isFa }: { product: ShowcaseProduct; index: number; isFa: boolean }) {
  const cardRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [cutoutSrc, setCutoutSrc] = useState<string | null>(null);
  const { scrollYProgress } = useScroll({ target: cardRef, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 0.5, 1], reducedMotion ? [0, 0, 0] : [21.6, -40.8, 21.6]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], reducedMotion ? [1, 1, 1] : [1.032, 1.416, 1.032]);
  const z = useTransform(scrollYProgress, [0, 0.5, 1], reducedMotion ? [0, 0, 0] : [0, 86.4, 0]);
  const image = product.media?.filter((item) => item.media_type === "image" && (
    item.license_status === "approved" ||
    (item.license_status === "pending" && /^(Retailer|Manufacturer) gallery:/.test(item.source_name ?? "") && Boolean(item.source_url))
  ) && !item.source_name?.startsWith("Sketchfab")).sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))[0];
  if (!image) return null;

  const name = isFa ? product.name_fa : product.name_en;
  const brand = isFa ? product.brand?.name_fa : product.brand?.name_en;
  const category = isFa ? product.category?.name_fa : product.category?.name_en;

  return (
    <motion.article
      ref={cardRef}
      className={"hero-model-card " + cardClasses[index % cardClasses.length]}
      initial={{ opacity: 0 }}
      animate={reducedMotion
        ? { opacity: 1 }
        : { opacity: [0.96, 1, 0.96], rotateZ: index === 1 ? [4, 0, 4] : [-3, 1, -3], rotateY: index === 1 ? [8, -3, 8] : [-7, 3, -7] }}
      transition={reducedMotion ? { duration: 0.01 } : { duration: 7 + index * 1.4, repeat: Infinity, ease: "easeInOut", delay: index * 0.45 }}
      style={{ y, scale, z, transformStyle: "preserve-3d" }}
    >
      <div className="hero-model-image">
        <Image
          src={cutoutSrc ?? getProductImageProxyUrl(image.media_url)}
          alt={name}
          crossOrigin="anonymous"
          onLoad={(event) => {
            if (cutoutSrc || event.currentTarget.currentSrc.startsWith("data:")) return;
            const cutout = removeNearWhiteBackground(event.currentTarget);
            if (cutout) setCutoutSrc(cutout);
          }}
          width={1000}
          height={780}
          unoptimized
          priority={index === 0}
        />
      </div>
      <div className="hero-model-label">
        <strong>{name}</strong>
        <span>{[brand, category].filter(Boolean).join(" / ")}</span>
      </div>
    </motion.article>
  );
}

export default function HeroScene({ products, isFa }: { products: ShowcaseProduct[]; isFa: boolean }) {
  const imageProducts = products.filter((product) =>
    product.media?.some((item) => item.media_type === "image" && (
      item.license_status === "approved" ||
      (item.license_status === "pending" && /^(Retailer|Manufacturer) gallery:/.test(item.source_name ?? "") && Boolean(item.source_url))
    ) && !item.source_name?.startsWith("Sketchfab")),
  );
  const phones = imageProducts.filter((product) =>
    /smartphones|phone|mobile|موبایل|گوشی/i.test(
      [product.category?.slug, product.category?.name_fa, product.category?.name_en, product.slug].filter(Boolean).join(" "),
    ),
  );
  const featured = (phones.length ? phones : imageProducts).slice(0, 3);

  return (
    <div className="hero-scene hero-real-model-scene" aria-label={isFa ? "نمایش محصولات منتخب موبایل" : "Featured smartphone products"}>
      <div className="hero-model-halo halo-one" /><div className="hero-model-halo halo-two" />
      {featured.map((product, index) => (
        <HeroProductCard key={product.id} product={product} index={index} isFa={isFa} />
      ))}
      <span className="hero-model-note">{isFa ? "تصاویر محصولات منتخب · حرکت وابسته به اسکرول" : "FEATURED PRODUCT IMAGERY · SCROLL MOTION"}</span>
    </div>
  );
}
