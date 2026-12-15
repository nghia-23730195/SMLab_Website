import type { NextConfig } from "next";

function securityHeaders(preview = false) {
  const dev = process.env.NODE_ENV === "development";
  // Nguồn ngoài chỉ được thêm khi bật đo lường tương ứng.
  const ga = process.env.NEXT_PUBLIC_GA_ID ? " https://www.googletagmanager.com" : "";
  const gaConnect = process.env.NEXT_PUBLIC_GA_ID ? " https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com" : "";
  const plausible = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ? " " + new URL(process.env.NEXT_PUBLIC_PLAUSIBLE_SRC || "https://plausible.io/js/script.js").origin : "";
  const csp = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    preview ? "frame-ancestors 'self'" : "frame-ancestors 'none'",
    "form-action 'self'",
    "script-src 'self' 'wasm-unsafe-eval'" + ga + plausible + (dev ? " 'unsafe-eval'" : ""),
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob:" + (ga ? " https://*.google-analytics.com https://www.googletagmanager.com" : ""),
    "media-src 'self' blob:",
    "worker-src 'self' blob:",
    "connect-src 'self'" + gaConnect + plausible + (dev ? " ws: wss:" : ""),
    "frame-src 'self' https://www.google.com https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com",
    "report-uri /api/csp-report",
  ].join("; ");
  return [
    { key: "X-Frame-Options", value: preview ? "SAMEORIGIN" : "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Strict-Transport-Security", value: "max-age=31536000" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
    { key: "Content-Security-Policy-Report-Only", value: csp },
  ];
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    // Only the editor and document viewer embed local responses.
    const embedded = [
      { type: "header" as const, key: "sec-fetch-site", value: "same-origin" },
      { type: "header" as const, key: "sec-fetch-dest", value: "iframe" },
    ];
    return [
      { source: "/:path*", headers: securityHeaders() },
      { source: "/site-preview/:id", has: embedded, headers: securityHeaders(true) },
      { source: "/api/de-tai/:id", has: embedded, headers: securityHeaders(true) },
    ];
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
