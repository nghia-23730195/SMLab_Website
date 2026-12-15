import React from "react";
import Link from "next/link";

export default function PublicNotFound() {
  return (
    <div className="max-w-3xl mx-auto px-gutter-md lg:px-gutter-lg py-16">
      <div className="bg-surface border border-outline rounded-lg p-8 flex flex-col gap-4">
        <div className="flex items-center gap-2.5 text-primary">
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            search_off
          </span>
          <span className="font-mono text-mono-sm font-semibold">
            Mã trạng thái 404 · không tìm thấy trang hoặc sản phẩm
          </span>
        </div>

        <h1 className="font-headline text-headline-lg text-on-surface">
          Sản phẩm hoặc nội dung bạn tìm không tồn tại
        </h1>

        <p className="text-body-md text-on-surface-subtle">
          Đường dẫn này có thể đã thay đổi, mã thiết bị đang tạm ngừng công bố để nâng cấp phiên bản phần cứng, hoặc địa chỉ gõ chưa chính xác. Danh sách thiết bị cần báo giá bạn đã chọn trước đó vẫn được lưu an toàn trên trình duyệt.
        </p>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <Link
            href="/san-pham"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-lg font-semibold transition-colors"
          >
            Xem Danh mục Thiết bị đang công bố
          </Link>
          <Link
            href="/lien-he?nhu-cau=PRODUCT&muc=Nhờ%20tư%20vấn%20mã%20thiết%20bị%20thay%20thế"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded border border-outline-strong bg-surface-canvas text-on-surface hover:border-primary hover:text-primary font-label text-label-lg font-medium transition-colors"
          >
            Nhờ kỹ sư tìm thiết bị tương đương
          </Link>
          <Link
            href="/"
            className="text-label-lg text-primary font-medium hover:underline px-2 py-2"
          >
            Về Trang chủ →
          </Link>
        </div>
      </div>
    </div>
  );
}
