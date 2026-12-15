"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CATALOG_FILTER_STORAGE_KEY } from "@/lib/search";

export function CatalogReturnLink({
  label,
  className,
  showFilterRestoreChip = false,
}: {
  label: string;
  className?: string;
  showFilterRestoreChip?: boolean;
}) {
  const [savedSearch, setSavedSearch] = useState<string>("");

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(CATALOG_FILTER_STORAGE_KEY) || "";
      if (stored && stored.startsWith("?") && stored.length > 1) {
        setSavedSearch(stored);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const targetHref = savedSearch ? `/san-pham${savedSearch}` : "/san-pham";

  if (showFilterRestoreChip) {
    if (!savedSearch) return null;
    return (
      <Link
        href={targetHref}
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary-container text-primary hover:bg-primary hover:text-on-primary text-label-sm font-semibold transition-colors"
      >
        <span aria-hidden="true" className="material-symbols-outlined text-title-sm">
          arrow_back
        </span>
        Quay lại danh sách đang lọc
      </Link>
    );
  }

  return (
    <Link href={targetHref} className={className}>
      {label}
    </Link>
  );
}
