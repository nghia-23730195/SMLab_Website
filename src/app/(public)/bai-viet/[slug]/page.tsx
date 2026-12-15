import { JsonLd } from "@/components/JsonLd";
import { articleNode, breadcrumbs } from "@/lib/structured-data";
import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { PrintDocButton } from "@/components/PrintDocButton";
import { ViewContextTracker, type InterestTypeKey } from "@/components/ViewContextTracker";
import { SolutionStandardSections } from "@/components/SolutionStandardSections";
import { getSolutionDetailBlueprint } from "@/lib/solution-details";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

function resolveArticleContext(article: {
  type: string;
  category: string;
  slug: string;
}): {
  interest: InterestTypeKey;
  backHref: string;
  backLabel: string;
  typeBadge: string;
} {
  if (article.type === "RESOURCE" || article.type === "NEWS") {
    const interest: InterestTypeKey =
      article.category.includes("In 3D") || article.slug.includes("in-3d")
        ? "SERVICE"
        : article.category.includes("R&D") || article.slug.includes("rd")
          ? "CUSTOM_RD"
          : "PRODUCT";
    return {
      interest,
      backHref: "/tai-nguyen",
      backLabel: "Quay lại Thư viện Tài nguyên",
      typeBadge: article.type === "RESOURCE" ? "Tài liệu kỹ thuật mở" : "Tin tức & Cập nhật",
    };
  }

  if (article.type === "SERVICE") {
    const interest: InterestTypeKey =
      article.category.includes("R&D") || article.slug.includes("rd") ? "CUSTOM_RD" : "SERVICE";
    return {
      interest,
      backHref: "/dich-vu",
      backLabel: "Quay lại Trang Dịch vụ Kỹ thuật",
      typeBadge: "Chi tiết Dịch vụ Kỹ thuật",
    };
  }

  if (article.type === "CASE_STUDY") {
    const interest: InterestTypeKey =
      article.category.includes("R&D") || article.slug.includes("in-3d")
        ? "CUSTOM_RD"
        : article.category.includes("Đại học") || article.slug.includes("robot")
          ? "PRODUCT"
          : "SOLUTION";
    return {
      interest,
      backHref: "/giai-phap",
      backLabel: "Quay lại Giải pháp & Hồ sơ Dự án",
      typeBadge: "Hồ sơ dự án",
    };
  }

  return {
    interest: "SOLUTION",
    backHref: "/giai-phap",
    backLabel: "Quay lại Giải pháp & Hồ sơ Dự án",
    typeBadge: "Giải pháp Triển khai",
  };
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const a = await prisma.cmsArticle.findFirst({ where: { slug, status: "PUBLISHED" } });
  return a
    ? pageMetadata(a.title, a.summary, `/bai-viet/${slug}`, a.imageUrl)
    : { title: "Không tìm thấy bài viết", robots: { index: false } };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const a = await prisma.cmsArticle.findFirst({ where: { slug, status: "PUBLISHED" } });
  if (!a) notFound();

  const ctx = resolveArticleContext(a);
  const parentLabel = ctx.backLabel.replace(/^Quay lại /, "");
  const isResource = a.type === "RESOURCE";

  return (
    <div className="max-w-4xl mx-auto px-gutter-md lg:px-gutter-lg py-10 flex flex-col gap-6">
      <JsonLd nodes={[articleNode(a), breadcrumbs([parentLabel,ctx.backHref],[a.title,"/bai-viet/"+a.slug])]} />
      <ViewContextTracker interestType={ctx.interest} label={a.title} />

      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <nav aria-label="Đường dẫn" className="flex flex-wrap items-center gap-2 text-label-md text-on-surface-muted">
          <Link href="/" className="hover:underline">Trang chủ</Link>
          <span>/</span>
          <Link href={ctx.backHref} className="text-primary hover:underline">{parentLabel}</Link>
          <span>/</span>
          <span aria-current="page" className="text-on-surface font-medium">{a.title}</span>
        </nav>
        <div className="flex items-center gap-2">
          <PrintDocButton />
        </div>
      </div>

      {/* Article Card */}
      <article className="bg-surface border border-outline rounded-lg p-6 lg:p-8 flex flex-col gap-6 print:border-0 print:p-0">
        <header className="border-b border-outline pb-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-primary text-label-sm font-semibold">
              {ctx.typeBadge}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-surface-subtle text-on-surface-subtle text-label-sm">
              {a.category}
            </span>
            {a.clientSegment && (
              <span className="text-label-md text-on-surface-muted font-medium">
                · Đối tượng: {a.clientSegment}
              </span>
            )}
          </div>

          <h1 className="font-headline text-headline-lg text-on-surface">{a.title}</h1>
          <p className="text-body-lg text-on-surface-subtle">{a.summary}</p>
          <p className="text-label-md text-on-surface-muted">
            {a.authorName} · Xuất bản {formatDate(a.publishedAt)} · {a.readTimeMin} phút đọc
          </p>
        </header>

        {isResource && (
          <div className="p-4 rounded-md bg-surface-canvas border border-outline flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-body-sm print:hidden">
            <div>
              <span className="font-semibold text-success">
                Bản tóm tắt kỹ thuật mở trực tuyến:
              </span>{" "}
              <span className="text-on-surface-subtle">
                Bạn có thể đọc ngay dưới đây hoặc bấm <strong>&ldquo;In tài liệu / Lưu PDF&rdquo;</strong>. Nếu cần trọn bộ file bài giảng kèm mã nguồn mẫu, hãy gửi yêu cầu nhận qua email.
              </span>
            </div>
            <Link
              href={`/lien-he?interest=${ctx.interest}&source=${encodeURIComponent("Yêu cầu trọn bộ tài liệu: " + a.title)}`}
              className="px-3.5 py-2 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-md font-semibold whitespace-nowrap shrink-0"
            >
              Nhận bộ file đầy đủ →
            </Link>
          </div>
        )}

        {a.type==="CASE_STUDY" && a.imageUrl?.startsWith("/images/projects/") && <p className="text-body-sm text-on-surface-subtle">Hồ sơ minh họa phương án triển khai. Hình vẽ và kết quả trong ví dụ chỉ dùng để tham khảo.</p>}
        {a.imageUrl && (
          <img
            src={a.imageUrl}
            alt={a.title}
            className="w-full aspect-[16/9] object-cover rounded-md border border-outline"
          />
        )}

        <div className="text-body-md text-on-surface whitespace-pre-line leading-relaxed">
          {a.content}
        </div>

        {(a.type === "SOLUTION" || a.type === "SERVICE") && (
          <div className="pt-2">
            <SolutionStandardSections
              blueprint={getSolutionDetailBlueprint(a.slug, a.category)}
              solutionTitle={a.title}
            />
          </div>
        )}

        {(a.challengeText || a.solutionText || a.resultText) && (
          <div className="grid grid-cols-1 gap-4 pt-2">
            {a.challengeText && (
              <section className="p-5 rounded-md bg-surface-canvas border border-outline flex flex-col gap-1.5">
                <h2 className="font-title text-title-md text-on-surface">1. Nhu cầu thực tế</h2>
                <p className="text-body-md text-on-surface-subtle whitespace-pre-line">
                  {a.challengeText}
                </p>
              </section>
            )}
            {a.solutionText && (
              <section className="p-5 rounded-md bg-surface-canvas border border-outline flex flex-col gap-1.5">
                <h2 className="font-title text-title-md text-primary">2. Giải pháp triển khai</h2>
                <p className="text-body-md text-on-surface-subtle whitespace-pre-line">
                  {a.solutionText}
                </p>
              </section>
            )}
            {a.resultText && (
              <section className="p-5 rounded-md bg-primary-container/50 border border-primary/25 flex flex-col gap-1.5">
                <h2 className="font-title text-title-md text-on-primary-container">
                  3. Kết quả bàn giao và vận hành
                </h2>
                <p className="text-body-md text-on-surface whitespace-pre-line">{a.resultText}</p>
              </section>
            )}
          </div>
        )}

        <footer className="pt-4 border-t border-outline flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
          <p className="text-body-sm text-on-surface-subtle">
            Cần áp dụng mô hình hoặc nhận tư vấn kỹ thuật tương tự cho đơn vị của bạn?
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/lien-he?interest=${ctx.interest}&source=${encodeURIComponent(a.title)}`}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-lg font-semibold transition-colors"
            >
              Trao đổi nhu cầu tương tự
              <span aria-hidden="true" className="material-symbols-outlined text-title-md">arrow_forward</span>
            </Link>
          </div>
        </footer>
      </article>
    </div>
  );
}
