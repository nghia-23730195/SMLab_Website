import { companyPhoto } from "@/lib/product-thumbnail";
import React from "react";
import Link from "next/link";

export interface CaseStudyItem {
  id: string;
  slug?: string;
  title: string;
  category: string;
  clientSegment?: string | null;
  imageUrl?: string | null;
  summary: string;
  challengeText?: string | null;
  solutionText?: string | null;
  resultText?: string | null;
}

function inferCaseStudyInterest(category: string, slug?: string): string {
  if (category.includes("R&D") || slug?.includes("in-3d")) return "CUSTOM_RD";
  if (category.includes("Đại học") || slug?.includes("robot")) return "PRODUCT";
  return "SOLUTION";
}

export function CaseStudyCard({ item, compactMobile = false }: { item: CaseStudyItem; compactMobile?: boolean }) {
  const interest = inferCaseStudyInterest(item.category, item.slug);

  return (
    <article className="bg-surface border border-outline rounded-lg overflow-hidden flex flex-col justify-between">
      {compactMobile && item.slug && (
        <div className="lg:hidden p-4">
          <h3 className="sr-only">{item.title}</h3>
          <p data-case-summary className="line-clamp-2 text-body-md text-on-surface">{item.summary}</p>
          <Link href={`/bai-viet/${item.slug}`} aria-label={`Xem chi tiết ${item.title}`}
            className="mt-2 inline-flex min-h-11 items-center rounded-lg bg-primary-container px-4 font-semibold text-label-lg text-on-primary-container">
            Xem chi tiết
          </Link>
        </div>
      )}
      <div className={compactMobile && item.slug ? "hidden lg:block" : undefined}>
        {item.imageUrl && (
          <div className="relative aspect-[16/9] w-full bg-surface-subtle border-b border-outline overflow-hidden">
            <img
              src={companyPhoto(item.imageUrl)}
              alt={item.title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
            {item.imageUrl.startsWith("/images/projects/") && <span className="absolute bottom-2 right-2 rounded bg-surface px-2 py-1 text-label-sm">Hồ sơ minh họa</span>}
          </div>
        )}
        <div className="p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container text-label-sm">
              {item.category}
            </span>
            {item.clientSegment && (
              <span className="text-label-md text-on-surface-muted font-medium">
                {item.clientSegment}
              </span>
            )}
          </div>

          <h3 className="font-headline text-headline-sm text-on-surface">
            {item.slug ? (
              <Link href={`/bai-viet/${item.slug}`} className="hover:text-primary hover:underline">
                {item.title}
              </Link>
            ) : (
              item.title
            )}
          </h3>

          <div className="flex flex-col gap-3 pt-1 text-body-sm">
            {item.challengeText && (
              <div className="p-3 rounded bg-surface-canvas border border-outline">
                <span className="font-label text-label-md font-semibold text-on-surface block mb-1">
                  1. Nhu cầu thực tế
                </span>
                <p className="text-on-surface-subtle">{item.challengeText}</p>
              </div>
            )}
            {item.solutionText && (
              <div className="p-3 rounded bg-surface-canvas border border-outline">
                <span className="font-label text-label-md font-semibold text-primary block mb-1">
                  2. Giải pháp triển khai
                </span>
                <p className="text-on-surface-subtle">{item.solutionText}</p>
              </div>
            )}
            {item.resultText && (
              <div className="p-3 rounded bg-primary-container/50 border border-primary/20">
                <span className="font-label text-label-md font-semibold text-on-primary-container block mb-1">
                  3. Kết quả bàn giao &amp; vận hành
                </span>
                <p className="text-on-surface">{item.resultText}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={`px-6 py-3.5 border-t border-outline bg-surface-canvas ${compactMobile && item.slug ? "hidden lg:flex" : "flex"} flex-wrap items-center justify-between gap-2 text-label-md`}>
        {item.slug ? (
          <Link
            href={`/bai-viet/${item.slug}`}
            className="text-on-surface-subtle hover:text-primary underline"
          >
            Xem hồ sơ dự án
          </Link>
        ) : (
          <span />
        )}
        <Link
          href={`/lien-he?interest=${interest}&source=${encodeURIComponent("Tham khảo mô hình: " + item.title)}`}
          className="text-primary font-semibold hover:underline"
        >
          Tư vấn mô hình tương tự →
        </Link>
      </div>
    </article>
  );
}
