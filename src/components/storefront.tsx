"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useScroll, useTransform } from "framer-motion";
import { getProductImageProxyUrl, removeNearWhiteBackground } from "@/lib/product-cutout";

const HeroScene = dynamic(() => import("@/components/hero-scene"), {
  ssr: false,
  loading: () => <div className="scene-loading" />,
});

type Category = { id: string; slug: string; name_fa: string; name_en: string };

type Product = {
  id: string; slug: string; name_fa: string; name_en: string; model_code: string | null;
  description_fa: string | null; description_en: string | null; specifications: Record<string, unknown>;
  product_family: string | null; release_year: number | null; source_name: string | null; source_url: string | null;
  source_locale: string | null; source_checked_at: string | null; verification_status: string;
  brand?: { name_fa: string; name_en: string } | null;
  category?: Category | null;
  variants?: { id: string; sku: string | null; color_fa: string | null; color_en: string | null }[];
  media?: { media_type: string; media_url: string; alt_fa: string | null; alt_en: string | null; license_status: string; attribution?: string | null; source_name?: string | null; source_url?: string | null; license_url?: string | null; sort_order?: number }[];
};
type Offer = {
  id: string; product_id: string; variant_id: string | null; price: string | number; currency: string;
  availability: string; offer_status: string; observed_at: string; expires_at: string | null;
  source?: { name: string; market: string; base_url: string } | null;
};
type CartLine = {
  productId: string; variantId: string | null; offerId: string; quantity: number;
  nameFa: string; nameEn: string; price: number; currency: string; sourceName: string; sourceMarket: string;
  image: string | null;
};
type SavedOrder = {
  id: string; order_number: string; status: string; currency: string; subtotal: number;
  item_count: number; demo_only: true; created_at: string; items: CartLine[];
};

const labels = {
  fa: {
    products: "محصولات", brands: "برندها", orders: "سوابق دمو", admin: "مدیریت",
    eyebrow: "فروشگاه تعاملی نسل جدید", title: "تکنولوژی را", accent: "از زاویه‌ای تازه تجربه کن.",
    description: "محصولات دیجیتال را کشف کن، مقایسه کن و یک سفارش کاملاً آزمایشی بساز.",
    explore: "مشاهده محصولات", search: "جست‌وجوی نام یا مدل محصول…", all: "همه دسته‌ها",
    add: "افزودن به سبد", compare: "مقایسه", comparing: "در مقایسه", cart: "سبد آزمایشی",
    empty: "هنوز محصولی در این دسته وجود ندارد.", loading: "در حال دریافت کاتالوگ…",
    noPrice: "قیمت معتبر موجود نیست", demoPrice: "قیمت نمونه / غیرواقعی", stale: "قیمت نیازمند بررسی",
    total: "مجموع سبد", checkout: "ثبت سفارش آزمایشی", remove: "حذف", emptyCart: "سبد خرید خالی است.",
    qty: "تعداد", close: "بستن", compareTitle: "مقایسه محصولات", clear: "پاک کردن مقایسه",
    demoNotice: "این فروشگاه صرفاً نمایشی است؛ قیمت‌های نمونه واقعی نیستند و هیچ پرداخت یا خریدی انجام نمی‌شود.",
    orderSuccess: "سفارش آزمایشی ثبت شد", error: "خطایی رخ داد. دوباره تلاش کن.",
    source: "منبع قیمت", updated: "آخرین بررسی", stock: "وضعیت", available: "موجود در دمو",
    searchEmpty: "نتیجه‌ای برای جست‌وجوی شما پیدا نشد.", currencyMismatch: "برای محاسبه مجموع، همه اقلام سبد باید یک ارز داشته باشند.",
    features: "کشف، مقایسه، تجربه", viewCart: "مشاهده سبد", count: "محصول",
  },
  en: {
    products: "Products", brands: "Brands", orders: "Demo history", admin: "Admin",
    eyebrow: "A next-generation interactive store", title: "Experience technology", accent: "from a new perspective.",
    description: "Discover digital devices, compare their details and create a fully simulated demo order.",
    explore: "Explore products", search: "Search product or model…", all: "All categories",
    add: "Add to cart", compare: "Compare", comparing: "Comparing", cart: "Demo cart",
    empty: "No products in this category yet.", loading: "Loading catalog…",
    noPrice: "No valid price", demoPrice: "Sample price / not real", stale: "Price needs review",
    total: "Cart total", checkout: "Create demo order", remove: "Remove", emptyCart: "Your cart is empty.",
    qty: "Quantity", close: "Close", compareTitle: "Product comparison", clear: "Clear comparison",
    demoNotice: "This is a demo store. Sample prices are not real; no payment or purchase takes place.",
    orderSuccess: "Demo order created", error: "Something went wrong. Please try again.",
    source: "Price source", updated: "Last checked", stock: "Availability", available: "Demo available",
    searchEmpty: "No products match your search.", currencyMismatch: "All cart items must use the same currency.",
    features: "Discover, compare, experience", viewCart: "View cart", count: "products",
  },
};

