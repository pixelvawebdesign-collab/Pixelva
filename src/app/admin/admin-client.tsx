"use client";

import { useCallback, useState } from "react";
import Link from "next/link";

type Product = {
  id: string; slug: string; name_fa: string; name_en: string; model_code: string | null;
  description_fa: string | null; description_en: string | null; publication_status: string;
  brand_id: string | null; category_id: string | null; specifications: Record<string, unknown>;
  product_family: string | null; release_year: number | null; source_name: string | null; source_url: string | null;
  source_locale: string | null; source_checked_at: string | null; verification_status: string;
  brand?: { name_fa: string; name_en: string } | null; category?: { name_fa: string; name_en: string } | null;
};
type Category = { id: string; slug: string; name_fa: string; name_en: string; parent_id: string | null; sort_order: number; is_active: boolean; description_fa?: string | null; description_en?: string | null };
type Dashboard = {
  products: Product[]; categories: Category[]; brands: { id: string; name_fa: string; name_en: string }[];
  orders: { id: string; order_number: string; status: string; currency: string; subtotal: number; created_at: string; items: { product_name_snapshot: string; quantity: number; unit_price: number }[] }[];
  sources: { id: string; name: string; market: string; is_active: boolean; last_checked_at: string | null; last_success_at: string | null; consecutive_failures: number }[];
  offers: { id: string; product_id: string; price: number; currency: string; offer_status: string; observed_at: string; expires_at: string | null; source?: { name: string; market: string; is_active: boolean }; product?: { name_fa: string; name_en: string } }[];
};

const emptyProduct = { id: "", slug: "", name_fa: "", name_en: "", model_code: "", description_fa: "", description_en: "", brand_id: "", category_id: "", publication_status: "draft", specifications: "{}", product_family: "", release_year: "", source_name: "", source_url: "", source_locale: "", verification_status: "pending_manual_review" };
const emptyCategory = { id: "", slug: "", name_fa: "", name_en: "", parent_id: "", description_fa: "", description_en: "", sort_order: 0, is_active: true };

