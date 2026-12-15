import { CATEGORY_LABELS } from "@/lib/format";

export function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[-_/.,()+]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenizeSearch(value: string): string[] {
  const norm = normalizeSearch(value);
  return norm ? norm.split(" ").filter(Boolean) : [];
}

export interface SearchFilterOption {
  key: string;
  label: string;
  keywords: string[];
}

export const AUDIENCE_FILTERS: SearchFilterOption[] = [
  { key: "ALL", label: "Tất cả đối tượng & cấp học", keywords: [] },
  {
    key: "pho-thong",
    label: "THCS / THPT & CLB STEM",
    keywords: ["thcs", "thpt", "pho thong", "hoc sinh", "khtn", "gdpt 2018", "clb"],
  },
  {
    key: "dai-hoc",
    label: "Đại học, Cao đẳng & Nghiên cứu",
    keywords: ["dai hoc", "cao dang", "sinh vien", "giang vien", "nghien cuu", "su pham"],
  },
  {
    key: "doanh-nghiep",
    label: "Doanh nghiệp, Nhà máy & R&D",
    keywords: ["doanh nghiep", "nha may", "cong nghiep", "r&d", "r d", "tich hop he thong", "tu dong hoa"],
  },
];

export const APPLICATION_FILTERS: SearchFilterOption[] = [
  { key: "ALL", label: "Tất cả ứng dụng", keywords: [] },
  {
    key: "lap-trinh-iot",
    label: "Lập trình Nhúng, Cảm biến & IoT",
    keywords: ["iot", "mqtt", "modbus", "rs485", "lorawan", "esp32", "nhung", "quan trac", "dien nang"],
  },
  {
    key: "robotics-ai",
    label: "Robotics, Xe tự hành & AI Vision",
    keywords: ["robot", "ros2", "slam", "lidar", "thi giac may tinh", "dong hoc", "gap tha", "mecanum"],
  },
  {
    key: "thi-nghiem-khtn",
    label: "Thí nghiệm Vật lý & KHTN",
    keywords: ["vat ly", "khoa hoc tu nhien", "do thi", "newton", "dao dong", "cam ung dien tu"],
  },
  {
    key: "tao-mau-co-khi",
    label: "Gia công In 3D, Vỏ hộp & Đồ gá",
    keywords: ["in 3d", "tao mau", "vo thiet bi", "vo hop", "do ga", "jig", "petg", "pa cf", "cad"],
  },
];

export const CATALOG_FILTER_STORAGE_KEY = "smlab_catalog_filter_query";

export interface SearchableProductInput {
  sku: string;
  name: string;
  category: string;
  summary: string;
  description?: string | null;
  audienceJson?: string | null;
  specsJson?: string | null;
}

export interface ProductSearchProfile {
  normalizedCorpus: string;
  compactSku: string;
  audienceKeys: string[];
  applicationKeys: string[];
}

export function buildProductSearchProfile(p: SearchableProductInput): ProductSearchProfile {
  let audienceParts: string[] = [];
  let appParts: string[] = [];
  let specParts: string[] = [];

  try {
    const a = JSON.parse(p.audienceJson || "{}");
    if (Array.isArray(a.audiences)) audienceParts = a.audiences.map(String);
    if (Array.isArray(a.applications)) appParts = a.applications.map(String);
  } catch {
    // ignore malformed json
  }

  try {
    const s = JSON.parse(p.specsJson || "{}");
    specParts = Object.entries(s).map(([k, v]) => `${k} ${String(v)}`);
  } catch {
    // ignore malformed json
  }

  const catLabel = CATEGORY_LABELS[p.category] || p.category;
  const fullCorpus = normalizeSearch(
    [
      p.sku,
      p.name,
      catLabel,
      p.summary,
      p.description || "",
      ...audienceParts,
      ...appParts,
      ...specParts,
    ].join(" ")
  );

  const audienceCorpus = normalizeSearch(
    [p.name, p.summary, ...audienceParts].join(" ")
  );
  const appCorpus = normalizeSearch(
    [catLabel, p.name, p.summary, ...appParts, ...specParts].join(" ")
  );

  const audienceKeys = AUDIENCE_FILTERS.filter(
    (opt) =>
      opt.key !== "ALL" &&
      opt.keywords.some((kw) => audienceCorpus.includes(normalizeSearch(kw)))
  ).map((opt) => opt.key);

  const applicationKeys = APPLICATION_FILTERS.filter(
    (opt) =>
      opt.key !== "ALL" &&
      opt.keywords.some((kw) => appCorpus.includes(normalizeSearch(kw)))
  ).map((opt) => opt.key);

  return {
    normalizedCorpus: fullCorpus,
    compactSku: p.sku.toLowerCase().replace(/[^a-z0-9]/g, ""),
    audienceKeys,
    applicationKeys,
  };
}

export function matchesProductQuery(
  profile: ProductSearchProfile,
  rawQuery: string
): boolean {
  const tokens = tokenizeSearch(rawQuery);
  if (tokens.length === 0) return true;

  const compactQuery = rawQuery.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (compactQuery.length >= 3 && profile.compactSku.includes(compactQuery)) {
    return true;
  }

  return tokens.every((tok) => profile.normalizedCorpus.includes(tok));
}
