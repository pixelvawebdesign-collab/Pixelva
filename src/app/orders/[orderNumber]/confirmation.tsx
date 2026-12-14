"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type Order = {
  id: string; order_number: string; status: string; currency: string; subtotal: number;
  item_count: number; demo_only: boolean; created_at: string;
  items?: { nameFa: string; nameEn: string; quantity: number; price: number }[];
};

export default function OrderConfirmation() {
  const params = useParams<{ orderNumber: string }>();
  const orderNumber = decodeURIComponent(params.orderNumber);
  const [order, setOrder] = useState<Order | null>(null);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("pixelva.demo.orders") ?? "[]");
      if (Array.isArray(saved)) setOrder(saved.find((item) => item.order_number === orderNumber) ?? null);
    } catch { setOrder(null); }
  }, [orderNumber]);

  return <main className="simple-page" dir="rtl">
    <header className="simple-top"><Link className="brand" href="/"><span className="brand-mark">P.</span><span>PIXELVA</span></Link><Link href="/orders">سوابق سفارش‌ها</Link></header>
    <section className="simple-content confirmation-content">
      <div className="success-mark">✓</div>
      <div className="eyebrow"><span className="eyebrow-dot" />DEMO CHECKOUT</div>
      <h1>سفارش آزمایشی ثبت شد</h1>
      <p className="simple-lead">این ثبت سفارش صرفاً برای نمایش عملکرد فروشگاه است. هیچ پرداخت، خرید یا ارسال واقعی انجام نشده است.</p>
      {order ? <div className="confirmation-card">
        <span className="history-kicker">DEMO ORDER NUMBER</span><strong className="order-number">{order.order_number}</strong>
        <div className="confirmation-grid"><div><span>وضعیت</span><b>{order.status === "demo_pending" ? "در انتظار تأیید نمایشی" : order.status}</b></div><div><span>تعداد اقلام</span><b>{order.item_count}</b></div><div><span>مجموع آزمایشی</span><b>{Number(order.subtotal).toLocaleString("fa-IR")} {order.currency}</b></div><div><span>زمان ثبت</span><b>{new Date(order.created_at).toLocaleString("fa-IR")}</b></div></div>
        <div className="confirmation-items">{order.items?.map((item, index) => <div key={index}><span>{item.nameFa} × {item.quantity}</span><b>{(item.price * item.quantity).toLocaleString("fa-IR")} {order.currency}</b></div>)}</div>
      </div> : <div className="empty-state">جزئیات این سفارش در حافظه همین مرورگر پیدا نشد. اگر با دستگاه دیگری سفارش را ثبت کرده‌ای، آن را در پنل مدیریت می‌توان مشاهده کرد.</div>}
      <div className="simple-actions"><Link className="primary-button" href="/">بازگشت به فروشگاه ↗</Link><Link className="secondary-button" href="/orders">مشاهده سوابق</Link></div>
    </section>
  </main>;
}
