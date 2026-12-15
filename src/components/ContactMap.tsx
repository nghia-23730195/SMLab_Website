"use client";
import { useState } from "react";

/** Bỏ phần ghi chú trong ngoặc để Google Maps tìm đúng địa điểm. */
function mapQuery(address: string) {
  return address.replace(/\([^)]*\)/g, "").replace(/^Khu vực\s+/i, "").replace(/\s+/g, " ").trim();
}

/**
 * Bản đồ chỉ tải khi người dùng bấm, để không gửi dữ liệu tới Google và không làm chậm trang.
 * Có thể ghi đè địa điểm tìm kiếm bằng tọa độ hoặc tên chính xác qua prop `query`.
 */
export function ContactMap({ label, address, query }: { label: string; address: string; query?: string }) {
  const [open, setOpen] = useState(false);
  const q = encodeURIComponent(query || mapQuery(address));
  const external = `https://www.google.com/maps/search/?api=1&query=${q}`;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <strong className="text-on-surface">{label}</strong>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="inline-flex min-h-[44px] items-center gap-1 text-primary font-medium hover:underline"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-title-md">map</span>
          {open ? "Ẩn bản đồ" : "Xem bản đồ"}
        </button>
        <a href={external} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-1 text-primary font-medium hover:underline">
          Chỉ đường<span className="sr-only"> tới {label} trên Google Maps (mở tab mới)</span>
          <span aria-hidden="true" className="material-symbols-outlined text-title-sm">open_in_new</span>
        </a>
      </div>
      {open && (
        <iframe
          title={`Bản đồ ${label}`}
          src={`https://www.google.com/maps?q=${q}&output=embed&hl=vi`}
          className="w-full h-64 rounded-md border border-outline"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      )}
    </div>
  );
}
