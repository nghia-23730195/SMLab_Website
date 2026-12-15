"use client";
import { useEffect, useState } from "react";
import { useReportWebVitals } from "next/web-vitals";
import { forwardEvent } from "@/lib/analytics";

// Đo lường bên thứ ba, chỉ bật khi đặt biến môi trường:
//  - NEXT_PUBLIC_PLAUSIBLE_DOMAIN (vd: smlabvn.com): không dùng cookie, không cần hỏi đồng ý.
//  - NEXT_PUBLIC_GA_ID (vd: G-XXXXXXX): dùng cookie, chỉ tải sau khi khách bấm "Đồng ý".
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "";
const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN || "";
const PLAUSIBLE_SRC = process.env.NEXT_PUBLIC_PLAUSIBLE_SRC || "https://plausible.io/js/script.js";
const CONSENT_KEY = "smlab-analytics-consent";

type Win = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  plausible?: ((event: string, options?: { props?: Record<string, string | number> }) => void) & { q?: unknown[] };
};

function readConsent() {
  try { return localStorage.getItem(CONSENT_KEY); } catch { return null; }
}
function writeConsent(value: "granted" | "denied") {
  try { localStorage.setItem(CONSENT_KEY, value); } catch { /* trình duyệt chặn lưu trữ */ }
}

function addScript(src: string, attrs: Record<string, string> = {}) {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
  document.head.appendChild(s);
}

function loadGa() {
  const w = window as Win;
  if (!GA_ID || w.gtag) return;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", GA_ID, { anonymize_ip: true });
  addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`);
}

function loadPlausible() {
  const w = window as Win;
  if (!PLAUSIBLE_DOMAIN) return;
  w.plausible = w.plausible || Object.assign((...args: unknown[]) => { (w.plausible!.q = w.plausible!.q || []).push(args); }, {});
  addScript(PLAUSIBLE_SRC, { "data-domain": PLAUSIBLE_DOMAIN, defer: "" });
}

export function SiteAnalytics() {
  const [askConsent, setAskConsent] = useState(false);

  useEffect(() => {
    loadPlausible();
    if (!GA_ID) return;
    const consent = readConsent();
    if (consent === "granted") loadGa();
    else if (!consent) setAskConsent(true);
  }, []);

  useReportWebVitals((metric) => {
    // LCP, INP, CLS... gửi về GA4/Plausible để theo dõi Core Web Vitals thực tế.
    const value = Math.round(metric.name === "CLS" ? metric.value * 1000 : metric.value);
    forwardEvent("web_vitals", { metric: metric.name, value, rating: metric.rating || "" });
  });

  if (!askConsent) return null;
  const choose = (value: "granted" | "denied") => {
    writeConsent(value);
    setAskConsent(false);
    if (value === "granted") loadGa();
  };
  return (
    <div
      role="region"
      aria-label="Đồng ý đo lường"
      className="print:hidden fixed z-50 left-3 right-3 bottom-[calc(68px+env(safe-area-inset-bottom))] md:bottom-4 md:left-4 md:right-auto md:max-w-sm rounded-lg border border-outline bg-surface p-4 shadow-lg text-body-sm text-on-surface"
    >
      <p>
        SM-LAB muốn dùng Google Analytics (có cookie) để biết trang nào hữu ích với khách hàng. Dữ liệu không dùng để quảng cáo.{" "}
        <a href="/chinh-sach-du-lieu" className="text-primary underline">Chính sách dữ liệu</a>
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => choose("granted")} className="min-h-[44px] flex-1 rounded-md bg-primary px-4 font-semibold text-on-primary">
          Đồng ý
        </button>
        <button type="button" onClick={() => choose("denied")} className="min-h-[44px] flex-1 rounded-md border border-outline px-4 font-semibold text-on-surface">
          Từ chối
        </button>
      </div>
    </div>
  );
}
