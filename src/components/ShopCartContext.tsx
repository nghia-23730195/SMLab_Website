"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { MAX_CART_LINES, MAX_LINE_QTY } from "@/lib/shop";

/** Một dòng trong giỏ hàng. Giá chỉ để hiển thị nhanh; máy chủ luôn tính lại giá khi đặt hàng. */
export interface CartLine {
  sku: string;
  name: string;
  unit: string;
  priceVnd: number;
  imageUrl?: string | null;
  slug?: string;
  qty: number;
}

interface ShopCartValue {
  lines: CartLine[];
  hydrated: boolean;
  count: number;
  subtotal: number;
  add: (line: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (sku: string, qty: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
  refresh: (fresh: CartLine[]) => void;
}

const KEY = "smlab_shop_cart";
const Ctx = createContext<ShopCartValue | null>(null);

const clampQty = (n: number) => Math.max(1, Math.min(MAX_LINE_QTY, Math.floor(Number(n) || 1)));

function parse(raw: string | null): CartLine[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data
      .filter((l): l is CartLine =>
        !!l && typeof l.sku === "string" && typeof l.name === "string" && Number.isInteger(l.qty) && l.qty > 0 && typeof l.priceVnd === "number")
      .slice(0, MAX_CART_LINES)
      .map((l) => ({ ...l, unit: typeof l.unit === "string" ? l.unit : "Cái", qty: clampQty(l.qty) }));
  } catch {
    return [];
  }
}

export function ShopCartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try { setLines(parse(localStorage.getItem(KEY))); } catch { /* bộ nhớ trình duyệt bị chặn */ }
    setHydrated(true);
    const onStorage = (e: StorageEvent) => { if (e.key === KEY) setLines(parse(e.newValue)); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* bỏ qua */ }
  }, [lines, hydrated]);

  const add = useCallback((line: Omit<CartLine, "qty">, qty = 1) => {
    setLines((prev) => {
      const found = prev.find((l) => l.sku === line.sku);
      if (found) return prev.map((l) => (l.sku === line.sku ? { ...l, ...line, qty: clampQty(l.qty + qty) } : l));
      if (prev.length >= MAX_CART_LINES) return prev;
      return [...prev, { ...line, qty: clampQty(qty) }];
    });
    trackEvent("quote_add");
  }, []);

  const setQty = useCallback((sku: string, qty: number) => {
    setLines((prev) => prev.map((l) => (l.sku === sku ? { ...l, qty: clampQty(qty) } : l)));
  }, []);
  const remove = useCallback((sku: string) => setLines((prev) => prev.filter((l) => l.sku !== sku)), []);
  const clear = useCallback(() => setLines([]), []);
  const refresh = useCallback((fresh: CartLine[]) => setLines(fresh), []);

  const value = useMemo<ShopCartValue>(() => ({
    lines, hydrated, add, setQty, remove, clear, refresh,
    count: lines.reduce((s, l) => s + l.qty, 0),
    subtotal: lines.reduce((s, l) => s + l.qty * l.priceVnd, 0),
  }), [lines, hydrated, add, setQty, remove, clear, refresh]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

const EMPTY: ShopCartValue = {
  lines: [], hydrated: false, count: 0, subtotal: 0,
  add: () => {}, setQty: () => {}, remove: () => {}, clear: () => {}, refresh: () => {},
};

/** Ngoài ShopCartProvider (vd. trang xem trước) trả về giỏ rỗng thay vì làm hỏng trang. */
export function useShopCart() {
  return useContext(Ctx) ?? EMPTY;
}
