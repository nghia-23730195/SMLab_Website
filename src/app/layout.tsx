import type { Metadata } from "next";
import "./fonts.css";
import { siteUrl } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Mô hình STEM, in 3D và linh kiện điện tử | SM-LAB",
  description:
    "SM-LAB làm mô hình STEM, in 3D theo file, tư vấn đồ án và đề tài KHKT, bán linh kiện điện tử có giá và tồn kho cho học sinh, giáo viên và maker tại Việt Nam.",
  // Mã xác minh Google Search Console / Bing Webmaster (đặt trong biến môi trường).
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <head>
        <link rel="preload" href="/fonts/inter-vietnamese-67d05234e2c78330-s.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/inter-latin-586e57b3d60ee73a-s.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      {/* Grammarly can add data-gr-* attributes to body before React hydrates. */}
      <body suppressHydrationWarning className="bg-surface-canvas text-on-surface font-body antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
