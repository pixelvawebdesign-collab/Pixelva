"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Order = {
  id: string; order_number: string; status: string; currency: string; subtotal: number;
  item_count: number; created_at: string;
};

export default function OrderHistory() {
  const [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem("pixelva.demo.orders") ?? "[]");
      if (Array.isArray(data)) setOrders(data);
    } catch { setOrders([]); }
  }, []);
  return <main className="simple-page" dir="rtl">
    <header className="simple-top"><Link className="brand" href="/"><span className="brand-mark">P.</span><span>PIXELVA</span></Link><Link href="/">بازگشت به فروشگاه ↗</Link></header>
    <section className="simple-content">
      <div className="eyebrow"><span className="eyebrow-dot" />PIXELVA DEMO</div>
      <h1>سوابق سفارش‌های آزمایشی</h1>
      <p className="simple-lead">این سوابق فقط در همین مرورگر ذخیره شده‌اند. پنل مدیریت، فهرست سفارش‌های ثبت‌شده در سرور را نمایش می‌دهد.</p>
      {orders.length === 0 ? <div className="empty-state">هنوز سفارشی در این مرورگر ثبت نشده است.<Link href="/">رفتن به فروشگاه</Link></div> : <div className="history-list">
        {orders.map((order) => <Link className="history-card" href={`/orders/${encodeURIComponent(order.order_number)}`} key={order.id}>
          <div><span className="history-kicker">DEMO ORDER</span><h3>{order.order_number}</h3><span>{new Date(order.created_at).toLocaleString("fa-IR")}</span></div>
          <div className="history-meta"><strong>{Number(order.subtotal).toLocaleString("fa-IR")} {order.currency}</strong><span>{order.item_count} قلم · {order.status}</span></div>
        </Link>)}
      </div>}
    </section>
  </main>;
}
