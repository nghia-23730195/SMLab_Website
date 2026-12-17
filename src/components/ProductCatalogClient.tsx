"use client";

import { productThumbnail } from "@/lib/product-thumbnail";
import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { StemConsultation } from "./StemConsultation";
import {
  APPLICATION_FILTERS,
  AUDIENCE_FILTERS,
  CATALOG_FILTER_STORAGE_KEY,
  buildProductSearchProfile,
  matchesProductQuery,
  tokenizeSearch,
} from "@/lib/search";
import { CATEGORY_LABELS, formatVnd } from "@/lib/format";
import { AddToCartButton } from "./AddToCartButton";
import { isPurchasable, stockState, STOCK_LABELS } from "@/lib/shop";
import { useQuoteCart } from "./QuoteCartContext";

export interface ProductItem {
  id: string;
  sku: string;
  slug: string;
  name: string;
  category: string;
  summary: string;
  description?: string | null;
  unit: string;
  imageUrl?: string | null;
  audienceJson?: string;
  specsJson?: string;
  fulfillmentJson?: string;
  featured: boolean;
  priceVnd?: number;
  stockQty?: number;
  minStockQty?: number;
}

export interface InitialCatalogFilters {
  q?: string;
  category?: string;
  audience?: string;
  app?: string;
  focus?: string;
}

function parseCardMeta(p: ProductItem): { primaryAudience?: string; warrantyMonths?: number } {
  let primaryAudience: string | undefined;
  let warrantyMonths: number | undefined;
  try {
    const a = JSON.parse(p.audienceJson || "{}");
    if (Array.isArray(a.audiences) && a.audiences.length > 0) {
      primaryAudience = a.audiences[0];
    }
  } catch {}
  try {
    const f = JSON.parse(p.fulfillmentJson || "{}");
    if (typeof f.warrantyMonths === "number") {
      warrantyMonths = f.warrantyMonths;
    }
  } catch {}
  return { primaryAudience, warrantyMonths };
}

const CATEGORIES = [
  { key: "ALL", label: "Tất cả sản phẩm" },
  ...Object.entries(CATEGORY_LABELS).map(([key,label])=>({key,label})),
];

function validKey(val: string | undefined | null, options: { key: string }[]): string {
  if (!val) return "ALL";
  return options.some((o) => o.key === val) ? val : "ALL";
}

