import type { NextConfig } from "next";

import { securityHeaders } from "./src/lib/security-headers";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  onDemandEntries: { maxInactiveAge: 10 * 60_000, pagesBufferLength: 12 },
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
