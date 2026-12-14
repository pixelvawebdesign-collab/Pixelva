import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pixelva 3D Store | دنیای سه‌بعدی تکنولوژی",
  description:
    "تجربه‌ای سه‌بعدی برای کشف گوشی‌ها، تبلت‌ها، ساعت‌های هوشمند و لوازم جانبی.",
  applicationName: "Pixelva 3D Store",
  icons: { icon: "/icon.svg", shortcut: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#08090d",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
