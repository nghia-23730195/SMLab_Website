"use client";

import { trackEvent } from "@/lib/analytics";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export interface QuoteItem {
  sku: string;
  name: string;
  category: string;
  qty: number;
  note?: string;
}

interface QuoteCartContextValue {
  items: QuoteItem[];
  hydrated: boolean;
  addItem: (item: Omit<QuoteItem, "qty">, qty?: number) => void;
  updateQty: (sku: string, qty: number) => void;
  updateNote: (sku: string, note: string) => void;
  removeItem: (sku: string) => void;
  clearCart: () => void;
  totalCount: number;
}

const STORAGE_KEY = "smlab_rfq_cart";

function parseStoredQuoteItems(raw: string | null): QuoteItem[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (i): i is QuoteItem =>
        Boolean(i) &&
        typeof i.sku === "string" &&
        typeof i.name === "string" &&
        typeof i.category === "string" &&
        Number.isInteger(i.qty) &&
        i.qty > 0 &&
        i.qty <= 10000 &&
        (i.note === undefined || typeof i.note === "string")
    );
  } catch {
    return [];
  }
}

const QuoteCartContext = createContext<QuoteCartContextValue | null>(null);

export function QuoteCartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const loadFromStorage = useCallback(() => {
    try {
      const valid = parseStoredQuoteItems(localStorage.getItem(STORAGE_KEY));
      setItems(valid);
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    loadFromStorage();
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setItems(parseStoredQuoteItems(e.newValue));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [loadFromStorage]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, hydrated]);

  const addItem = (item: Omit<QuoteItem, "qty">, qty = 1) => {
    trackEvent("quote_add");
    const safeQty = Number.isFinite(qty)
      ? Math.min(10000, Math.max(1, Math.floor(qty)))
      : 1;
    const cleanNote = item.note?.trim() ? item.note.trim().slice(0, 500) : undefined;

    setItems((prev) => {
      const existing = prev.find((i) => i.sku === item.sku);
      if (existing) {
        return prev.map((i) =>
          i.sku === item.sku
            ? {
                ...i,
                qty: Math.min(10000, i.qty + safeQty),
                note: cleanNote !== undefined ? cleanNote : i.note,
              }
            : i
        );
      }
      return [...prev, { ...item, qty: safeQty, ...(cleanNote ? { note: cleanNote } : {}) }];
    });
  };

  const updateQty = (sku: string, qty: number) => {
    if (!Number.isFinite(qty)) return;
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => i.sku !== sku));
    } else {
      setItems((prev) =>
        prev.map((i) =>
          i.sku === sku
            ? { ...i, qty: Math.min(10000, Math.max(1, Math.floor(qty))) }
            : i
        )
      );
    }
  };

  const removeItem = (sku: string) => {
    setItems((prev) => prev.filter((i) => i.sku !== sku));
  };

  const clearCart = () => setItems([]);

  const updateNote = (sku: string, note: string) =>
    setItems((prev) =>
      prev.map((i) => (i.sku === sku ? { ...i, note: note.slice(0, 500) } : i))
    );

  const totalCount = items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <QuoteCartContext.Provider
      value={{
        items,
        hydrated,
        addItem,
        updateQty,
        updateNote,
        removeItem,
        clearCart,
        totalCount,
      }}
    >
      {children}
    </QuoteCartContext.Provider>
  );
}

export function useQuoteCart() {
  const ctx = useContext(QuoteCartContext);
  if (!ctx) throw new Error("useQuoteCart must be used within QuoteCartProvider");
  return ctx;
}
