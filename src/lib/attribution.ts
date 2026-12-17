export type LeadSourceCode =
  | "DIRECT_WEB"
  | "ORGANIC_SEARCH"
  | "UTM_CAMPAIGN"
  | "PAID_CAMPAIGN"
  | "REFERRAL_WEB"
  | "WEBSITE_RFQ"
  | "ZALO"
  | "FACEBOOK"
  | "WALK_IN"
  | "HOTLINE"
  | "EVENT"
  | "REFERRAL"
  | "EMAIL";

export const LEAD_SOURCE_LABELS: Record<string, string> = {
  DIRECT_WEB: "Truy cập trực tiếp Website",
  ORGANIC_SEARCH: "Tìm kiếm tự nhiên (SEO)",
  UTM_CAMPAIGN: "Chiến dịch truyền thông (UTM)",
  PAID_CAMPAIGN: "Quảng cáo trả phí (Ads/CPC)",
  REFERRAL_WEB: "Website giới thiệu bên ngoài",
  WEBSITE_RFQ: "Biểu mẫu Website (smlabvn.com)",
  ZALO: "Zalo",
  FACEBOOK: "Facebook",
  WALK_IN: "Tại cửa hàng",
  HOTLINE: "Điện thoại / Hotline",
  EVENT: "Hội thảo & Triển lãm STEM",
  REFERRAL: "Đối tác / Khách cũ giới thiệu",
  EMAIL: "Email liên hệ trực tiếp",
};

export interface LeadAttribution {
  source: LeadSourceCode;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  landingPath?: string;
  referrerHost?: string;
  capturedAt: number;
}

export const ATTRIBUTION_STORAGE_KEY = "smlab_lead_attribution";

const SEARCH_ENGINE_PATTERNS = [
  "google.",
  "bing.",
  "coccoc.",
  "duckduckgo.",
  "yahoo.",
  "ecosia.",
];

function extractExternalReferrerHost(referrer: string, currentHostname: string): string | undefined {
  if (!referrer) return undefined;
  try {
    const url = new URL(referrer);
    if (!url.hostname || url.hostname === currentHostname) return undefined;
    if (
      (currentHostname === "localhost" || currentHostname === "127.0.0.1") &&
      (url.hostname === "localhost" || url.hostname === "127.0.0.1")
    ) {
      return undefined;
    }
    return url.hostname.toLowerCase();
  } catch {
    return undefined;
  }
}

function classifyChannel(input: {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  hasPaidClickId?: boolean;
  referrerHost?: string;
}): LeadSourceCode {
  const medium = (input.utmMedium || "").toLowerCase();
  if (
    input.hasPaidClickId ||
    medium === "cpc" ||
    medium === "ppc" ||
    medium === "paid" ||
    medium === "ads" ||
    medium === "paid_social"
  ) {
    return "PAID_CAMPAIGN";
  }
  if (input.utmSource || input.utmCampaign || input.utmMedium) {
    return "UTM_CAMPAIGN";
  }
  if (input.referrerHost) {
    const isSearch = SEARCH_ENGINE_PATTERNS.some((p) => input.referrerHost!.includes(p));
    return isSearch ? "ORGANIC_SEARCH" : "REFERRAL_WEB";
  }
  return "DIRECT_WEB";
}

export function captureFirstTouchAttribution(): void {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = (params.get("utm_source") || "").trim().slice(0, 80) || undefined;
    const utmMedium = (params.get("utm_medium") || "").trim().slice(0, 80) || undefined;
    const utmCampaign = (params.get("utm_campaign") || "").trim().slice(0, 120) || undefined;
    const hasPaidClickId = Boolean(params.get("gclid") || params.get("fbclid"));
    const hasNewUtm = Boolean(utmSource || utmMedium || utmCampaign || hasPaidClickId);

    const existing = readLeadAttribution();
    if (existing && !hasNewUtm) {
      return;
    }

    const referrerHost =
      extractExternalReferrerHost(document.referrer, window.location.hostname) ||
      existing?.referrerHost;
    const landingPath = existing?.landingPath || window.location.pathname || "/";
    const source = classifyChannel({
      utmSource,
      utmMedium,
      utmCampaign,
      hasPaidClickId,
      referrerHost,
    });

    const record: LeadAttribution = {
      source,
      utmSource: utmSource || existing?.utmSource,
      utmMedium: utmMedium || existing?.utmMedium,
      utmCampaign: utmCampaign || existing?.utmCampaign,
      landingPath,
      referrerHost,
      capturedAt: existing?.capturedAt || Date.now(),
    };

    sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // ignore sessionStorage restrictions
  }
}

export function readLeadAttribution(): LeadAttribution | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.source === "string") {
      return parsed as LeadAttribution;
    }
    return null;
  } catch {
    return null;
  }
}
