import {liveContent} from "@/lib/site-store"
import Link from "next/link"
import {zaloNumber} from "@/lib/marketing"
import React, { Suspense } from "react";
import { QuoteCartProvider } from "@/components/QuoteCartContext";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { AttributionTracker } from "@/components/AttributionTracker";
import { getSiteSettings } from "@/lib/site-settings";
import { MobileContactBar } from "@/components/MobileContactBar";
import { SiteAnalytics } from "@/components/SiteAnalytics";

export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings,content,zalo] = await Promise.all([getSiteSettings(),liveContent(),zaloNumber()]);

  return (
    <QuoteCartProvider>
      <Suspense fallback={null}>
        <AttributionTracker />
      </Suspense>
      <div className="min-h-screen flex flex-col bg-surface-canvas pb-[calc(56px+env(safe-area-inset-bottom))] md:pb-0 print:pb-0">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded focus:bg-surface focus:text-primary focus:font-semibold focus:border-2 focus:border-primary focus:shadow-lg"
        >
          Chuyển đến nội dung chính
        </a>
        <PublicHeader links={content.menu} />
        <main id="main-content" className="flex-1">{children}</main>
        <nav aria-label="Tư vấn kỹ thuật" className="print:hidden flex flex-wrap items-center justify-center gap-6 p-6 bg-surface font-semibold text-primary">
          <Link className="rounded-lg bg-primary px-5 py-3 text-on-primary" href="/dat-lich">Đặt lịch tư vấn kỹ thuật</Link>
          {zalo&&<a className="inline-flex min-h-[44px] items-center" href={"https://zalo.me/"+zalo.replace(/\D/g,"")} target="_blank" rel="noopener noreferrer">Chat Zalo</a>}
          <Link className="inline-flex min-h-[44px] items-center" href="/du-an-ban-giao">Dự án đã bàn giao</Link>
          <Link className="inline-flex min-h-[44px] items-center" href="/lien-he">Liên hệ</Link>
        </nav>
        <PublicFooter contact={settings} content={content} />
        <MobileContactBar hotline={settings.hotline} zalo={zalo} />
        <SiteAnalytics />
      </div>
    </QuoteCartProvider>
  );
}
