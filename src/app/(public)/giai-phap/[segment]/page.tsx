import { JsonLd } from "@/components/JsonLd";
import { breadcrumbs } from "@/lib/structured-data";
import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CATEGORY_LABELS } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import { ViewContextTracker, type InterestTypeKey } from "@/components/ViewContextTracker";
import { SolutionStandardSections } from "@/components/SolutionStandardSections";
import { getSolutionDetailBlueprint } from "@/lib/solution-details";
import {
  CUSTOMER_JOURNEYS,
  groupInSentence, UNSURE_JOURNEY_CTA,
  getCustomerJourney,
} from "@/lib/customer-journeys";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ segment: string }> };

function resolveArticleInterest(slug: string, category: string, type: string): InterestTypeKey {
  if (slug.includes("rd") || category.includes("R&D") || slug.includes("iot-nha-may")) {
    return "CUSTOM_RD";
  }
  if (type === "SERVICE" || slug.includes("in-3d")) {
    return "SERVICE";
  }
  return "SOLUTION";
}

export async function generateMetadata({ params }: Props) {
  const { segment } = await params;
  const journey = getCustomerJourney(segment);
  if (journey) {
    return pageMetadata(
      journey.seoTitle,
      journey.seoDescription,
      `/giai-phap/${journey.slug}`
    );
  }

  const solutionArticle = await prisma.cmsArticle.findFirst({
    where: {
      slug: segment,
      status: "PUBLISHED",
      type: { in: ["SOLUTION", "SERVICE"] },
    },
  });

  if (solutionArticle) {
    return pageMetadata(
      solutionArticle.title,
      `${solutionArticle.summary} Xem chi tiết vấn đề giải quyết, phạm vi bàn giao, chi phí, quy trình 4 bước và FAQ tại SM-LAB.`,
      `/giai-phap/${solutionArticle.slug}`,
      solutionArticle.imageUrl
    );
  }

  return { title: "Không tìm thấy giải pháp | SM-LAB", robots: { index: false } };
}

