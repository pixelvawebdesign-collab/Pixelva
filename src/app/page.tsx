"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { motion } from "framer-motion";

const HeroScene = dynamic(() => import("@/components/hero-scene"), {
  ssr: false,
  loading: () => <div className="scene-loading" />,
});

const copy = {
  fa: {
    nav: ["محصولات", "برندها", "درباره ما"],
    eyebrow: "نسل تازه‌ای از تجربه خرید دیجیتال",
    title: "تکنولوژی را",
    accent: "متفاوت لمس کن.",
    description:
      "به دنیای سه‌بعدی Pixelva خوش آمدی؛ جایی برای کشف گوشی‌ها، گجت‌ها و جزئیات دنیای تکنولوژی.",
    explore: "کشف دنیای محصولات",
    collection: "مشاهده مجموعه",
    scroll: "برای کشف بیشتر اسکرول کن",
    tag: "تجربه‌ای فراتر از یک فروشگاه",
  },
  en: {
    nav: ["Products", "Brands", "About"],
    eyebrow: "A new generation of digital shopping",
    title: "Experience tech",
    accent: "from a new dimension.",
    description:
      "Welcome to Pixelva 3D — explore smartphones, smart devices and the details that make technology inspiring.",
    explore: "Explore the experience",
    collection: "View collection",
    scroll: "Scroll to discover",
    tag: "More than a store. An experience.",
  },
};

export default function Home() {
  const [language, setLanguage] = useState<"fa" | "en">("fa");
  const t = copy[language];
  const isFa = language === "fa";

  return (
    <main className={isFa ? "site-shell" : "site-shell ltr"} dir={isFa ? "rtl" : "ltr"}>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <a className="brand" href="#" aria-label="Pixelva home">
          <span className="brand-mark">P.</span>
          <span>PIXELVA</span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {t.nav.map((item) => <a href="#discover" key={item}>{item}</a>)}
        </nav>
        <div className="top-actions">
          <button className="language-toggle" onClick={() => setLanguage(isFa ? "en" : "fa")} aria-label="Change language">
            {isFa ? "EN" : "فا"}
          </button>
          <a className="menu-link" href="#discover">{isFa ? "شروع کن" : "Get started"} <span>↗</span></a>
        </div>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <motion.div className="eyebrow" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="eyebrow-dot" /> {t.eyebrow}
          </motion.div>
          <motion.h1 id="hero-title" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }}>
            {t.title}<br /><span>{t.accent}</span>
          </motion.h1>
          <motion.p className="hero-description" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.25 }}>
            {t.description}
          </motion.p>
          <motion.div className="hero-actions" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.35 }}>
            <a className="primary-button" href="#discover">{t.explore}<span>↗</span></a>
            <a className="secondary-button" href="#discover">{t.collection}</a>
          </motion.div>
          <div className="hero-footnote"><span className="footnote-line" />{t.tag}</div>
        </div>

        <div className="hero-visual">
          <div className="visual-orbit orbit-a" />
          <div className="visual-orbit orbit-b" />
          <HeroScene />
          <div className="floating-label label-top"><span className="label-pulse" /> 3D INTERACTIVE</div>
          <div className="floating-label label-bottom"><span>01</span> / IMMERSIVE WORLD</div>
          <div className="visual-glow" />
        </div>
      </section>

      <footer id="discover" className="bottom-bar">
        <div className="scroll-cue"><span className="scroll-mouse">↓</span>{t.scroll}</div>
        <div className="bottom-index"><span>01</span><i /> 03</div>
      </footer>
    </main>
  );
}
