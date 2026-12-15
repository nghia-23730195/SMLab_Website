import type { Metadata } from "next";
import { Be_Vietnam_Pro, Inter, JetBrains_Mono } from "next/font/google";
import { siteUrl } from "@/lib/seo";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  variable: "--font-be-vietnam-pro",
});

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Phòng Lab STEM, Thiết bị IoT – Robotics & Chế tạo Công nghệ | SM-LAB",
  description:
    "SM-LAB nghiên cứu, thiết kế và chế tạo phòng Lab STEM đồng bộ chuẩn GDPT 2018, bộ KIT thực hành điện tử IoT – Robotics an toàn và dịch vụ gia công In 3D kỹ thuật tại Việt Nam.",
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
    <html
      lang="vi"
      className={`${beVietnamPro.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=swap"
          rel="stylesheet"
        />
      </head>
      {/* Grammarly can add data-gr-* attributes to body before React hydrates. */}
      <body suppressHydrationWarning className="bg-surface-canvas text-on-surface font-body antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