export default async function SolutionOrSegmentDetailPage({ params }: Props) {
  const { segment } = await params;
  const journey = getCustomerJourney(segment);

  // MODE A — DEDICATED INDIVIDUAL SOLUTION PACKAGE DETAIL PAGE (/giai-phap/[solution-slug])
  if (!journey) {
    const solutionArticle = await prisma.cmsArticle.findFirst({
      where: {
        slug: segment,
        status: "PUBLISHED",
        type: { in: ["SOLUTION", "SERVICE"] },
      },
    });
    if (!solutionArticle) notFound();

    const blueprint = getSolutionDetailBlueprint(
      solutionArticle.slug,
      solutionArticle.category
    );
    const interest = resolveArticleInterest(
      solutionArticle.slug,
      solutionArticle.category,
      solutionArticle.type
    );

    const matchedJourney =
      blueprint.key === "industrial-iot"
        ? CUSTOMER_JOURNEYS.find((j) => j.slug === "doanh-nghiep")!
        : blueprint.key === "custom-rd-3d"
          ? CUSTOMER_JOURNEYS.find((j) => j.slug === "khach-dat-gia-cong")!
          : CUSTOMER_JOURNEYS.find((j) => j.slug === "truong-hoc")!;

    const [recommendedProducts, proofCases] = await Promise.all([
      prisma.product.findMany({
        where: {
          status: "PUBLISHED",
          sku: { in: matchedJourney.recommendedSkus },
        },
        orderBy: { featured: "desc" },
      }),
      prisma.cmsArticle.findMany({
        where: {
          status: "PUBLISHED",
          type: "CASE_STUDY",
          slug: { in: matchedJourney.proofCaseSlugs },
        },
        orderBy: { publishedAt: "desc" },
      }),
    ]);

    return (
      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-10 flex flex-col gap-10">
        <ViewContextTracker interestType={interest} label={solutionArticle.title} />

        <JsonLd nodes={[breadcrumbs(["Giải pháp","/giai-phap"],[solutionArticle.title,"/giai-phap/"+solutionArticle.slug])]} />
        <nav
          aria-label="Đường dẫn"
          className="flex flex-wrap items-center gap-2 text-label-md text-on-surface-muted"
        >
          <Link href="/" className="hover:text-primary">
            Trang chủ
          </Link>
          <span>/</span>
          <Link href="/giai-phap" className="hover:text-primary">
            Giải pháp
          </Link>
          <span>/</span>
          <span className="text-on-surface font-medium">{solutionArticle.title}</span>
        </nav>

        {/* SOLUTION HERO */}
        <section className="bg-surface border border-outline rounded-lg p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-primary text-label-sm font-semibold">
                {solutionArticle.category}
              </span>
              <span className="text-label-md text-on-surface-muted">
                Nhóm phù hợp: <strong>{matchedJourney.shortLabel}</strong>
              </span>
            </div>

            <h1 className="font-headline text-headline-lg text-on-surface">
              {solutionArticle.title}
            </h1>

            <p className="text-body-lg text-on-surface-subtle">{solutionArticle.summary}</p>
            <p className="text-body-sm text-on-surface-muted">{solutionArticle.content}</p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                href={`/lien-he?nhu-cau=${interest}&muc=${encodeURIComponent(solutionArticle.title)}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-lg font-semibold transition-colors"
              >
                Nhận đề xuất &amp; dự toán giải pháp này
                <span aria-hidden="true" className="material-symbols-outlined text-title-md">
                  arrow_forward
                </span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            {solutionArticle.imageUrl ? (
              <img
                src={solutionArticle.imageUrl}
                alt={solutionArticle.title}
                className="w-full aspect-[16/10] object-cover rounded-md border border-outline"
              />
            ) : (
              <div className="aspect-[16/10] rounded-md bg-surface-canvas border border-outline flex items-center justify-center text-on-surface-muted font-mono text-mono-sm">
                SM-LAB SOLUTION SPECIFICATION
              </div>
            )}
          </div>
        </section>

        {/* ALL 5 STANDARDIZED SOLUTION DETAIL SECTIONS */}
        <SolutionStandardSections
          blueprint={blueprint}
          solutionTitle={solutionArticle.title}
        />

        {/* RECOMMENDED HARDWARE FOR THIS SOLUTION */}
        {recommendedProducts.length > 0 && (
          <section className="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="font-label text-label-md text-primary-tech">
                  Thiết bị thành phần cốt lõi
                </span>
                <h2 className="font-headline text-headline-md text-on-surface mt-1">
                  Thiết bị và gói kỹ thuật sử dụng trong giải pháp
                </h2>
              </div>
              <Link
                href="/san-pham"
                className="text-label-lg text-primary font-semibold hover:underline"
              >
                Xem toàn bộ Danh mục thiết bị →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
              {recommendedProducts.map((p) => (
                <Link
                  key={p.id}
                  href={`/san-pham/${p.slug}`}
                  className="group bg-surface border border-outline rounded-lg overflow-hidden flex flex-col justify-between hover:border-primary transition-colors"
                >
                  <div>
                    {p.imageUrl && (
                      <div className="aspect-[4/3] bg-surface-subtle border-b border-outline overflow-hidden">
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                    )}
                    <div className="p-4 flex flex-col gap-1.5">
                      <span className="font-mono text-mono-sm text-primary font-semibold">
                        {p.sku}
                      </span>
                      <h3 className="font-title text-title-sm text-on-surface group-hover:text-primary">
                        {p.name}
                      </h3>
                    </div>
                  </div>
                  <div className="px-4 py-2.5 border-t border-outline bg-surface-canvas text-label-md text-primary font-semibold">
                    Xem thông số &amp; thêm báo giá →
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* PROOF CASE STUDIES */}
        {proofCases.length > 0 && (
          <section className="flex flex-col gap-5">
            <div>
              <span className="font-label text-label-md text-primary-tech">
                Hồ sơ dự án tham khảo
              </span>
              <h2 className="font-headline text-headline-md text-on-surface mt-1">
                Hồ sơ triển khai tương ứng: nhu cầu → giải pháp → kết quả
              </h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
              {proofCases.map((cs) => (
                <CaseStudyCard key={cs.id} item={cs} />
              ))}
            </div>
          </section>
        )}

        {/* BOTTOM CTA */}
        <section className="bg-primary text-on-primary rounded-lg p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="max-w-2xl flex flex-col gap-1.5">
            <h2 className="font-headline text-headline-sm text-on-primary">
              Nhận đề xuất cấu hình &amp; dự toán sát mặt bằng thực tế của đơn vị bạn
            </h2>
            <p className="text-body-sm text-primary-container">
              Chỉ cần để lại họ tên và số điện thoại. Kỹ sư SM-LAB gọi trao đổi khảo sát sơ bộ trong 1 ngày làm việc.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href={`/lien-he?nhu-cau=${interest}&muc=${encodeURIComponent(solutionArticle.title)}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded bg-surface text-primary hover:bg-primary-container font-label text-label-lg font-semibold transition-colors"
            >
              Yêu cầu khảo sát &amp; báo giá
              <span aria-hidden="true" className="material-symbols-outlined text-title-md">
                arrow_forward
              </span>
            </Link>
            <Link
              href={UNSURE_JOURNEY_CTA.href}
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded border border-primary-container text-on-primary hover:bg-primary-deep font-label text-label-md font-medium transition-colors"
            >
              {UNSURE_JOURNEY_CTA.buttonText}
            </Link>
          </div>
        </section>
      </div>
    );
  }

  // MODE B — CUSTOMER SEGMENT JOURNEY & SOLUTION DETAIL PAGE (/giai-phap/truong-hoc | doanh-nghiep | khach-dat-gia-cong)
  const blueprint = getSolutionDetailBlueprint(journey.slug);

  const [recommendedProducts, proofCases] = await Promise.all([
    prisma.product.findMany({
      where: {
        status: "PUBLISHED",
        sku: { in: journey.recommendedSkus },
      },
      orderBy: { featured: "desc" },
    }),
    prisma.cmsArticle.findMany({
      where: {
        status: "PUBLISHED",
        type: "CASE_STUDY",
        slug: { in: journey.proofCaseSlugs },
      },
      orderBy: { publishedAt: "desc" },
    }),
  ]);

  return (
    <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-10 flex flex-col gap-10">
      <ViewContextTracker
        interestType={journey.contactInterest}
        label={journey.title}
      />

      <JsonLd nodes={[breadcrumbs(["Giải pháp","/giai-phap"],[journey.shortLabel,"/giai-phap/"+journey.slug])]} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <nav
          aria-label="Đường dẫn"
          className="flex flex-wrap items-center gap-2 text-label-md text-on-surface-muted"
        >
          <Link href="/" className="hover:text-primary">
            Trang chủ
          </Link>
          <span>/</span>
          <Link href="/giai-phap" className="hover:text-primary">
            Giải pháp
          </Link>
          <span>/</span>
          <span className="text-on-surface font-medium">{journey.shortLabel}</span>
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          {CUSTOMER_JOURNEYS.map((j) => {
            const active = j.slug === journey.slug;
            return (
              <Link
                key={j.slug}
                href={`/giai-phap/${j.slug}`}
                aria-current={active ? "page" : undefined}
                className={`px-3 py-1.5 rounded text-label-md font-medium transition-colors ${
                  active
                    ? "bg-primary text-on-primary"
                    : "bg-surface border border-outline text-on-surface-subtle hover:border-primary hover:text-primary"
                }`}
              >
                {j.shortLabel}
              </Link>
            );
          })}
        </div>
      </div>

      {/* HERO FOR THIS CUSTOMER SEGMENT */}
      <section className="bg-surface border border-outline rounded-lg p-6 lg:p-8 flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded bg-primary-container text-primary font-mono text-mono-sm font-semibold">
            NHÓM KHÁCH HÀNG {journey.order}
          </span>
          <span className="font-label text-label-md text-primary-tech">
            {journey.shortLabel}
          </span>
        </div>

        <h1 className="font-headline text-headline-lg text-on-surface max-w-4xl">
          {journey.title}
        </h1>

        <p className="text-body-lg text-on-surface-subtle max-w-3xl">{journey.summary}</p>

        <p className="text-body-sm text-on-surface-muted">
          <strong className="text-on-surface">Phù hợp trực tiếp cho:</strong> {journey.whoFor}
        </p>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <Link
            href={`/lien-he?nhu-cau=${journey.contactInterest}&muc=${encodeURIComponent(journey.contactSource)}`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-lg font-semibold transition-colors"
          >
            {journey.contactCtaLabel}
            <span aria-hidden="true" className="material-symbols-outlined text-title-md">
              arrow_forward
            </span>
          </Link>
          <Link
            href={journey.secondaryHref}
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded border border-outline-strong bg-surface-canvas text-on-surface hover:border-primary hover:text-primary font-label text-label-md font-medium transition-colors"
          >
            {journey.secondaryLabel}
          </Link>
        </div>
      </section>

      {/* DEDICATED SUB-SOLUTIONS FOR THIS GROUP */}
      <section className="flex flex-col gap-5">
        <div>
          <span className="font-label text-label-md text-primary-tech">
            CÁC GÓI GIẢI PHÁP TRỌNG TÂM CHO {journey.shortLabel.toUpperCase()}
          </span>
          <h2 className="font-headline text-headline-md text-on-surface mt-1">
            Lựa chọn gói giải pháp phù hợp mục tiêu triển khai
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
          {journey.solutions.map((sol) => (
            <article
              key={sol.code}
              className="bg-surface border border-outline rounded-lg p-6 flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-2.5">
                <span className="w-fit px-2 py-0.5 rounded bg-primary-container text-primary font-mono text-mono-sm font-semibold">
                  {sol.code}
                </span>
                <h3 className="font-headline text-headline-sm text-on-surface">
                  {sol.title}
                </h3>
                <p className="text-body-sm text-on-surface-subtle">{sol.desc}</p>
                <div className="p-3 rounded bg-surface-canvas border border-outline text-label-md text-on-surface-subtle mt-1">
                  <strong className="text-on-surface block mb-0.5">Đầu ra cốt lõi:</strong>
                  {sol.deliverableHighlight}
                </div>
              </div>

              <div className="pt-3 border-t border-outline flex items-center justify-between">
                <Link
                  href={sol.href}
                  className="text-label-lg text-primary font-semibold hover:underline"
                >
                  {sol.linkLabel}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ALL 5 STANDARDIZED SOLUTION DETAIL SECTIONS */}
      <SolutionStandardSections
        blueprint={blueprint}
        solutionTitle={journey.shortLabel}
      />

      {/* RECOMMENDED PUBLISHED PRODUCTS FOR THIS GROUP */}
      {recommendedProducts.length > 0 && (
        <section className="flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="font-label text-label-md text-primary-tech">
                Thiết bị &amp; gói kỹ thuật gợi ý
              </span>
              <h2 className="font-headline text-headline-md text-on-surface mt-1">
                Sản phẩm tiêu biểu cho {groupInSentence(journey)}
              </h2>
            </div>
            <Link
              href="/san-pham"
              className="text-label-lg text-primary font-semibold hover:underline"
            >
              Xem toàn bộ Danh mục thiết bị →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
            {recommendedProducts.map((p) => (
              <Link
                key={p.id}
                href={`/san-pham/${p.slug}`}
                className="group bg-surface border border-outline rounded-lg overflow-hidden flex flex-col justify-between hover:border-primary transition-colors"
              >
                <div>
                  {p.imageUrl && (
                    <div className="aspect-[4/3] bg-surface-subtle border-b border-outline overflow-hidden">
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  )}
                  <div className="p-4 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-mono-sm text-primary font-semibold">
                        {p.sku}
                      </span>
                      <span className="text-label-sm text-on-surface-muted">
                        {CATEGORY_LABELS[p.category] || p.category}
                      </span>
                    </div>
                    <h3 className="font-title text-title-sm text-on-surface group-hover:text-primary">
                      {p.name}
                    </h3>
                    <p className="text-label-md text-on-surface-subtle line-clamp-2">
                      {p.summary}
                    </p>
                  </div>
                </div>
                <div className="px-4 py-2.5 border-t border-outline bg-surface-canvas text-label-md text-primary font-semibold">
                  Xem thông số &amp; thêm báo giá →
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* VERIFIED PROOF CASE STUDIES FOR THIS GROUP */}
      <section className="flex flex-col gap-5">
        <div>
          <span className="font-label text-label-md text-primary-tech">
            Hồ sơ dự án tham khảo
          </span>
          <h2 className="font-headline text-headline-md text-on-surface mt-1">
            Ví dụ triển khai cho {groupInSentence(journey)}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
          {proofCases.map((cs) => (
            <CaseStudyCard key={cs.id} item={cs} />
          ))}
        </div>
      </section>

      {/* TAILORED CONTACT CTA + "Nhờ tư vấn chọn giải pháp" */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-primary text-on-primary rounded-lg p-6 lg:p-8 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-mono-sm text-primary-container">
              Liên hệ đúng chuyên môn
            </span>
            <h2 className="font-headline text-headline-sm text-on-primary">
              Sẵn sàng trao đổi phương án cho {groupInSentence(journey)}?
            </h2>
            <p className="text-body-sm text-primary-container">
              Biểu mẫu liên hệ sẽ chọn sẵn đúng nhóm nhu cầu và bộ câu hỏi kỹ thuật tương ứng. Kỹ sư phụ trách phản hồi xác nhận trong 1 ngày làm việc.
            </p>
          </div>
          <Link
            href={`/lien-he?nhu-cau=${journey.contactInterest}&muc=${encodeURIComponent(journey.contactSource)}`}
            className="w-fit inline-flex items-center gap-2 px-5 py-3 rounded bg-surface text-primary hover:bg-primary-container font-label text-label-lg font-semibold transition-colors"
          >
            {journey.contactCtaLabel}
            <span aria-hidden="true" className="material-symbols-outlined text-title-md">
              arrow_forward
            </span>
          </Link>
        </div>

        <div className="lg:col-span-5 bg-surface border border-outline rounded-lg p-6 lg:p-8 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-primary">
              <span aria-hidden="true" className="material-symbols-outlined text-headline-sm">
                help
              </span>
              <span className="font-label text-label-md font-semibold">
                Tư vấn định hướng mở
              </span>
            </div>
            <h3 className="font-title text-title-lg text-on-surface">
              {UNSURE_JOURNEY_CTA.headline}
            </h3>
            <p className="text-body-sm text-on-surface-subtle">
              {UNSURE_JOURNEY_CTA.description}
            </p>
          </div>
          <Link
            href={UNSURE_JOURNEY_CTA.href}
            className="w-fit inline-flex items-center gap-1.5 px-4 py-2.5 rounded border border-primary text-primary hover:bg-primary-container font-label text-label-md font-semibold transition-colors"
          >
            {UNSURE_JOURNEY_CTA.buttonText} →
          </Link>
        </div>
      </section>
    </div>
  );
}
