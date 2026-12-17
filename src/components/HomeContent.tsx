import { companyPhoto } from "@/lib/product-thumbnail";
import { productThumbnail } from "@/lib/product-thumbnail";
import { JsonLd } from "@/components/JsonLd";
import { businessNodes } from "@/lib/structured-data";
import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CATEGORY_LABELS, formatVnd } from "@/lib/format";
import { isPurchasable } from "@/lib/shop";
import { getSiteSettings } from "@/lib/site-settings";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import type { SiteContent,BlockId } from "@/lib/site-content";
import { CUSTOMER_JOURNEYS, groupInSentence, UNSURE_JOURNEY_CTA } from "@/lib/customer-journeys";


export default async function HomeContent({content, publicHome=false}:{content:SiteContent; publicHome?:boolean}) {
  const [shopCandidates, publishedProductCount, caseStudies, settings, componentCount, modelCount] = await Promise.all([
    prisma.product.findMany({
      where: { status: "PUBLISHED", category: { in: ["STEM_MODEL", "STEM_KIT", "COMPONENT"] } },
      orderBy: [{ featured: "desc" }, { createdAt: "asc" }],
      take: 24,
    }),
    prisma.product.count({ where: { status: "PUBLISHED", category: { not: "COMPONENT" } } }),
    prisma.cmsArticle.findMany({
      where: { status: "PUBLISHED", type: "CASE_STUDY" },
      take: 3,
      orderBy: { publishedAt: "desc" },
    }),
    getSiteSettings(),
    prisma.product.count({ where: { status: "PUBLISHED", category: "COMPONENT" } }),
    prisma.product.count({ where: { status: "PUBLISHED", category: "STEM_MODEL" } }),
  ]);
  // 4 sản phẩm nổi bật: mô hình STEM trước, rồi bộ KIT, rồi linh kiện.
  const rank: Record<string, number> = { STEM_MODEL: 0, STEM_KIT: 1, COMPONENT: 2 };
  const featuredProducts = [...shopCandidates]
    .sort((a, b) => Number(b.featured) - Number(a.featured) || rank[a.category] - rank[b.category])
    .slice(0, 4);
  const FOCUS = [
    { href: "/san-pham", icon: "category", title: "Mô hình STEM", text: modelCount ? `${modelCount} mô hình có file in, bộ tự lắp, xem 3D trước khi mua.` : "Mô hình có file in, bộ tự lắp, xem 3D trước khi mua." },
    { href: "/in-3d", icon: "view_in_ar", title: "In 3D theo file", text: "Tải STL, OBJ, STEP để có giá ngay; theo dõi tiến độ bằng mã." },
    { href: "/tu-van-mo-hinh", icon: "support_agent", title: "Tư vấn mô hình", text: "Cùng kỹ sư chọn đề tài, thiết kế, linh kiện cho đồ án, KHKT." },
    { href: "/linh-kien", icon: "memory", title: "Linh kiện điện tử", text: componentCount ? `${componentCount} mã linh kiện có giá và tồn kho, đặt mua ngay.` : "Vi điều khiển, cảm biến, động cơ… có giá, đặt mua ngay." },
  ];

  const sections = {
    hero: (      <section className="bg-surface border-b border-outline">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-12 lg:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            <span className="font-label text-label-md text-primary-tech tracking-wide">
              {content.eyebrow}
            </span>
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
              {content.blocks.hero.title}
            </h1>
            <p className="font-body text-body-lg text-on-surface-subtle max-w-prose">
              {content.blocks.hero.description}
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-gutter-sm">
              <Link
                href={content.href}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded bg-primary text-on-primary hover:bg-primary-deep transition-colors duration-state-change font-label text-label-lg font-semibold w-fit"
              >
              {content.cta}
                <span aria-hidden="true" className="material-symbols-outlined text-title-lg">arrow_forward</span>
              </Link>
              <Link
                href="/linh-kien"
                className="inline-flex items-center justify-center gap-2 px-gutter-lg py-3.5 rounded border border-primary text-primary hover:bg-primary-container transition-colors font-label text-label-lg font-semibold w-fit"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-title-lg">memory</span>
                Mua linh kiện
              </Link>
            </div>
            <div>
              <span className="text-body-sm text-on-surface-muted">
              {content.note}
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            {content.image ? <img src={content.image} alt={content.alt} className="w-full rounded-lg object-cover aspect-[4/3]" /> : (
            <nav aria-label="Bốn nhóm dịch vụ chính" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {FOCUS.map((f) => (
                <Link key={f.href} href={f.href} className="group flex flex-col gap-2 rounded-lg border border-outline bg-surface-canvas p-4 hover:border-primary hover:bg-primary-container/30 transition-colors">
                  <span className="flex items-center justify-between">
                    <span aria-hidden="true" className="material-symbols-outlined text-headline-sm text-primary">{f.icon}</span>
                    <span aria-hidden="true" className="material-symbols-outlined text-title-md text-on-surface-muted group-hover:text-primary">arrow_forward</span>
                  </span>
                  <span className="font-title text-title-md text-on-surface">{f.title}</span>
                  <span className="text-body-sm text-on-surface-subtle">{f.text}</span>
                </Link>
              ))}
            </nav>)}
          </div>
        </div>
      </section>),


    journeys: (      <section className="py-6 lg:py-section bg-surface-canvas border-b border-outline">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg flex flex-col gap-gutter-xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <span className="hidden lg:block font-label text-label-md text-primary-tech">
                Phân chia hành trình theo nhóm khách hàng
              </span>
              <h2 className="font-headline text-title-lg lg:text-headline-lg text-on-surface">
              {content.blocks.journeys.title}
              </h2>
              <p className="hidden lg:block font-body text-body-md text-on-surface-subtle">
              {content.blocks.journeys.description}
              </p>
            </div>
          </div>

          <div className="lg:hidden space-y-3">
            <div data-journeys role="region" aria-label="Chọn nhóm khách hàng" tabIndex={0}
              className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 overscroll-x-contain">
              {CUSTOMER_JOURNEYS.map(j => (
                <article key={j.slug} className="flex shrink-0 basis-[85%] sm:basis-[46%] snap-start flex-col justify-between gap-4 rounded-xl border border-outline bg-surface p-4">
                  <h3 className="font-title text-title-lg text-on-surface">{j.shortLabel}</h3>
                  <Link href={`/giai-phap/${j.slug}`} aria-label={`Xem giải pháp cho ${groupInSentence(j)}`}
                    className="inline-flex min-h-11 w-fit items-center rounded-lg bg-primary px-4 text-label-lg font-semibold text-on-primary">
                    Xem giải pháp →
                  </Link>
                </article>
              ))}
            </div>
          </div>
          <div className="hidden lg:grid lg:grid-cols-3 gap-gutter-lg">
            {CUSTOMER_JOURNEYS.map((j) => (
              <article
                key={j.slug}
                className="bg-surface border border-outline rounded-lg p-gutter-lg flex flex-col justify-between gap-5 hover:border-primary transition-colors duration-state-change"
              >
                <div className="flex flex-col gap-3.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-primary-container text-primary">
                      <span aria-hidden="true" className="material-symbols-outlined text-headline-sm">
                        {j.icon}
                      </span>
                    </span>
                    <span className="font-mono text-mono-sm text-on-surface-muted">
                      NHÓM {j.order}
                    </span>
                  </div>

                  <div>
                    <span className="text-label-md text-primary-tech font-semibold">
                      {j.shortLabel}
                    </span>
                    <h3 className="font-headline text-headline-sm text-on-surface mt-0.5">
                      <Link href={`/giai-phap/${j.slug}`} className="hover:text-primary hover:underline">
                        {j.title}
                      </Link>
                    </h3>
                  </div>

                  <p className="font-body text-body-sm text-on-surface-subtle">{j.summary}</p>

                  {/* Tailored Solutions Summary */}
                  <div className="p-3 rounded bg-surface-canvas border border-outline flex flex-col gap-1.5 text-label-md">
                    <span className="font-semibold text-on-surface">Giải pháp trọng tâm:</span>
                    <ul className="flex flex-col gap-1 text-on-surface-subtle">
                      {j.solutions.slice(0, 2).map((sol) => (
                        <li key={sol.code} className="flex items-start gap-1.5">
                          <span aria-hidden="true" className="material-symbols-outlined text-success text-title-sm shrink-0 mt-0.5">
                            check_circle
                          </span>
                          <span>{sol.title}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Verified Proof Project for This Group */}
                  <div className="p-3 rounded bg-primary-container/35 border border-primary/20 flex flex-col gap-1 text-label-md">
                    <span className="font-semibold text-primary flex items-center gap-1">
                      <span aria-hidden="true" className="material-symbols-outlined text-title-sm">
                        verified
                      </span>
                      Dự án tham khảo:
                    </span>
                    <Link
                      href={`/bai-viet/${j.proofPreview.caseSlug}`}
                      className="font-medium text-on-surface hover:text-primary hover:underline"
                    >
                      {j.proofPreview.title} →
                    </Link>
                    <span className="text-label-sm text-on-surface-muted">
                      {j.proofPreview.segment}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-outline flex flex-col gap-2">
                  <Link
                    href={`/lien-he?nhu-cau=${j.contactInterest}&muc=${encodeURIComponent(j.contactSource)}`}
                    className="w-full py-2.5 px-4 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-md font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>{j.contactCtaLabel}</span>
                    <span aria-hidden="true" className="material-symbols-outlined text-title-sm">
                      arrow_forward
                    </span>
                  </Link>
                  <Link
                    href={`/giai-phap/${j.slug}`}
                    className="w-full py-2 px-3 rounded border border-outline-strong bg-surface-canvas text-on-surface hover:border-primary hover:text-primary font-label text-label-md font-medium text-center transition-colors"
                  >
                    Xem trọn bộ lộ trình {groupInSentence(j)}
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <Link href={UNSURE_JOURNEY_CTA.href} className="self-center rounded border border-primary px-4 py-3 text-primary font-semibold hover:bg-primary-container">
            {UNSURE_JOURNEY_CTA.buttonText}
          </Link>
        </div>
      </section>),


    products: (      <section className="py-12 lg:py-section bg-surface border-b border-outline">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg flex flex-col gap-gutter-xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-lg text-on-surface">
              {content.blocks.products.title}
              </h2>
              <p className="font-body text-body-md text-on-surface-subtle mt-1">
              {content.blocks.products.description}
              </p>
            </div>
            <Link
              href="/san-pham"
              className="inline-flex items-center gap-1.5 text-primary font-label text-label-lg hover:underline"
            >
              Xem toàn bộ {publishedProductCount} sản phẩm
              <span aria-hidden="true" className="material-symbols-outlined text-title-md">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
            {featuredProducts.map((p) => (
              <Link
                key={p.id}
                href={`/san-pham/${p.slug}`}
                className="group bg-surface border border-outline rounded-md overflow-hidden flex flex-col justify-between hover:border-primary transition-colors duration-state-change"
              >
                <div className="flex flex-col">
                  <div className="aspect-[4/3] bg-surface-subtle border-b border-outline overflow-hidden relative">
                    {p.imageUrl ? (
                      <img
                        src={productThumbnail(p.imageUrl)}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-surface-enter"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-mono text-mono-sm text-on-surface-muted">
                        {p.sku}
                      </div>
                    )}
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-surface/95 border border-outline font-mono text-mono-sm text-on-surface">
                      {p.sku}
                    </span>
                  </div>

                  <div className="p-gutter-md flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container text-label-sm">
                        {CATEGORY_LABELS[p.category] || p.category}
                      </span>
                      <span className="font-mono text-mono-sm text-on-surface-muted">{p.unit}</span>
                    </div>
                    <h3 className="font-title text-title-sm text-on-surface group-hover:text-primary transition-colors">
                      {p.name}
                    </h3>
                    <p className="text-body-sm text-on-surface-subtle line-clamp-3">{p.summary}</p>
                  </div>
                </div>

                <div className="px-gutter-md py-3 border-t border-outline bg-surface-canvas flex items-center justify-between text-label-md text-primary font-medium">
                  <span>{isPurchasable(p) ? <strong className="font-headline text-title-sm tabular-nums">{formatVnd(p.priceVnd)}</strong> : "Xem thông số, báo giá"}</span>
                  <span aria-hidden="true" className="material-symbols-outlined text-title-md">arrow_forward</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>),


    workshop: (      <section className="py-12 lg:py-section bg-surface-canvas border-b border-outline">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg flex flex-col gap-gutter-xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="font-label text-label-md text-primary-tech">
                Hình minh họa
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface mt-1">
              {content.blocks.workshop.title}
              </h2>
              <p className="font-body text-body-md text-on-surface-subtle mt-1">
              {content.blocks.workshop.description}
              </p>
            </div>
            <Link
              href="/gioi-thieu"
              className="inline-flex items-center gap-1.5 text-primary font-label text-label-lg hover:underline"
            >
              Tìm hiểu năng lực &amp; cơ sở vật chất
              <span aria-hidden="true" className="material-symbols-outlined text-title-md">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            <figure className="bg-surface border border-outline rounded-lg overflow-hidden flex flex-col">
              <img
                src={companyPhoto(settings.workshopPhotoUrl)}
                alt="Xưởng điện tử và khu tạo mẫu In 3D tại SM-LAB"
                className="aspect-[16/10] w-full object-cover border-b border-outline"
                loading="lazy"
              />
              <figcaption className="p-5 flex flex-col gap-1.5">
                <h3 className="font-title text-title-md text-on-surface">
                  Xưởng điện tử và khu tạo mẫu in 3D
                </h3>
                <p className="text-body-sm text-on-surface-subtle">
                  Trang bị máy in 3D kỹ thuật, bàn hàn lắp ráp, máy hiện sóng và nguồn lập trình phục vụ chế tạo mẫu và kiểm tra thông mạch từng lô.
                </p>
              </figcaption>
            </figure>

            <figure className="bg-surface border border-outline rounded-lg overflow-hidden flex flex-col">
              <img
                src={companyPhoto(settings.teamPhotoUrl)}
                alt="Đội ngũ kỹ sư phần cứng và hệ thống nhúng SM-LAB"
                className="aspect-[16/10] w-full object-cover border-b border-outline"
                loading="lazy"
              />
              <figcaption className="p-5 flex flex-col gap-1.5">
                <h3 className="font-title text-title-md text-on-surface">
                  Đội ngũ kỹ sư phần cứng và phần mềm
                </h3>
                <p className="text-body-sm text-on-surface-subtle">
                  Kỹ sư điện tử nhúng, cơ khí CAD và sư phạm STEM trực tiếp phát triển bo mạch, biên soạn tài liệu tiếng Việt và hỗ trợ kỹ thuật dài hạn.
                </p>
              </figcaption>
            </figure>

            <figure className="bg-surface border border-outline rounded-lg overflow-hidden flex flex-col">
              <img
                src={companyPhoto(settings.deploymentPhotoUrl)}
                alt="Hoạt động lắp đặt phòng thực hành STEM và tập huấn giáo viên"
                className="aspect-[16/10] w-full object-cover border-b border-outline"
                loading="lazy"
              />
              <figcaption className="p-5 flex flex-col gap-1.5">
                <h3 className="font-title text-title-md text-on-surface">
                  Lắp đặt tận nơi và tập huấn giáo viên
                </h3>
                <p className="text-body-sm text-on-surface-subtle">
                  Bàn giao thiết bị trực tiếp tại phòng học, kiểm tra an toàn điện và hướng dẫn thực hành mẫu để giáo viên chủ động đứng lớp.
                </p>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>),


    projects: (      <section className="py-6 lg:py-section bg-surface border-b border-outline">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg flex flex-col gap-gutter-xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="block font-label text-label-md text-primary-tech">
                Hồ sơ dự án tham khảo
              </span>
              <h2 className="font-headline text-title-lg lg:text-headline-lg text-on-surface mt-1">
              {content.blocks.projects.title}
              </h2>
              <p className="hidden lg:block font-body text-body-md text-on-surface-subtle mt-1">
              {content.blocks.projects.description}
              </p>
            </div>
            <Link
              href="/giai-phap"
              className="inline-flex items-center gap-1.5 text-primary font-label text-label-lg hover:underline"
            >
              Xem toàn bộ giải pháp &amp; dự án
              <span aria-hidden="true" className="material-symbols-outlined text-title-md">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 lg:gap-gutter-lg">
            {caseStudies.map((cs) => (
              <CaseStudyCard key={cs.id} item={cs} compactMobile />
            ))}
          </div>
        </div>
      </section>),


    contact: (      <section className="py-12 lg:py-section bg-surface-canvas">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg flex flex-col gap-gutter-xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
            <div className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-primary">
                <span aria-hidden="true" className="material-symbols-outlined text-headline-sm">verified_user</span>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Tiêu chuẩn thiết kế an toàn và kiểm thử xuất xưởng
                </h2>
              </div>
              <p className="text-body-md text-on-surface-subtle">
                {settings.safetyStandardsSummary}
              </p>
              <ul className="text-body-sm text-on-surface flex flex-col gap-1.5 pt-1">
                <li className="flex items-start gap-2">
                  <span aria-hidden="true" className="material-symbols-outlined text-success text-title-sm mt-0.5">check_circle</span>
                  <span>Nguồn thực hành học sinh tách biệt hoàn toàn với lưới điện xoay chiều 220V thông qua bộ đổi nguồn đạt chuẩn.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span aria-hidden="true" className="material-symbols-outlined text-success text-title-sm mt-0.5">check_circle</span>
                  <span>Mỗi thiết bị xuất xưởng đều có biên bản đo kiểm chức năng và mã định danh riêng phục vụ tra cứu kỹ thuật.</span>
                </li>
              </ul>
            </div>

            <div className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-primary">
                <span aria-hidden="true" className="material-symbols-outlined text-headline-sm">workspace_premium</span>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Bảo hành và hỗ trợ kỹ thuật
                </h2>
              </div>
              <p className="text-body-md text-on-surface-subtle">
                {settings.warrantyPolicySummary}
              </p>
              <ul className="text-body-sm text-on-surface flex flex-col gap-1.5 pt-1">
                <li className="flex items-start gap-2">
                  <span aria-hidden="true" className="material-symbols-outlined text-success text-title-sm mt-0.5">check_circle</span>
                  <span><strong>Trong phạm vi bảo hành:</strong> Lỗi linh kiện điện tử do sản xuất, lỗi bo mạch trung tâm, cập nhật phần mềm điều khiển miễn phí.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span aria-hidden="true" className="material-symbols-outlined text-warning text-title-sm mt-0.5">info</span>
                  <span><strong>Ngoài phạm vi bảo hành:</strong> Va đập vỡ hỏng cơ học, cấp sai điện áp vượt ngưỡng cho phép, ngấm nước/hóa chất và vật tư tiêu hao tự nhiên (hỗ trợ thay thế theo giá linh kiện).</span>
                </li>
              </ul>
              <Link
                href="/bao-hanh"
                className="w-fit inline-flex items-center gap-1 text-label-lg text-primary font-semibold hover:underline pt-1"
              >
                Xem toàn bộ Chính sách bảo hành &amp; quy trình xử lý →
              </Link>
            </div>
          </div>

          {/* CTA & Địa điểm liên hệ chính thức */}
          <div className="bg-primary text-on-primary rounded-lg p-8 lg:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-2xl flex flex-col gap-2">
              <h2 className="font-headline text-headline-md text-on-primary">
              {content.blocks.contact.title}
              </h2>
              <p className="text-body-md text-primary-container">
              {content.blocks.contact.description}
              </p>
              <p className="text-body-sm text-primary-container/90 pt-1">
                Điện thoại: <strong className="font-mono">{settings.hotline}</strong> · Email:{" "}
                <strong>{settings.email}</strong> · {settings.workingHours}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/dat-lich"
                className="px-6 py-3.5 rounded bg-surface text-primary font-label text-label-lg font-semibold hover:bg-primary-container transition-colors whitespace-nowrap"
              >
                Đặt lịch tư vấn
              </Link>
              <Link
                href="/lien-he"
                className="px-6 py-3.5 rounded border border-on-primary text-on-primary font-label text-label-lg font-semibold hover:bg-primary-deep transition-colors whitespace-nowrap"
              >
                Gửi yêu cầu
              </Link>
            </div>
          </div>
        </div>
      </section>),
  }
  return <div>
    {publicHome && <JsonLd nodes={businessNodes(settings)} />}
    {content.order.map(key=><React.Fragment key={key}>{sections[key as BlockId]}</React.Fragment>)}</div>
}
