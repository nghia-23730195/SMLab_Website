"use client";

import React from "react";
import Link from "next/link";

export default function PublicErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="max-w-3xl mx-auto px-gutter-md lg:px-gutter-lg py-16">
      <div
        role="alert"
        aria-live="assertive"
        className="bg-surface border border-error/40 rounded-lg p-8 flex flex-col gap-4"
      >
        <div className="flex items-center gap-2 text-error">
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            cloud_off
          </span>
          <span className="font-mono text-mono-sm font-semibold">
            Gián đoạn kết nối hoặc tải dữ liệu
          </span>
        </div>

        <h1 className="font-headline text-headline-md text-on-surface">
          Chưa thể tải nội dung trang lúc này
        </h1>

        <p className="text-body-md text-on-surface-subtle">
          Kết nối mạng hoặc máy chủ đang bận tạm thời. Danh sách thiết bị cần báo giá bạn đã chọn trong trình duyệt vẫn được giữ nguyên an toàn.
        </p>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-lg font-semibold"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              refresh
            </span>
            Thử tải lại ngay
          </button>
          <Link
            href="/lien-he"
            className="px-4 py-2.5 rounded border border-outline-strong bg-surface-canvas text-on-surface hover:border-primary font-label text-label-lg font-medium"
          >
            Mở trang Liên hệ &amp; Giỏ báo giá
          </Link>
          <Link href="/" className="text-label-lg text-primary hover:underline px-2">
            Về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
