"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AddToCartButton } from "./AddToCartButton";
import { COMPONENT_GROUPS, COMPONENT_GROUP_LABELS, STOCK_LABELS, foldVietnamese, type StockState } from "@/lib/shop";
import { formatVnd } from "@/lib/format";

export type ComponentItem = {
  id: string; sku: string; slug: string; name: string; group: string; summary: string; unit: string;
  priceVnd: number; imageUrl: string | null; stockQty: number; stock: StockState; specs: string;
};

const SORTS = { popular: "Nổi bật", "price-asc": "Giá thấp → cao", "price-desc": "Giá cao → thấp", name: "Tên A → Z" } as const;
type SortKey = keyof typeof SORTS;

const stockTone: Record<StockState, string> = {
  IN_STOCK: "bg-success/15 text-on-success-container",
  LOW: "bg-warning/15 text-on-surface",
  OUT: "bg-surface-subtle text-on-surface-subtle",
};

export function ComponentCatalog({ products, initialQuery, initialGroup }: { products: ComponentItem[]; initialQuery: string; initialGroup: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [group, setGroup] = useState(COMPONENT_GROUP_LABELS[initialGroup] ? initialGroup : "");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("popular");

  // Giữ bộ lọc trên đường dẫn để chia sẻ được.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (query.trim()) url.searchParams.set("q", query.trim()); else url.searchParams.delete("q");
    if (group) url.searchParams.set("nhom", group); else url.searchParams.delete("nhom");
    window.history.replaceState(null, "", url);
  }, [query, group]);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of products) m.set(p.group, (m.get(p.group) || 0) + 1);
    return m;
  }, [products]);

  const visible = useMemo(() => {
    const terms = foldVietnamese(query).split(/\s+/).filter(Boolean);
    const list = products.filter((p) => {
      if (group && p.group !== group) return false;
      if (inStockOnly && p.stock === "OUT") return false;
      if (!terms.length) return true;
      const hay = foldVietnamese([p.sku, p.name, p.summary, p.specs, COMPONENT_GROUP_LABELS[p.group] || ""].join(" "));
      return terms.every((t) => hay.includes(t));
    });
    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => a.priceVnd - b.priceVnd);
    if (sort === "price-desc") sorted.sort((a, b) => b.priceVnd - a.priceVnd);
    if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name, "vi"));
    return sorted;
  }, [products, query, group, inStockOnly, sort]);

  const groups = COMPONENT_GROUPS.filter((g) => counts.get(g.key));

  return (
    <div className="flex flex-col gap-6">
      {products.length > 0 && <div className="flex flex-col gap-4 rounded-lg border border-outline bg-surface p-4">
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface-subtle">Tìm theo tên, mã hoặc thông số</span>
          <span className="relative">
            <span aria-hidden="true" className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-muted">search</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="vd: esp32, cam bien sieu am, servo sg90, 5V…"
              className="w-full min-h-11 rounded border border-outline-strong bg-surface-canvas pl-10 pr-3"
            />
          </span>
        </label>

        {groups.length > 0 && (
          <div role="group" aria-label="Nhóm linh kiện" className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={!group} onClick={() => setGroup("")}
              className="min-h-10 rounded-full border border-outline px-3 text-label-md aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-on-primary">
              Tất cả <span className="tabular-nums">({products.length})</span>
            </button>
            {groups.map((g) => (
              <button key={g.key} type="button" aria-pressed={group === g.key} onClick={() => setGroup(group === g.key ? "" : g.key)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-outline px-3 text-label-md aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-on-primary">
                <span aria-hidden="true" className="material-symbols-outlined text-title-sm">{g.icon}</span>
                {g.label} <span className="tabular-nums">({counts.get(g.key)})</span>
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 text-body-sm">
          <label className="inline-flex min-h-11 items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} className="h-4 w-4" />
            Chỉ hiện hàng có sẵn
          </label>
          <div className="flex items-center gap-3">
            <span aria-live="polite" className="text-on-surface-subtle">Hiển thị <strong className="tabular-nums">{visible.length}</strong> / {products.length} linh kiện</span>
            <label className="inline-flex items-center gap-2">
              <span className="sr-only sm:not-sr-only">Sắp xếp</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="min-h-11 rounded border border-outline-strong bg-surface px-2">
                {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
          </div>
        </div>
      </div>}

      {products.length === 0 ? (
        <div className="rounded-lg border border-dashed border-outline-strong bg-surface p-8 text-center">
          <h2 className="font-title text-title-md text-on-surface">Danh mục linh kiện đang được cập nhật</h2>
          <p className="mt-2 text-body-md text-on-surface-subtle">Bạn cần linh kiện nào? Gửi danh sách để SM-LAB báo giá và thời gian có hàng.</p>
          <label className="block max-w-lg mx-auto mt-4 text-left text-body-sm">
            Tên linh kiện, mã và số lượng
            <input type="search" className="mt-2 w-full rounded border border-outline-strong px-3 min-h-11" maxLength={120}
              value={query} onChange={event => setQuery(event.target.value)} placeholder="Ví dụ ESP32 × 2, BME280 × 3" />
          </label>
          <Link href={"/lien-he?nhu-cau=PRODUCT&muc="+encodeURIComponent("Linh kiện điện tử "+query.trim().slice(0,120))} className="mt-4 inline-flex min-h-11 items-center rounded bg-primary px-5 font-semibold text-on-primary">Gửi danh sách cần mua</Link>
        </div>
      ) : visible.length === 0 ? (
        <p className="rounded-lg border border-outline bg-surface p-6 text-center text-body-md">
          Không tìm thấy linh kiện phù hợp. <button type="button" onClick={() => { setQuery(""); setGroup(""); setInStockOnly(false); }} className="min-h-11 font-semibold text-primary underline">Xóa bộ lọc</button>
          {" "}hoặc <Link href="/lien-he?nhu-cau=PRODUCT" className="font-semibold text-primary underline">hỏi SM-LAB</Link>.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((p) => (
            <li key={p.id} className="flex flex-col overflow-hidden rounded-lg border border-outline bg-surface">
              <Link href={`/san-pham/${p.slug}`} className="block aspect-[4/3] bg-surface-subtle">
                {p.imageUrl
                  ? <img src={p.imageUrl} alt="" loading="lazy" className="h-full w-full object-contain p-3" />
                  : <span aria-hidden="true" className="material-symbols-outlined flex h-full items-center justify-center text-display-lg text-on-surface-muted">memory</span>}
              </Link>
              <div className="flex flex-1 flex-col gap-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-on-surface-muted">{p.sku}</span>
                  <span className={`rounded-full px-2 py-0.5 text-label-sm font-semibold ${stockTone[p.stock]}`}>{STOCK_LABELS[p.stock]}</span>
                </div>
                <h2 className="font-title text-title-sm text-on-surface">
                  <Link href={`/san-pham/${p.slug}`} className="hover:text-primary hover:underline">{p.name}</Link>
                </h2>
                <p className="line-clamp-2 text-body-sm text-on-surface-subtle">{p.summary}</p>
                <p className="mt-auto pt-1 font-headline text-title-lg text-primary tabular-nums">
                  {formatVnd(p.priceVnd)} <span className="text-label-md font-normal text-on-surface-muted">/ {p.unit.toLowerCase()}</span>
                </p>
                <AddToCartButton compact outOfStock={p.stock === "OUT"} product={{ sku: p.sku, name: p.name, unit: p.unit, priceVnd: p.priceVnd, imageUrl: p.imageUrl, slug: p.slug }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
