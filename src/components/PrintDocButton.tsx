"use client";

import React from "react";

export function PrintDocButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-deep text-label-md font-medium print:hidden"
    >
      <span aria-hidden="true" className="material-symbols-outlined text-title-sm">print</span>
      In tài liệu / Lưu PDF
    </button>
  );
}
