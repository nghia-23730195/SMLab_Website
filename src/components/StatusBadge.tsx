import React from "react";
import { STATUS_META } from "@/lib/format";

const TONE_CLASSES: Record<string, string> = {
  success: "bg-success-container text-on-success-container",
  warning: "bg-warning-container text-on-warning-container",
  error: "bg-error-container text-on-error-container",
  info: "bg-info-container text-on-info-container",
  neutral: "bg-surface-subtle text-on-surface-subtle",
};

const DOT_CLASSES: Record<string, string> = {
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
  info: "bg-info",
  neutral: "bg-on-surface-muted",
};

export function StatusBadge({ status, customLabel }: { status: string; customLabel?: string }) {
  const meta = STATUS_META[status] || { label: status, tone: "neutral" };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-label-md font-medium whitespace-nowrap ${
        TONE_CLASSES[meta.tone]
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${DOT_CLASSES[meta.tone]}`} />
      {customLabel || meta.label}
    </span>
  );
}
