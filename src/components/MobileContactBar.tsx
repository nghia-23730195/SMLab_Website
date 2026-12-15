"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics";

/** Thanh liên hệ nhanh cố định ở cuối màn hình điện thoại: Gọi · Zalo · Báo giá. */
export function MobileContactBar({ hotline, zalo }: { hotline: string; zalo: string }) {
  const pathname = usePathname() || "";
  const tel = hotline.replace(/[^\d+]/g, "");
  if (pathname.startsWith("/xac-nhan-yeu-cau")) return null;
  const item = "flex flex-1 min-h-[56px] flex-col items-center justify-center gap-0.5 text-label-md font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary";
  return (
    <nav
      aria-label="Liên hệ nhanh"
      className="md:hidden print:hidden fixed inset-x-0 bottom-0 z-40 flex border-t border-outline bg-surface/95 backdrop-blur pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_12px_rgba(0,0,0,0.06)]"
    >
      {tel && (
        <a href={`tel:${tel}`} className={item + " text-primary"} onClick={() => trackEvent("contact_call_click")}>
          <span aria-hidden="true" className="material-symbols-outlined text-title-lg">call</span>
          Gọi ngay
        </a>
      )}
      {zalo && (
        <a
          href={`https://zalo.me/${zalo.replace(/\D/g, "")}`}
          target="_blank"
          rel="noopener noreferrer"
          className={item + " text-primary border-l border-outline"}
          onClick={() => trackEvent("contact_zalo_click")}
        >
          <span aria-hidden="true" className="material-symbols-outlined text-title-lg">chat</span>
          Chat Zalo
        </a>
      )}
      <Link
        href="/lien-he"
        className={item + " bg-primary text-on-primary"}
        aria-current={pathname === "/lien-he" ? "page" : undefined}
        onClick={() => trackEvent("contact_quote_click")}
      >
        <span aria-hidden="true" className="material-symbols-outlined text-title-lg">request_quote</span>
        Báo giá
      </Link>
    </nav>
  );
}