export function ProductCatalogClient({
  products,
  initialFilters,
}: {
  products: ProductItem[];
  initialFilters?: InitialCatalogFilters;
}) {
  const [selectedCat, setSelectedCat] = useState(() =>
    validKey(initialFilters?.category, CATEGORIES)
  );
  const [selectedAudience, setSelectedAudience] = useState(() =>
    validKey(initialFilters?.audience, AUDIENCE_FILTERS)
  );
  const [selectedApp, setSelectedApp] = useState(() =>
    validKey(initialFilters?.app, APPLICATION_FILTERS)
  );
  const [query, setQuery] = useState(() => initialFilters?.q || "");
  const [addedSku, setAddedSku] = useState<string | null>(null);
  const [lastAddedName, setLastAddedName] = useState<string | null>(null);
  const [cardQtyDrafts, setCardQtyDrafts] = useState<Record<string, string>>({});
  const [copiedLink, setCopiedLink] = useState(false);

  const { items, addItem, totalCount } = useQuoteCart();
  const [ready, setReady] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Precompute normalized Vietnamese search & facet profile once per product
  const productProfiles = useMemo(() => {
    const map = new Map<string, ReturnType<typeof buildProductSearchProfile>>();
    for (const p of products) {
      map.set(p.id, buildProductSearchProfile(p));
    }
    return map;
  }, [products]);

  // Show multi-facet filters (Đối tượng / Cấp học & Ứng dụng) when catalog is sufficiently sized (>= 4 items) or a URL facet is active
  const showAdvancedFacets =
    products.length >= 4 || selectedAudience !== "ALL" || selectedApp !== "ALL";

  const availableAudienceOptions = useMemo(() => {
    return AUDIENCE_FILTERS.filter(
      (opt) =>
        opt.key === "ALL" ||
        opt.key === selectedAudience ||
        products.some((p) => productProfiles.get(p.id)?.audienceKeys.includes(opt.key))
    );
  }, [products, productProfiles, selectedAudience]);

  const availableAppOptions = useMemo(() => {
    return APPLICATION_FILTERS.filter(
      (opt) =>
        opt.key === "ALL" ||
        opt.key === selectedApp ||
        products.some((p) => productProfiles.get(p.id)?.applicationKeys.includes(opt.key))
    );
  }, [products, productProfiles, selectedApp]);

  // Sync from URL on mount & browser Back/Forward (popstate)
  useEffect(() => {
    const restoreFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      setQuery(params.get("q") || "");
      setSelectedCat(validKey(params.get("category"), CATEGORIES));
      setSelectedAudience(validKey(params.get("audience"), AUDIENCE_FILTERS));
      setSelectedApp(validKey(params.get("app"), APPLICATION_FILTERS));

      if (
        params.get("focus") === "search" ||
        window.location.hash === "#tim-kiem-san-pham"
      ) {
        setTimeout(() => {
          searchInputRef.current?.focus();
        }, 50);
      }
      setReady(true);
    };
    restoreFromUrl();
    window.addEventListener("popstate", restoreFromUrl);
    return () => window.removeEventListener("popstate", restoreFromUrl);
  }, []);

  // Push clean shareable query string & persist in sessionStorage so returning from /san-pham/[slug] preserves filters
  useEffect(() => {
    if (!ready) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("focus");

    const trimmedQ = query.trim();
    if (trimmedQ) url.searchParams.set("q", trimmedQ);
    else url.searchParams.delete("q");

    if (selectedCat !== "ALL") url.searchParams.set("category", selectedCat);
    else url.searchParams.delete("category");

    if (selectedAudience !== "ALL") url.searchParams.set("audience", selectedAudience);
    else url.searchParams.delete("audience");

    if (selectedApp !== "ALL") url.searchParams.set("app", selectedApp);
    else url.searchParams.delete("app");

    window.history.replaceState(null, "", url);

    try {
      const filterSearch = url.search;
      if (filterSearch && filterSearch.length > 1) {
        sessionStorage.setItem(CATALOG_FILTER_STORAGE_KEY, filterSearch);
      } else {
        sessionStorage.removeItem(CATALOG_FILTER_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [query, selectedCat, selectedAudience, selectedApp, ready]);

  const matches = useMemo(() => {
    return products.filter((p) => {
      const profile = productProfiles.get(p.id);
      if (!profile) return false;

      const matchAudience =
        selectedAudience === "ALL" || profile.audienceKeys.includes(selectedAudience);
      const matchApp =
        selectedApp === "ALL" || profile.applicationKeys.includes(selectedApp);
      const matchQ = matchesProductQuery(profile, query);

      return matchAudience && matchApp && matchQ;
    });
  }, [products, productProfiles, selectedAudience, selectedApp, query]);

  const groups = useMemo(() => {
    const byCategory = new Map<string, {key:string; label:string; total:number; items:ProductItem[]}>();
    for (const {category:key} of products) {
      const group = byCategory.get(key) ?? {key, label: CATEGORY_LABELS[key] || key, total:0, items:[]};
      group.total++;
      byCategory.set(key, group);
    }
    for (const product of matches) byCategory.get(product.category)!.items.push(product);
    // Nhóm trọng tâm (mô hình STEM, bộ KIT, in 3D) luôn đứng trước, sau đó theo số lượng.
    const focus = ["STEM_MODEL", "STEM_KIT", "3D_SERVICE"];
    const rank = (k: string) => (focus.includes(k) ? focus.indexOf(k) : focus.length);
    return [...byCategory.values()].sort((a,b) => rank(a.key) - rank(b.key) || b.total - a.total);
  }, [products, matches]);
  const visibleGroups = groups.filter(group =>
    group.items.length && (selectedCat === "ALL" || selectedCat === group.key)
  );
  const filtered = selectedCat === "ALL" ? matches : visibleGroups[0]?.items ?? [];


  // Smart related product recommendations when filtered.length === 0
  const suggestedProducts = useMemo(() => {
    if (filtered.length > 0) return [];
    const tokens = tokenizeSearch(query);

    const scored = products.map((p) => {
      const profile = productProfiles.get(p.id);
      let score = p.featured ? 1 : 0;
      if (selectedCat !== "ALL" && p.category === selectedCat) score += 5;
      if (selectedAudience !== "ALL" && profile?.audienceKeys.includes(selectedAudience)) {
        score += 4;
      }
      if (selectedApp !== "ALL" && profile?.applicationKeys.includes(selectedApp)) {
        score += 4;
      }
      if (profile && tokens.length > 0) {
        for (const t of tokens) {
          if (t.length >= 2 && profile.normalizedCorpus.includes(t)) {
            score += 3;
          }
        }
      }
      return { product: p, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 3).map((s) => s.product);
  }, [filtered.length, products, productProfiles, selectedCat, selectedAudience, selectedApp, query]);

  const hasActiveFilters =
    Boolean(query.trim()) ||
    selectedCat !== "ALL" ||
    selectedAudience !== "ALL" ||
    selectedApp !== "ALL";

  const resetAllFilters = () => {
    setQuery("");
    setSelectedCat("ALL");
    setSelectedAudience("ALL");
    setSelectedApp("ALL");
  };

  const handleCopyShareLink = async () => {
    if (typeof window === "undefined") return;
    const shareUrl = window.location.href;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      const temp = document.createElement("input");
      temp.value = shareUrl;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      document.body.removeChild(temp);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  const getCardQty = (sku: string): number => {
    const raw = cardQtyDrafts[sku];
    if (raw === undefined) return 1;
    const parsed = parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed >= 1 ? Math.min(10000, parsed) : 1;
  };

  const handleAdd = (p: ProductItem) => {
    const qtyToAdd = getCardQty(p.sku);
    addItem({ sku: p.sku, name: p.name, category: p.category }, qtyToAdd);
    setCardQtyDrafts((prev) => ({ ...prev, [p.sku]: String(qtyToAdd) }));
    setAddedSku(p.sku);
    setLastAddedName(`${qtyToAdd} ${p.unit.toLowerCase()} ${p.name}`);
    setTimeout(() => setAddedSku(null), 1800);
  };

  const activeContextText = useMemo(() => {
    const bits: string[] = [];
    if (query.trim()) bits.push(`từ khóa "${query.trim()}"`);
    if (selectedCat !== "ALL") {
      bits.push(CATEGORIES.find((c) => c.key === selectedCat)?.label || selectedCat);
    }
    if (selectedAudience !== "ALL") {
      bits.push(
        AUDIENCE_FILTERS.find((a) => a.key === selectedAudience)?.label || selectedAudience
      );
    }
    if (selectedApp !== "ALL") {
      bits.push(
        APPLICATION_FILTERS.find((a) => a.key === selectedApp)?.label || selectedApp
      );
    }
    return bits.join(", ");
  }, [query, selectedCat, selectedAudience, selectedApp]);

  const renderProductCard = (p: ProductItem) => {
    const meta = parseCardMeta(p);
    return (
      <div
        key={p.id}
        className="min-w-0 bg-surface border border-outline rounded-md p-gutter-md flex flex-col justify-between gap-4 hover:border-primary transition-colors"
      >
        <div className="flex flex-col gap-3">
          <Link
            href={`/san-pham/${p.slug}`}
            className="aspect-[4/3] rounded bg-surface-subtle border border-outline overflow-hidden flex items-center justify-center relative"
          >
            {p.imageUrl ? (
              <img
                src={productThumbnail(p.imageUrl)}
                alt={p.name}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            ) : (
              <span className="font-mono text-mono-sm text-on-surface-muted">{p.sku}</span>
            )}
            <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-surface/95 border border-outline font-mono text-mono-sm text-on-surface">
              {p.sku}
            </span>
          </Link>
          <div className="flex items-center justify-between gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container text-label-sm">
              {CATEGORY_LABELS[p.category] || p.category}
            </span>
            <span className="text-label-md text-on-surface-muted">ĐVT: {p.unit}</span>
          </div>
          <Link
            href={`/san-pham/${p.slug}`}
            className="font-title text-title-md text-on-surface hover:text-primary transition-colors"
          >
            {p.name}
          </Link>
          <p className="text-body-sm text-on-surface-subtle">{p.summary}</p>
          <div className="flex flex-col gap-1 pt-1 text-label-md text-on-surface-muted">
            {meta.primaryAudience && (
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-primary text-title-sm shrink-0"
                >
                  groups
                </span>
                <span className="truncate">{meta.primaryAudience}</span>
              </span>
            )}
            {meta.warrantyMonths && (
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-success text-title-sm shrink-0"
                >
                  verified_user
                </span>
                <span>Bảo hành theo báo giá</span>
              </span>
            )}
          </div>
        </div>

        {isPurchasable({ category: p.category, priceVnd: p.priceVnd ?? 0 }) ? (
        <div className="pt-3 border-t border-outline flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <strong className="font-headline text-title-md text-primary tabular-nums">{formatVnd(p.priceVnd ?? 0)}</strong>
            <span className="text-label-sm text-on-surface-subtle">{STOCK_LABELS[stockState(p.stockQty ?? 0, p.minStockQty)]}</span>
          </div>
          <AddToCartButton compact outOfStock={(p.stockQty ?? 0) <= 0} product={{ sku: p.sku, name: p.name, unit: p.unit, priceVnd: p.priceVnd ?? 0, imageUrl: p.imageUrl, slug: p.slug }} />
          <Link href={`/san-pham/${p.slug}`} className="text-label-md text-primary font-medium hover:underline">Chi tiết kỹ thuật</Link>
        </div>
        ) : (
        <div className="pt-3 border-t border-outline flex flex-wrap items-center justify-between gap-2">
          <Link
            href={`/san-pham/${p.slug}`}
            className="text-label-md text-primary font-medium hover:underline"
          >
            Chi tiết kỹ thuật
          </Link>
          <div className="flex flex-wrap items-center gap-2 max-md:[&>*]:min-h-11">
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              aria-label={`Số lượng cần báo giá cho ${p.name}`}
              value={cardQtyDrafts[p.sku] ?? "1"}
              onChange={(e) => {
                const digits = e.target.value.replace(/[^0-9]/g, "");
                setCardQtyDrafts((prev) => ({ ...prev, [p.sku]: digits }));
              }}
              onBlur={() => {
                const valid = getCardQty(p.sku);
                setCardQtyDrafts((prev) => ({ ...prev, [p.sku]: String(valid) }));
              }}
              className="w-12 h-8 rounded border border-outline-strong bg-surface-canvas text-center font-mono text-mono-sm tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
            />
            <button
              type="button"
              onClick={() => handleAdd(p)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-label-md font-medium transition-colors ${
                addedSku === p.sku
                  ? "bg-success text-on-success"
                  : "bg-primary text-on-primary hover:bg-primary-deep"
              }`}
            >
              <span aria-hidden="true" className="material-symbols-outlined text-title-sm">
                {addedSku === p.sku ? "check" : "add_task"}
              </span>
              {addedSku === p.sku ? "Đã thêm vào báo giá" : "Thêm báo giá"}
            </button>
          </div>
        </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {totalCount > 0 && (
        <div
          role="status"
          aria-live="polite"
          className="bg-primary-container border border-primary/30 rounded-md p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-on-primary-container text-body-sm">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-primary text-title-lg shrink-0 mt-0.5"
            >
              assignment_turned_in
            </span>
            <div className="flex flex-col gap-0.5">
              <span>
                {lastAddedName ? (
                  <>
                    Vừa thêm <strong>{lastAddedName}</strong> ·{" "}
                  </>
                ) : null}
                Danh sách hiện có <strong className="font-mono">{totalCount}</strong> thiết bị (
                <strong>{items.length}</strong> mã sản phẩm) — tự động lưu giữ khi chuyển trang hoặc tải lại.
              </span>
              <span className="text-label-md text-on-surface-subtle">
                <strong>Bước tiếp theo:</strong> Bạn có thể chọn thêm thiết bị khác bên dưới, hoặc mở danh sách để thêm ghi chú riêng từng mã, xem lại toàn bộ yêu cầu và bấm gửi.
              </span>
            </div>
          </div>
          <Link
            href="/lien-he#danh-sach-bao-gia"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-deep text-label-md font-semibold whitespace-nowrap shrink-0"
          >
            Xem lại danh sách &amp; Gửi báo giá
            <span aria-hidden="true" className="material-symbols-outlined text-title-sm">
              arrow_forward
            </span>
          </Link>
        </div>
      )}

      {/* SEARCH & MULTI-FACET FILTER PANEL */}
      <div className="bg-surface border border-outline rounded-md p-4 flex flex-col gap-4">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2" role="group" aria-label="Danh mục sản phẩm">
            {[{key:"ALL",label:"Tất cả sản phẩm",items:matches}, ...groups].map(c => (
              <button
                key={c.key}
                type="button"
                aria-pressed={selectedCat === c.key}
                onClick={() => setSelectedCat(c.key)}
                className={`flex items-center justify-between gap-2 text-left rounded-lg border px-3 py-3 text-body-sm font-semibold transition-colors ${
                  selectedCat === c.key
                    ? "bg-primary border-primary text-on-primary"
                    : "bg-surface border-outline text-on-surface hover:border-primary hover:text-primary"
                }`}
              >
                {c.label}
                <span className="rounded-full bg-surface-canvas text-primary min-w-6 text-center text-label-md py-0.5">{c.items.length}</span>
              </button>
            ))}
          </div>

          <div id="tim-kiem-san-pham" className="scroll-mt-28 relative w-full">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-title-md text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2"
            >
              search
            </span>
            <input
              ref={searchInputRef}
              type="search"
              aria-label="Tìm sản phẩm theo tên, mã SKU hoặc tiếng Việt không dấu"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm có dấu / không dấu (vd: vat ly, robot 6 bac)..."
              className="w-full pl-9 pr-9 py-2 rounded border border-outline-strong text-body-sm focus:border-primary focus:ring-1 focus:ring-primary"
            />
            {query && (
              <button
                type="button"
                aria-label="Xóa từ khóa tìm kiếm"
                onClick={() => {
                  setQuery("");
                  searchInputRef.current?.focus();
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-muted hover:text-on-surface text-label-md px-1"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Row 2: Audience / Grade Level & Application Filters (Enabled when catalog >= 4 items) */}
        {showAdvancedFacets && (
          <div className="pt-3 border-t border-outline grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <label htmlFor="filter-audience" className="md:col-span-4 flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface-muted">
                Đối tượng &amp; Cấp học
              </span>
              <select
                id="filter-audience"
                value={selectedAudience}
                onChange={(e) => setSelectedAudience(e.target.value)}
                className="rounded border border-outline bg-surface-canvas px-3 py-1.5 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              >
                {availableAudienceOptions.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label htmlFor="filter-application" className="md:col-span-4 flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface-muted">
                Ứng dụng thực tế
              </span>
              <select
                id="filter-application"
                value={selectedApp}
                onChange={(e) => setSelectedApp(e.target.value)}
                className="rounded border border-outline bg-surface-canvas px-3 py-1.5 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              >
                {availableAppOptions.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            {/* Result Counter + Shareable Filter URL Button */}
            <div className="md:col-span-4 flex flex-wrap items-center md:justify-end gap-2 pt-1">
              <span aria-live="polite" className="text-label-md text-on-surface-muted mr-auto md:mr-1">
                Hiển thị <strong className="text-on-surface font-mono">{filtered.length}</strong> /{" "}
                {products.length} sản phẩm
              </span>

              {hasActiveFilters && (
                <>
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded border text-label-sm font-medium transition-colors ${
                      copiedLink
                        ? "border-success bg-success/15 text-success"
                        : "border-outline-strong bg-surface-canvas text-primary hover:border-primary"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="material-symbols-outlined text-title-sm"
                    >
                      {copiedLink ? "check" : "share"}
                    </span>
                    {copiedLink ? "Đã chép link lọc" : "Sao chép link lọc"}
                  </button>

                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="px-2.5 py-1.5 rounded text-label-sm font-medium text-on-surface-subtle hover:text-error hover:underline"
                  >
                    Đặt lại
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* PRODUCT RESULTS OR ZERO-RESULT STATE WITH RELATED SUGGESTIONS */}
      {filtered.length === 0 ? (
        <div className="flex flex-col gap-6">
          <div className="bg-surface border border-outline rounded-md p-8 lg:p-10 text-center flex flex-col items-center gap-3">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[40px] text-on-surface-muted"
            >
              manage_search
            </span>
            <h2 className="font-title text-title-lg text-on-surface">
              Không tìm thấy thiết bị khớp chính xác với điều kiện đang chọn
            </h2>
            <p className="text-body-sm text-on-surface-subtle max-w-xl">
              {activeContextText ? (
                <>
                  Chưa có sản phẩm công bố khớp đồng thời với <strong>{activeContextText}</strong>. Bạn có thể đặt lại bộ lọc, tham khảo các thiết bị gần nhất bên dưới hoặc gửi yêu cầu để kỹ sư SM-LAB cấu hình/chế tạo theo thông số riêng.
                </>
              ) : (
                "Thử đổi từ khóa tìm kiếm hoặc chọn nhóm ứng dụng khác."
              )}
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded border border-outline-strong bg-surface-canvas text-on-surface hover:border-primary hover:text-primary font-label text-label-md font-semibold transition-colors"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-title-sm">
                  filter_alt_off
                </span>
                Xóa bộ lọc &amp; xem tất cả ({products.length})
              </button>

              <Link
                href={`/lien-he?nhu-cau=PRODUCT&muc=${encodeURIComponent(
                  `Nhờ tư vấn tìm thiết bị (${activeContextText || "theo yêu cầu riêng"})`
                )}`}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-md font-semibold transition-colors"
              >
                Nhờ kỹ sư tư vấn lựa chọn / đặt chế tạo
                <span aria-hidden="true" className="material-symbols-outlined text-title-sm">
                  arrow_forward
                </span>
              </Link>
            </div>
          </div>

          {suggestedProducts.length > 0 && (
            <section className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="font-label text-label-sm text-primary-tech">
                    Gợi ý tham khảo
                  </span>
                  <h3 className="font-headline text-headline-sm text-on-surface">
                    Sản phẩm và gói kỹ thuật liên quan gần nhất
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-label-md text-primary font-semibold hover:underline"
                >
                  Xem toàn bộ danh mục →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
                {suggestedProducts.map((sp) => renderProductCard(sp))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-gutter-lg gap-y-9">
          {visibleGroups.map(({key,label,items}) => (
            <section key={key} aria-labelledby={"group-"+key}
              className={`min-w-0 flex flex-col gap-4 ${items.length >= 3 ? "md:col-span-2 lg:col-span-3" : items.length === 2 ? "md:col-span-2" : ""}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline pb-3">
                <h2 id={"group-"+key} className="font-title text-title-lg font-semibold text-on-surface">
                  {label} <span className="text-label-md text-on-surface-muted">({items.length})</span>
                </h2>
                {key === "STEM_MODEL" && <Link href="/showroom" className="text-primary font-semibold text-body-sm hover:underline">Xem showroom 3D →</Link>}
              </div>
              <div className={`grid grid-cols-1 flex-1 gap-gutter-lg ${items.length >= 3 ? "md:grid-cols-2 lg:grid-cols-3" : items.length === 2 ? "md:grid-cols-2" : "grid-cols-1"}`}>
                {items.map(p => renderProductCard(p))}
              </div>
              {key === "STEM_MODEL" && <StemConsultation />}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

