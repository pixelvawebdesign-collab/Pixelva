"use client";

import { useEffect, useState } from "react";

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
    <header className="simple-top"><a className="brand" href="/"><span className="brand-mark">P.</span><span>PIXELVA</span></a><a href="/">بازگشت به فروشگاه ↗</a></header>
    <section className="simple-content">
      <div className="eyebrow"><span className="eyebrow-dot" />PIXELVA DEMO</div>
      <h1>سوابق سفارش‌های آزمایشی</h1>
      <p className="simple-lead">این سوابق فقط در همین مرورگر ذخیره شده‌اند. پنل مدیریت، فهرست سفارش‌های ثبت‌شده در سرور را نمایش می‌دهد.</p>
      {orders.length === 0 ? <div className="empty-state">هنوز سفارشی در این مرورگر ثبت نشده است.<a href="/">رفتن به فروشگاه</a></div> : <div className="history-list">
        {orders.map((order) => <a className="history-card" href={`/orders/${encodeURIComponent(order.order_number)}`} key={order.id}>
          <div><span className="history-kicker">DEMO ORDER</span><h3>{order.order_number}</h3><span>{new Date(order.created_at).toLocaleString("fa-IR")}</span></div>
          <div className="history-meta"><strong>{Number(order.subtotal).toLocaleString("fa-IR")} {order.currency}</strong><span>{order.item_count} قلم · {order.status}</span></div>
        </a>)}
      </div>}
    </section>
  </main>;
}
