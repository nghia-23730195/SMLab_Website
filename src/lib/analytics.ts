export type FunnelEvent =
  | "product_view"
  | "quote_add"
  | "form_start"
  | "form_submit_success"
  | "contact_call_click"
  | "contact_zalo_click"
  | "contact_quote_click";

export function trackEvent(event: FunnelEvent) {
  if (typeof window === "undefined") return;
  // Gửi kèm tới GA4/Plausible nếu đã bật (chỉ tên sự kiện, không có thông tin cá nhân).
  forwardEvent(event);
  // Aggregate event counter only: no names, contact details, URLs, or device identifiers.
  const payload = JSON.stringify({ event });
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const ok = navigator.sendBeacon(
        "/api/analytics",
        new Blob([payload], { type: "application/json" })
      );
      if (ok) return;
    }
  } catch {
    // fallback to fetch below
  }
  void fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
  }).catch(() => {});
}

type AnalyticsWindow = Window & {
  gtag?: (...args: unknown[]) => void;
  plausible?: (event: string, options?: { props?: Record<string, string | number> }) => void;
};

/** Gửi sự kiện tới GA4/Plausible nếu đã được tải (xem SiteAnalytics). */
export function forwardEvent(name: string, props?: Record<string, string | number>) {
  if (typeof window === "undefined") return;
  const w = window as AnalyticsWindow;
  try {
    w.gtag?.("event", name, props || {});
    w.plausible?.(name, props ? { props } : undefined);
  } catch {
    // công cụ đo lường lỗi không được ảnh hưởng trang
  }
}