export default function AdminClient() {
  const [token, setToken] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [tab, setTab] = useState<"products" | "categories" | "orders" | "prices">("products");
  const [productForm, setProductForm] = useState(emptyProduct);
  const [categoryForm, setCategoryForm] = useState(emptyCategory);
  const [showProductForm, setShowProductForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [rotatedToken, setRotatedToken] = useState("");

  const callAdmin = useCallback(async (action: string, extra: Record<string, unknown> = {}) => {
    const response = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": token },
      body: JSON.stringify({ action, ...extra }), cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? "Admin request failed");
    return result;
  }, [token]);

  const refresh = useCallback(async () => {
    if (!token) return;
    setLoading(true); setError("");
    try {
      const result = await callAdmin("dashboard");
      setDashboard(result.data); setAuthenticated(true);
    } catch (err) {
      setAuthenticated(false); setDashboard(null);
      setError(err instanceof Error ? err.message : "ورود ناموفق بود.");
    } finally { setLoading(false); }
  }, [callAdmin, token]);

  async function login(event: React.FormEvent) { event.preventDefault(); await refresh(); }

  async function saveProduct(event: React.FormEvent) {
    event.preventDefault(); setLoading(true); setError(""); setSuccess("");
    try {
      let specifications: Record<string, unknown>;
      try { specifications = JSON.parse(productForm.specifications || "{}"); } catch { throw new Error("ساختار مشخصات باید JSON معتبر باشد."); }
      if (!specifications || Array.isArray(specifications) || typeof specifications !== "object") throw new Error("مشخصات باید یک شیء JSON باشد.");
      await callAdmin("save_product", { product: { ...productForm, specifications, brand_id: productForm.brand_id || null, category_id: productForm.category_id || null, release_year: productForm.release_year ? Number(productForm.release_year) : null } });
      setProductForm(emptyProduct); setShowProductForm(false); setSuccess("محصول ذخیره شد."); await refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "ذخیره محصول ناموفق بود."); }
    finally { setLoading(false); }
  }

  async function archiveProduct(id: string) {
    if (!window.confirm("محصول از فروشگاه خارج و بایگانی شود؟ سفارش‌های قبلی حفظ می‌شوند.")) return;
    setLoading(true);
    try { await callAdmin("archive_product", { id }); setSuccess("محصول بایگانی شد."); await refresh(); }
    catch (err) { setError(err instanceof Error ? err.message : "عملیات ناموفق بود."); }
    finally { setLoading(false); }
  }

  async function saveCategory(event: React.FormEvent) {
    event.preventDefault(); setLoading(true); setError(""); setSuccess("");
    try {
      await callAdmin("save_category", { category: { ...categoryForm, parent_id: categoryForm.parent_id || null } });
      setCategoryForm(emptyCategory); setShowCategoryForm(false); setSuccess("دسته‌بندی ذخیره شد."); await refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "ذخیره دسته‌بندی ناموفق بود."); }
    finally { setLoading(false); }
  }

  async function archiveCategory(id: string) {
    if (!window.confirm("دسته‌بندی غیرفعال شود؟ محصولات قبلی حذف نمی‌شوند.")) return;
    setLoading(true);
    try { await callAdmin("archive_category", { id }); setSuccess("دسته‌بندی غیرفعال شد."); await refresh(); }
    catch (err) { setError(err instanceof Error ? err.message : "عملیات ناموفق بود."); }
    finally { setLoading(false); }
  }

  async function rotateToken() {
    if (!window.confirm("کلید فعلی بلافاصله باطل می‌شود. کلید جدید را ذخیره کن. ادامه می‌دهی؟")) return;
    setLoading(true);
    try {
      const result = await callAdmin("rotate_token");
      setRotatedToken(result.data.token); setToken(result.data.token); setSuccess("کلید جدید ساخته شد؛ آن را در جای امن نگه دار.");
    } catch (err) { setError(err instanceof Error ? err.message : "تعویض کلید ناموفق بود."); }
    finally { setLoading(false); }
  }

  if (!authenticated || !dashboard) return <main className="admin-login-page" dir="rtl">
    <header className="simple-top"><Link className="brand" href="/"><span className="brand-mark">P.</span><span>PIXELVA</span></Link><Link href="/">بازگشت به فروشگاه ↗</Link></header>
    <form className="admin-login-card" onSubmit={login}>
      <div className="eyebrow"><span className="eyebrow-dot" />PIXELVA CONTROL ROOM</div>
      <h1>ورود به پنل مدیریت</h1>
      <p>برای مشاهده سفارش‌ها و ویرایش محصولات، کلید مدیریتی را وارد کن. این کلید فقط در حافظه همین صفحه نگه داشته می‌شود.</p>
      <label>کلید دسترسی مدیر<input type="password" autoComplete="current-password" value={token} onChange={(event) => setToken(event.target.value)} required minLength={32} /></label>
      {error && <div className="admin-error">{error}</div>}
      <button className="checkout-button" disabled={loading || token.length < 32}>{loading ? "در حال بررسی…" : "ورود امن ↗"}</button>
    </form>
  </main>;

  const products = dashboard.products;
  const orders = dashboard.orders;
  return <main className="admin-page" dir="rtl">
    <header className="simple-top"><Link className="brand" href="/"><span className="brand-mark">P.</span><span>PIXELVA</span></Link><div className="admin-top-actions"><span>DEMO ADMIN</span><button onClick={rotateToken}>تعویض کلید مدیر</button><button onClick={() => { setAuthenticated(false); setDashboard(null); setToken(""); }}>خروج</button></div></header>
    <section className="admin-content">
      <div className="admin-heading"><div><div className="eyebrow"><span className="eyebrow-dot" />CONTROL ROOM</div><h1>مرکز مدیریت Pixelva</h1><p>مدیریت کاتالوگ، سفارش‌های آزمایشی و سلامت داده‌های قیمت.</p></div><button className="text-button" onClick={refresh}>↻ به‌روزرسانی داده‌ها</button></div>
      {error && <div className="admin-error">{error}</div>}{success && <div className="admin-success">{success}</div>}
      {rotatedToken && <div className="token-reveal"><b>کلید جدید مدیر — فقط همین بار نمایش داده می‌شود</b><code>{rotatedToken}</code><button onClick={() => navigator.clipboard.writeText(rotatedToken)}>کپی کلید</button><button onClick={() => setRotatedToken("")}>بستن</button></div>}
      <div className="admin-stats"><div><span>محصولات</span><strong>{products.length}</strong></div><div><span>منتشرشده</span><strong>{products.filter((p) => p.publication_status === "published").length}</strong></div><div><span>سفارش‌های Demo</span><strong>{orders.length}</strong></div><div><span>منابع قیمت</span><strong>{dashboard.sources.length}</strong></div></div>
      <nav className="admin-tabs"><button className={tab === "products" ? "active" : ""} onClick={() => setTab("products")}>محصولات</button><button className={tab === "categories" ? "active" : ""} onClick={() => setTab("categories")}>دسته‌بندی‌ها</button><button className={tab === "orders" ? "active" : ""} onClick={() => setTab("orders")}>سفارش‌های Demo</button><button className={tab === "prices" ? "active" : ""} onClick={() => setTab("prices")}>قیمت و منابع</button></nav>

      {tab === "products" && <section className="admin-panel">
        <div className="admin-panel-head"><div><h2>مدیریت محصولات</h2><p>برای حفظ سوابق سفارش، محصولات حذف فیزیکی نمی‌شوند و بایگانی می‌شوند.</p></div><button className="checkout-button compact" onClick={() => { setProductForm(emptyProduct); setShowProductForm(!showProductForm); }}>＋ محصول جدید</button></div>
        {showProductForm && <form className="admin-form" onSubmit={saveProduct}>
          <label>نام فارسی<input required value={productForm.name_fa} onChange={(e) => setProductForm({ ...productForm, name_fa: e.target.value })} /></label>
          <label>نام انگلیسی<input required value={productForm.name_en} onChange={(e) => setProductForm({ ...productForm, name_en: e.target.value })} /></label>
          <label>Slug<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={productForm.slug} onChange={(e) => setProductForm({ ...productForm, slug: e.target.value })} /></label>
          <label>کد مدل<input value={productForm.model_code} onChange={(e) => setProductForm({ ...productForm, model_code: e.target.value })} /></label>
          <label>خانواده محصول<input value={productForm.product_family} onChange={(e) => setProductForm({ ...productForm, product_family: e.target.value })} /></label>
          <label>سال معرفی<input type="number" min="2000" max="2100" value={productForm.release_year} onChange={(e) => setProductForm({ ...productForm, release_year: e.target.value })} /></label>
          <label>نام منبع رسمی<input value={productForm.source_name} onChange={(e) => setProductForm({ ...productForm, source_name: e.target.value })} /></label>
          <label>لینک منبع رسمی<input type="url" value={productForm.source_url} onChange={(e) => setProductForm({ ...productForm, source_url: e.target.value })} /></label>
          <label>زبان / منطقه منبع<input placeholder="global / de-DE / en-US" value={productForm.source_locale} onChange={(e) => setProductForm({ ...productForm, source_locale: e.target.value })} /></label>
          <label>وضعیت راستی‌آزمایی<select value={productForm.verification_status} onChange={(e) => setProductForm({ ...productForm, verification_status: e.target.value })}><option value="official_specs_verified">مشخصات رسمی بررسی‌شده</option><option value="official_listing_verified">فهرست رسمی؛ مشخصات ناقص</option><option value="pending_manual_review">نیازمند بررسی دستی</option><option value="needs_reverification">نیازمند راستی‌آزمایی مجدد</option></select></label>
          <label>برند<select value={productForm.brand_id} onChange={(e) => setProductForm({ ...productForm, brand_id: e.target.value })}><option value="">بدون برند</option>{dashboard.brands.map((b) => <option key={b.id} value={b.id}>{b.name_fa} / {b.name_en}</option>)}</select></label>
          <label>دسته‌بندی<select value={productForm.category_id} onChange={(e) => setProductForm({ ...productForm, category_id: e.target.value })}><option value="">بدون دسته</option>{dashboard.categories.filter((c) => c.is_active).map((c) => <option key={c.id} value={c.id}>{c.name_fa}</option>)}</select></label>
          <label>وضعیت انتشار<select value={productForm.publication_status} onChange={(e) => setProductForm({ ...productForm, publication_status: e.target.value })}><option value="draft">پیش‌نویس</option><option value="published">منتشرشده</option><option value="archived">بایگانی</option></select></label>
          <label>توضیحات فارسی<textarea value={productForm.description_fa} onChange={(e) => setProductForm({ ...productForm, description_fa: e.target.value })} /></label>
          <label>توضیحات انگلیسی<textarea value={productForm.description_en} onChange={(e) => setProductForm({ ...productForm, description_en: e.target.value })} /></label>
          <label className="wide-field">مشخصات فنی (JSON)<textarea rows={5} value={productForm.specifications} onChange={(e) => setProductForm({ ...productForm, specifications: e.target.value })} /></label>
          <div className="wide-field admin-form-actions"><button className="checkout-button" disabled={loading}>ذخیره محصول</button><button type="button" className="secondary-button" onClick={() => setShowProductForm(false)}>انصراف</button></div>
        </form>}
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>محصول</th><th>دسته</th><th>تأیید داده</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody>
          {products.map((p) => <tr key={p.id}><td><b>{p.name_fa}</b><small>{p.name_en} · {p.slug}</small></td><td>{p.category?.name_fa ?? "—"}</td><td>{p.verification_status === "official_specs_verified" ? "مشخصات رسمی" : p.verification_status === "official_listing_verified" ? "فهرست رسمی" : "نیازمند بررسی"}{p.source_url && <small><a href={p.source_url} target="_blank" rel="noreferrer">منبع ↗</a></small>}</td><td><span className={p.publication_status === "published" ? "status-live" : "status-muted"}>{p.publication_status}</span></td><td><button className="table-action" onClick={() => { setProductForm({ ...emptyProduct, ...p, brand_id: p.brand_id ?? "", category_id: p.category_id ?? "", model_code: p.model_code ?? "", description_fa: p.description_fa ?? "", description_en: p.description_en ?? "", product_family: p.product_family ?? "", release_year: p.release_year?.toString() ?? "", source_name: p.source_name ?? "", source_url: p.source_url ?? "", source_locale: p.source_locale ?? "", verification_status: p.verification_status ?? "pending_manual_review", specifications: JSON.stringify(p.specifications ?? {}, null, 2) }); setShowProductForm(true); window.scrollTo({ top: 0, behavior: "smooth" }); }}>ویرایش</button>{p.publication_status !== "archived" && <button className="table-action danger" onClick={() => archiveProduct(p.id)}>بایگانی</button>}</td></tr>)}
        </tbody></table></div>
      </section>}

      {tab === "categories" && <section className="admin-panel">
        <div className="admin-panel-head"><div><h2>دسته‌بندی‌ها</h2><p>دسته‌های غیرفعال در فیلتر عمومی نمایش داده نمی‌شوند.</p></div><button className="checkout-button compact" onClick={() => { setCategoryForm(emptyCategory); setShowCategoryForm(!showCategoryForm); }}>＋ دسته جدید</button></div>
        {showCategoryForm && <form className="admin-form" onSubmit={saveCategory}>
          <label>نام فارسی<input required value={categoryForm.name_fa} onChange={(e) => setCategoryForm({ ...categoryForm, name_fa: e.target.value })} /></label>
          <label>نام انگلیسی<input required value={categoryForm.name_en} onChange={(e) => setCategoryForm({ ...categoryForm, name_en: e.target.value })} /></label>
          <label>Slug<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={categoryForm.slug} onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })} /></label>
          <label>دسته والد<select value={categoryForm.parent_id} onChange={(e) => setCategoryForm({ ...categoryForm, parent_id: e.target.value })}><option value="">بدون والد / دسته اصلی</option>{dashboard.categories.filter((c) => !c.parent_id && c.is_active && c.id !== categoryForm.id).map((c) => <option key={c.id} value={c.id}>{c.name_fa}</option>)}</select></label>
          <label>ترتیب نمایش<input type="number" value={categoryForm.sort_order} onChange={(e) => setCategoryForm({ ...categoryForm, sort_order: Number(e.target.value) })} /></label>
          <label>توضیحات فارسی<input value={categoryForm.description_fa} onChange={(e) => setCategoryForm({ ...categoryForm, description_fa: e.target.value })} /></label>
          <label>توضیحات انگلیسی<input value={categoryForm.description_en} onChange={(e) => setCategoryForm({ ...categoryForm, description_en: e.target.value })} /></label>
          <div className="wide-field admin-form-actions"><button className="checkout-button" disabled={loading}>ذخیره دسته‌بندی</button><button type="button" className="secondary-button" onClick={() => setShowCategoryForm(false)}>انصراف</button></div>
        </form>}
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>دسته</th><th>Slug</th><th>ترتیب</th><th>والد</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody>{dashboard.categories.map((c) => <tr key={c.id}><td>{c.name_fa}<small>{c.name_en}</small></td><td>{c.slug}</td><td>{c.sort_order}</td><td>{c.parent_id ? (dashboard.categories.find((parent) => parent.id === c.parent_id)?.name_fa ?? "—") : "دسته اصلی"}</td><td>{c.is_active ? "فعال" : "غیرفعال"}</td><td><button className="table-action" onClick={() => { setCategoryForm({ ...emptyCategory, ...c, parent_id: c.parent_id ?? "", description_fa: c.description_fa ?? "", description_en: c.description_en ?? "" }); setShowCategoryForm(true); }}>ویرایش</button>{c.is_active && <button className="table-action danger" onClick={() => archiveCategory(c.id)}>غیرفعال‌سازی</button>}</td></tr>)}</tbody></table></div>
      </section>}

      {tab === "orders" && <section className="admin-panel"><div className="admin-panel-head"><div><h2>سفارش‌های آزمایشی</h2><p>هیچ‌کدام از این سفارش‌ها پرداخت یا ارسال واقعی ندارند.</p></div></div>
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>شناسه سفارش</th><th>اقلام</th><th>مجموع</th><th>وضعیت</th><th>زمان</th></tr></thead><tbody>{orders.map((o) => <tr key={o.id}><td><b>{o.order_number}</b></td><td>{o.items?.map((i) => `${i.product_name_snapshot} × ${i.quantity}`).join("، ")}</td><td>{Number(o.subtotal).toLocaleString("fa-IR")} {o.currency}</td><td>{o.status}</td><td>{new Date(o.created_at).toLocaleString("fa-IR")}</td></tr>)}</tbody></table></div>
        {orders.length === 0 && <div className="empty-state">هنوز سفارش آزمایشی ثبت نشده است.</div>}
      </section>}

      {tab === "prices" && <section className="admin-panel"><div className="admin-panel-head"><div><h2>سلامت قیمت‌ها و منابع</h2><p>قیمت‌های آزمایشی از قیمت بازار جدا شده‌اند.</p></div></div>
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>منبع</th><th>بازار</th><th>وضعیت</th><th>آخرین بررسی</th><th>آخرین موفقیت</th><th>خطاهای متوالی</th></tr></thead><tbody>{dashboard.sources.map((s) => <tr key={s.id}><td>{s.name}</td><td>{s.market}</td><td>{s.is_active ? "فعال" : "غیرفعال"}</td><td>{s.last_checked_at ? new Date(s.last_checked_at).toLocaleString("fa-IR") : "—"}</td><td>{s.last_success_at ? new Date(s.last_success_at).toLocaleString("fa-IR") : "—"}</td><td>{s.consecutive_failures}</td></tr>)}</tbody></table></div>
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>محصول</th><th>قیمت</th><th>ارز</th><th>منبع</th><th>وضعیت پیشنهاد</th><th>مشاهده‌شده</th></tr></thead><tbody>{dashboard.offers.map((o) => <tr key={o.id}><td>{o.product?.name_fa ?? o.product_id}</td><td>{Number(o.price).toLocaleString("fa-IR")}</td><td>{o.currency}</td><td>{o.source?.name ?? "—"} {o.source?.market === "DEMO" ? "· نمونه" : ""}</td><td>{o.offer_status}</td><td>{new Date(o.observed_at).toLocaleString("fa-IR")}</td></tr>)}</tbody></table></div>
      </section>}
      <p className="admin-footnote">دسترسی مدیر با یک کلید مستقل کنترل می‌شود؛ سفارش‌ها صرفاً آزمایشی هستند و اطلاعات شخصی مشتری ذخیره نمی‌شود.</p>
    </section>
  </main>;
}