function money(value: number, currency: string, language: "fa" | "en") {
  try {
    return new Intl.NumberFormat(language === "fa" ? "fa-IR" : "en-US", {
      style: "currency", currency, maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency}`;
  }
}
function formatDate(value: string, language: "fa" | "en") {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat(language === "fa" ? "fa-IR" : "en-GB", { dateStyle: "medium" }).format(date);
}

const MotionImage = motion.create(Image);

function ProductArtwork({ src, alt, priority = false, retailerPhoto = false }: { src: string; alt: string; priority?: boolean; retailerPhoto?: boolean }) {
  const targetRef = useRef<HTMLDivElement>(null);
  const [cutoutSrc, setCutoutSrc] = useState<string | null>(null);
  const { scrollYProgress } = useScroll({ target: targetRef, offset: ["start end", "end start"] });
  // Keep the frame still. Coolblue transparent PNG/AVIF assets let only the device silhouette move.
  const y = useTransform(scrollYProgress, [0, 0.15, 0.5, 0.85, 1], [9.6, 0, -84, 0, 9.6]);
  const scale = useTransform(scrollYProgress, [0, 0.15, 0.5, 0.85, 1], [1.224, 1.368, 1.896, 1.368, 1.224]);
  const transparentRetailerPhoto = Boolean(cutoutSrc) || (retailerPhoto && src.includes("/transparent/"));
  const proxiedSrc = getProductImageProxyUrl(src);

  return (
    <div ref={targetRef} className="product-artwork-track">
      <MotionImage
        src={cutoutSrc ?? proxiedSrc}
        alt={alt}
        crossOrigin="anonymous"
        onLoad={(event) => {
          if (cutoutSrc || event.currentTarget.currentSrc.startsWith("data:")) return;
          const cutout = removeNearWhiteBackground(event.currentTarget);
          if (cutout) setCutoutSrc(cutout);
        }}
        width={1200}
        height={900}
        unoptimized
        priority={priority}
        className={transparentRetailerPhoto ? "product-artwork product-artwork-retailer product-artwork-transparent" : retailerPhoto ? "product-artwork product-artwork-retailer" : "product-artwork product-artwork-luminance-cutout"}
        style={{
          y,
          scale,
          ...(retailerPhoto || cutoutSrc ? {} : {
            maskImage: `url("${proxiedSrc}")`,
            WebkitMaskImage: `url("${proxiedSrc}")`,
            maskMode: "luminance",
            maskSize: "contain",
            maskPosition: "center",
            maskRepeat: "no-repeat",
            WebkitMaskSize: "contain",
            WebkitMaskPosition: "center",
            WebkitMaskRepeat: "no-repeat",
          }),
        }}
      />
    </div>
  );
}

export default function Storefront() {
  const router = useRouter();
  const [language, setLanguage] = useState<"fa" | "en">("fa");
  const [products, setProducts] = useState<Product[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const t = labels[language];
  const isFa = language === "fa";

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pixelva.demo.cart");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCart(parsed.slice(0, 20));
      }
    } catch { /* Ignore malformed local demo cart. */ }
  }, []);

  useEffect(() => {
    try { localStorage.setItem("pixelva.demo.cart", JSON.stringify(cart)); } catch { /* Storage can be disabled. */ }
  }, [cart]);

  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/catalog", { cache: "no-store" }), fetch("/api/prices", { cache: "no-store" })])
      .then(async ([catalogResponse, priceResponse]) => {
        if (!catalogResponse.ok || !priceResponse.ok) throw new Error("Catalog request failed");
        const catalog = await catalogResponse.json();
        const priceData = await priceResponse.json();
        if (!active) return;
        const items = Array.isArray(catalog.data) ? catalog.data : [];
        setProducts(items);
        setOffers(Array.isArray(priceData.data) ? priceData.data : []);
        const unique = new Map<string, Category>();
        items.forEach((product: Product) => { if (product.category?.id) unique.set(product.category.id, product.category); });
        setCategories(Array.from(unique.values()));
      })
      .catch(() => { if (active) setLoadError(t.error); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [t.error]);

  const activeOffers = useMemo(() => {
    const now = Date.now();
    return offers.filter((offer) =>
      offer.offer_status === "active" &&
      (!offer.expires_at || new Date(offer.expires_at).getTime() > now),
    );
  }, [offers]);

  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return products.filter((product) => {
      const categoryMatch = categoryId === "all" || product.category?.id === categoryId;
      const text = [product.name_fa, product.name_en, product.model_code, product.brand?.name_fa, product.brand?.name_en]
        .filter(Boolean).join(" ").toLocaleLowerCase();
      return categoryMatch && (!term || text.includes(term));
    });
  }, [products, search, categoryId]);

  const groupedProducts = useMemo(() => categories
    .map((category) => ({ category, products: filtered.filter((product) => product.category?.id === category.id) }))
    .filter((group) => group.products.length > 0),
  [categories, filtered]);

  const cartCurrency = cart[0]?.currency ?? "";
  const mixedCurrencies = cart.some((item) => item.currency !== cartCurrency);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const compareProducts = products.filter((product) => compareIds.includes(product.id));

  function getOffer(productId: string) {
    return activeOffers.filter((offer) => offer.product_id === productId)
      .sort((a, b) => new Date(b.observed_at).getTime() - new Date(a.observed_at).getTime())[0];
  }

  function addToCart(product: Product) {
    const offer = getOffer(product.id);
    if (!offer) { setNotice(t.noPrice); return; }
    if (cart.length && cartCurrency !== offer.currency) { setNotice(t.currencyMismatch); return; }
    const variantId = offer.variant_id ?? null;
    const keyMatch = cart.find((line) => line.productId === product.id && line.variantId === variantId && line.offerId === offer.id);
    if (keyMatch) {
      setCart((current) => current.map((line) => line === keyMatch ? { ...line, quantity: Math.min(100, line.quantity + 1) } : line));
    } else {
      if (cart.length >= 20) { setNotice("حداکثر ۲۰ قلم در هر سفارش مجاز است."); return; }
      const media = product.media?.find((item) => item.media_type === "image" && ["approved", "attribution_required"].includes(item.license_status));
      setCart((current) => [...current, {
        productId: product.id, variantId, offerId: offer.id, quantity: 1,
        nameFa: product.name_fa, nameEn: product.name_en, price: Number(offer.price), currency: offer.currency,
        sourceName: offer.source?.name ?? "—", sourceMarket: offer.source?.market ?? "",
        image: media?.media_url ?? null,
      }]);
    }
    setNotice("");
    setCartOpen(true);
  }

  function changeQuantity(productId: string, variantId: string | null, delta: number) {
    setCart((current) => current.map((line) =>
      line.productId === productId && line.variantId === variantId
        ? { ...line, quantity: Math.max(1, Math.min(100, line.quantity + delta)) }
        : line,
    ));
  }
  function removeFromCart(productId: string, variantId: string | null) {
    setCart((current) => current.filter((line) => !(line.productId === productId && line.variantId === variantId)));
  }
  function toggleCompare(id: string) {
    setCompareIds((current) => current.includes(id) ? current.filter((item) => item !== id) : current.length < 3 ? [...current, id] : current);
  }

  async function createOrder() {
    if (!cart.length || mixedCurrencies || busy) return;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !anonKey) { setNotice(t.error); return; }
    setBusy(true); setNotice("");
    try {
      const response = await fetch(`${supabaseUrl}/functions/v1/demo-orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: anonKey, Authorization: `Bearer ${anonKey}` },
        body: JSON.stringify({
          currency: cartCurrency,
          items: cart.map((line) => ({ product_id: line.productId, variant_id: line.variantId, quantity: line.quantity })),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.data?.order_number) throw new Error(result.error ?? "Order failed");
      const saved: SavedOrder = { ...result.data, created_at: new Date().toISOString(), items: cart };
      const previous = JSON.parse(localStorage.getItem("pixelva.demo.orders") ?? "[]");
      localStorage.setItem("pixelva.demo.orders", JSON.stringify([saved, ...(Array.isArray(previous) ? previous : [])].slice(0, 50)));
      setCart([]);
      setCartOpen(false);
      router.push(`/orders/${encodeURIComponent(saved.order_number)}`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : t.error);
    } finally { setBusy(false); }
  }

  return (
    <main className={isFa ? "site-shell store-shell" : "site-shell store-shell ltr"} dir={isFa ? "rtl" : "ltr"}>
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="topbar">
        <a className="brand" href="#" aria-label="Pixelva home"><span className="brand-mark">P.</span><span>PIXELVA</span></a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#catalog">{t.products}</a><a href="#catalog">{t.brands}</a><Link href="/orders">{t.orders}</Link>
        </nav>
        <div className="top-actions">
          <Link className="language-toggle cart-nav-link" href="/orders" aria-label={t.orders}>◷</Link>
          <button className="language-toggle" onClick={() => setLanguage(isFa ? "en" : "fa")}>{isFa ? "EN" : "فا"}</button>
          <button className="menu-link cart-trigger" onClick={() => setCartOpen(true)}>{t.cart} <span>({cart.reduce((n, item) => n + item.quantity, 0)})</span></button>
          <Link className="menu-link" href="/admin">{t.admin} ↗</Link>
        </div>
      </header>

      <section className="hero store-hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <motion.div className="eyebrow" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}><span className="eyebrow-dot" />{t.eyebrow}</motion.div>
          <motion.h1 id="hero-title" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7 }}>{t.title}<br /><span>{t.accent}</span></motion.h1>
          <motion.p className="hero-description" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{t.description}</motion.p>
          <div className="hero-actions"><a className="primary-button" href="#catalog">{t.explore}<span>↗</span></a><Link className="secondary-button" href="/orders">{t.orders}</Link></div>
          <div className="hero-footnote"><span className="footnote-line" />{t.features}</div>
        </div>
        <div className="hero-visual"><div className="visual-orbit orbit-a" /><div className="visual-orbit orbit-b" /><HeroScene products={products} isFa={isFa} /><div className="floating-label label-top"><span className="label-pulse" />PRODUCT MOTION</div><div className="floating-label label-bottom"><span>01</span> / PIXELVA STORE</div><div className="visual-glow" /></div>
      </section>

      <section id="catalog" className="catalog-section">
        <div className="catalog-tech-atmosphere" aria-hidden="true">
          <span className="tech-object tech-object-chip"><i /><b>CPU</b></span>
          <span className="tech-object tech-object-lens" />
          <span className="tech-object tech-object-wave">⌁</span>
          <span className="tech-object tech-object-label">AI · 5G · XR</span>
          <span className="tech-object tech-object-ring" />
        </div>
        <div className="section-heading">
          <div><div className="eyebrow"><span className="eyebrow-dot" />{t.products}</div><h2>{isFa ? "کاتالوگ هوشمند محصولات" : "Explore the collection"}</h2><p>{isFa ? "جست‌وجو کن، جزئیات را ببین و محصولات را کنار هم مقایسه کن." : "Search, inspect and compare products side by side."}</p></div>
          <div className="catalog-count">{filtered.length.toLocaleString(isFa ? "fa-IR" : "en-US")} {t.count}</div>
        </div>
        <div className="catalog-toolbar">
          <label className="search-field"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.search} aria-label={t.search} /></label>
          <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} aria-label={t.all}><option value="all">{t.all}</option>{categories.map((category) => <option key={category.id} value={category.id}>{isFa ? category.name_fa : category.name_en}</option>)}</select>
        </div>
        {notice && <div className="store-notice" role="status">{notice}<button onClick={() => setNotice("")}>×</button></div>}
        {loading ? <div className="empty-state">{t.loading}</div> : loadError ? <div className="empty-state">{loadError}</div> : filtered.length === 0 ? <div className="empty-state">{products.length ? t.searchEmpty : t.empty}<Link href="/admin">{isFa ? "افزودن محصول در پنل مدیریت" : "Add products in admin"}</Link></div> : (
          <div className="category-shelves">
            {groupedProducts.map((group, groupIndex) => (
              <section className="category-shelf" key={group.category.id}>
                <div className="category-shelf-heading">
                  <div><span className="category-shelf-index">0{groupIndex + 1} / CATEGORY</span><h3>{isFa ? group.category.name_fa : group.category.name_en}</h3></div>
                  <span>{group.products.length.toLocaleString(isFa ? "fa-IR" : "en-US")} {isFa ? "محصول" : "products"}</span>
                </div>
                <div className="product-grid">
                  {group.products.map((product, index) => {
                    const offer = getOffer(product.id);
                    const media = product.media
                      ?.filter((item) => item.media_type === "image" && (
                        ["approved", "attribution_required"].includes(item.license_status) ||
                        (item.license_status === "pending" && /^(Retailer|Manufacturer) gallery:/.test(item.source_name ?? "") && Boolean(item.source_url))
                      ))
                      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))[0];
                    const isDemo = offer?.source?.market === "DEMO";
                    const selected = compareIds.includes(product.id);
                    return <motion.article className="product-card" key={product.id}
                      initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
                      viewport={{ once: true, amount: 0.12 }}
                      transition={{ duration: 0.42, delay: Math.min(index * .025, .14) }}>
                      <div className={/^(Retailer|Manufacturer) gallery:/.test(media?.source_name ?? "") ? "product-visual product-visual-retailer" : "product-visual"}>
                        {media ? (
                          <ProductArtwork
                            src={media.media_url}
                            alt={isFa ? product.name_fa : product.name_en}
                            priority={groupIndex === 0 && index < 2}
                            retailerPhoto={/^(Retailer|Manufacturer) gallery:/.test(media.source_name ?? "")}
                          />
                        ) : (
                          <div className={"device-placeholder device-" + (product.category?.slug ?? "default")}><div className="device-glass" /><span>PIXELVA</span></div>
                        )}
                        <span className="product-index">{String(index + 1).padStart(2, "0")}</span>
                        <Link className="product-open-link" href={"/products/" + encodeURIComponent(product.slug)}>{isFa ? "مشاهده جزئیات" : "Explore product"} <b>↗</b></Link>
                        {isDemo && <span className="demo-price-badge">{t.demoPrice}</span>}
                      </div>
                      <Link className="product-card-main-link" href={"/products/" + encodeURIComponent(product.slug)}>
                        <div className="product-meta"><span>{isFa ? product.brand?.name_fa : product.brand?.name_en}</span><span>{isFa ? product.category?.name_fa : product.category?.name_en}</span></div>
                        <h3>{isFa ? product.name_fa : product.name_en}</h3>
                        <p className="product-description">{isFa ? product.description_fa : product.description_en}</p>
                      </Link>
                      <div className="product-price-row">{offer ? <strong>{money(Number(offer.price), offer.currency, language)}</strong> : <strong className="muted-price">{t.noPrice}</strong>}<span>{offer ? (offer.availability === "in_stock" ? t.available : offer.availability) : "—"}</span></div>
                      {offer && <div className="price-source-line">{t.source}: {offer.source?.name ?? "—"} · {t.updated}: {formatDate(offer.observed_at, language)}</div>}
                      <div className="product-actions"><button className="add-button" disabled={!offer} onClick={() => addToCart(product)}>{t.add}<span>＋</span></button><button className={selected ? "compare-button selected" : "compare-button"} onClick={() => toggleCompare(product.id)} disabled={!selected && compareIds.length >= 3}>{selected ? t.comparing : t.compare}</button></div>
                    </motion.article>;
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </section>

      {compareProducts.length > 0 && <section className="compare-section">
        <div className="section-heading"><div><div className="eyebrow">{t.compareTitle}</div><h2>{t.compareTitle}</h2></div><button className="text-button" onClick={() => setCompareIds([])}>{t.clear}</button></div>
        <div className="compare-table-wrap"><table className="compare-table"><thead><tr><th>{isFa ? "ویژگی" : "Feature"}</th>{compareProducts.map((p) => <th key={p.id}>{isFa ? p.name_fa : p.name_en}</th>)}</tr></thead><tbody>
          <tr><td>{isFa ? "برند" : "Brand"}</td>{compareProducts.map((p) => <td key={p.id}>{isFa ? p.brand?.name_fa : p.brand?.name_en}</td>)}</tr>
          <tr><td>{isFa ? "دسته" : "Category"}</td>{compareProducts.map((p) => <td key={p.id}>{isFa ? p.category?.name_fa : p.category?.name_en}</td>)}</tr>
          <tr><td>{isFa ? "مدل" : "Model"}</td>{compareProducts.map((p) => <td key={p.id}>{p.model_code ?? "—"}</td>)}</tr>
          {Array.from(new Set(compareProducts.flatMap((p) => Object.keys(p.specifications ?? {})))).map((key) => <tr key={key}><td>{key}</td>{compareProducts.map((p) => <td key={p.id}>{String(p.specifications?.[key] ?? "—")}</td>)}</tr>)}
          <tr><td>{isFa ? "قیمت" : "Price"}</td>{compareProducts.map((p) => { const offer = getOffer(p.id); return <td key={p.id}>{offer ? money(Number(offer.price), offer.currency, language) : "—"}</td>; })}</tr>
        </tbody></table></div>
      </section>}

      <footer className="store-footer"><span>© PIXELVA 3D STORE</span><span>{t.demoNotice}</span><Link href="/admin">{t.admin} ↗</Link></footer>

      {cartOpen && <div className="drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}>
        <aside className="cart-drawer" aria-label={t.cart}>
          <div className="drawer-heading"><div><span className="eyebrow">{t.cart}</span><h2>{t.cart}</h2></div><button className="close-button" onClick={() => setCartOpen(false)} aria-label={t.close}>×</button></div>
          {cart.length === 0 ? <div className="empty-state">{t.emptyCart}</div> : <div className="cart-lines">{cart.map((line) => <div className="cart-line" key={line.productId + (line.variantId ?? "")}>
            <div className="cart-thumb">{line.image ? <Image src={line.image} alt="" width={58} height={65} unoptimized /> : <span>PV</span>}</div>
            <div className="cart-line-main"><strong>{isFa ? line.nameFa : line.nameEn}</strong><span>{money(line.price, line.currency, language)}</span><div className="quantity-control"><button onClick={() => changeQuantity(line.productId, line.variantId, -1)} aria-label="Decrease quantity">−</button><b>{line.quantity}</b><button onClick={() => changeQuantity(line.productId, line.variantId, 1)} aria-label="Increase quantity">＋</button><button className="remove-line" onClick={() => removeFromCart(line.productId, line.variantId)}>{t.remove}</button></div></div>
            <strong className="line-total">{money(line.price * line.quantity, line.currency, language)}</strong>
          </div>)}</div>}
          {cart.length > 0 && <div className="cart-summary"><div className="summary-total"><span>{t.total}</span><strong>{mixedCurrencies ? "—" : money(total, cartCurrency, language)}</strong></div>{mixedCurrencies && <p className="error-text">{t.currencyMismatch}</p>}<button className="checkout-button" disabled={busy || mixedCurrencies} onClick={createOrder}>{busy ? "…" : t.checkout}<span>↗</span></button><p className="demo-disclaimer">{t.demoNotice}</p></div>}
        </aside>
      </div>}
    </main>
  );
}
