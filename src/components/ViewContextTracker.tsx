"use client";

import { trackEvent } from "@/lib/analytics";
import { useEffect } from "react";

export type InterestTypeKey =
  | "PRODUCT"
  | "SOLUTION"
  | "SERVICE"
  | "CUSTOM_RD"
  | "UNSURE";

export interface ViewedContext {
  interestType: InterestTypeKey;
  label: string;
  sku?: string;
  category?: string;
  updatedAt: number;
}

export const VIEWED_CONTEXT_KEY = "smlab_last_viewed";

export function saveViewedContext(ctx: Omit<ViewedContext, "updatedAt">) {
  try {
    sessionStorage.setItem(
      VIEWED_CONTEXT_KEY,
      JSON.stringify({ ...ctx, updatedAt: Date.now() })
    );
  } catch {
    // ignore storage errors
  }
}

export function readViewedContext(): ViewedContext | null {
  try {
    const raw = sessionStorage.getItem(VIEWED_CONTEXT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      ["PRODUCT", "SOLUTION", "SERVICE", "CUSTOM_RD", "UNSURE"].includes(
        parsed.interestType
      ) &&
      typeof parsed.label === "string"
    ) {
      return parsed as ViewedContext;
    }
    return null;
  } catch {
    return null;
  }
}

export function ViewContextTracker({
  interestType,
  label,
  sku,
  category,
}: {
  interestType: InterestTypeKey;
  label: string;
  sku?: string;
  category?: string;
}) {
  useEffect(() => {
    saveViewedContext({ interestType, label, sku, category });
    if (sku) trackEvent("product_view");
  }, [interestType, label, sku, category]);

  return null;
}
