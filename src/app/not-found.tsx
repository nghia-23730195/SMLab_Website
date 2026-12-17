import React from "react";
import Link from "next/link";
import { QuoteCartProvider } from "@/components/QuoteCartContext";
import { ShopCartProvider } from "@/components/ShopCartContext";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { getSiteSettings } from "@/lib/site-settings";
import { liveContent } from "@/lib/site-store";

export default async function GlobalNotFound() {
  const [settings,content] = await Promise.all([getSiteSettings(),liveContent()]);

  return (
    <QuoteCartProvider><ShopCartProvider>
      <div className="min-h-screen flex flex-col bg-surface-canvas">
        <PublicHeader links={content.menu} />
        <main id="main-content" className="flex-1 flex items-center justify-center px-gutter-md py-16">
          <div className="max-w-2xl w-full bg-surface border border-outline rounded-lg p-8 flex flex-col gap-4">
            <div className="flex items-center gap-2.5 text-primary">
              <span aria-hidden="true" className="material-symbols-outlined text-headline-md">
                search_off
              </span>
              <span className="font-mono text-mono-sm font-semibold uppercase">
                MÃ TRẠNG THÁI 404 · KHÔNG TÌM THẤY ĐƯỜNG DẪN
              </span>
            </div>
            <h1 className="font-headline text-headline-md text-on-surface">
              Không tìm thấy trang hoặc sản phẩm bạn yêu cầu
            </h1>
            <p className="text-body-md text-on-surface-subtle">
              Đường dẫn có thể đã thay đổi hoặc nội dung hiện chưa được công bố trên hệ thống SM-LAB. Danh sách thiết bị cần báo giá đã chọn trên trình duyệt của bạn vẫn được giữ nguyên.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/san-pham"
                className="px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-lg font-semibold transition-colors"
              >
                Xem Danh mục Thiết bị
              </Link>
              <Link
                href="/lien-he"
                className="px-4 py-2.5 rounded border border-outline-strong bg-surface-canvas text-on-surface hover:border-primary font-label text-label-lg font-medium transition-colors"
              >
                Nhận Tư vấn &amp; Báo giá
              </Link>
              <Link href="/" className="text-label-lg text-primary font-medium hover:underline px-2">
                Về Trang chủ →
              </Link>
            </div>
          </div>
        </main>
        <PublicFooter contact={settings} content={content} />
      </div>
    </ShopCartProvider></QuoteCartProvider>
  );
}
