import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Giải pháp Phòng STEM Trường học, IoT Công nghiệp & Hồ sơ Dự án",
  "Các gói giải pháp triển khai đồng bộ phòng thực hành STEM, giám sát năng lượng IoT nhà máy và hồ sơ dự án tham khảo (Nhu cầu → Giải pháp → Kết quả) của SM-LAB.",
  "/giai-phap"
);
import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import { ViewContextTracker } from "@/components/ViewContextTracker";
import { CustomerJourneyTabs } from "@/components/CustomerJourneyTabs";
import type { CustomerSegmentSlug } from "@/lib/customer-journeys";

export const dynamic = "force-dynamic";

export default async function SolutionsPage({
  searchParams,
}: {
  searchParams: Promise<{ nhom?: string }>;
}) {
  const { nhom } = await searchParams;
  const initialSegment: CustomerSegmentSlug =
    nhom === "doanh-nghiep" || nhom === "khach-dat-gia-cong" ? nhom : "truong-hoc";

  const [solutions, caseStudies] = await Promise.all([
    prisma.cmsArticle.findMany({
      where: { status: "PUBLISHED", type: { in: ["SOLUTION", "SERVICE"] } },
      orderBy: { publishedAt: "desc" },
    }),
    prisma.cmsArticle.findMany({
      where: { status: "PUBLISHED", type: "CASE_STUDY" },
      orderBy: { publishedAt: "desc" },
    }),
  ]);

  return (
    <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-10 flex flex-col gap-12">
      <ViewContextTracker
        interestType="SOLUTION"
        label="Giải pháp Phòng STEM, IoT & Chế tạo Đồng bộ"
      />

      {/* PHÂN CHIA HÀNH TRÌNH THEO NHÓM KHÁCH HÀNG + "Nhờ tư vấn chọn giải pháp" */}
      <CustomerJourneyTabs initialSegment={initialSegment} />

      <section className="flex flex-col gap-6">
        <div>
          <span className="font-label text-label-md text-primary-tech">Trung tâm giải pháp</span>
          <h1 className="font-headline text-headline-lg text-on-surface mt-1">
            Giải pháp phòng STEM, IoT và chế tạo đồng bộ
          </h1>
          <p className="text-body-md text-on-surface-subtle mt-1 max-w-2xl">
            Các gói giải pháp triển khai đồng bộ dành cho trường học, trung tâm đào tạo và doanh nghiệp sản xuất.
          </p>
        </div>

        {solutions.length === 0 ? (
          <div className="bg-surface border border-outline rounded-lg p-8 text-center text-body-md text-on-surface-subtle">
            Danh mục gói giải pháp đang được cập nhật. Quý khách có thể{" "}
            <Link href="/lien-he?interest=SOLUTION" className="text-primary underline font-medium">
              gửi yêu cầu tư vấn cấu hình trực tiếp
            </Link>{" "}
            để nhận đề xuất phù hợp.
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
          {solutions.map((item) => (
            <article key={item.id} className="bg-surface border border-outline rounded-lg overflow-hidden flex flex-col justify-between">
              <div>
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="aspect-[16/10] w-full object-cover border-b border-outline"
                    loading="lazy"
                  />
                )}
                <div className="p-6 flex flex-col gap-2.5">
                  <span className="w-fit px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container text-label-sm">
                    {item.category}
                  </span>
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    <Link href={`/giai-phap/${item.slug}`} className="hover:text-primary hover:underline">
                      {item.title}
                    </Link>
                  </h2>
                  <p className="text-body-md text-on-surface-subtle">{item.summary}</p>
                  <p className="text-body-sm text-on-surface-muted border-t border-outline pt-3 mt-1">{item.content}</p>
                </div>
              </div>
              <div className="px-6 py-3.5 border-t border-outline bg-surface-canvas flex flex-wrap items-center justify-between gap-2">
                <Link
                  href={`/giai-phap/${item.slug}`}
                  className="text-label-md text-on-surface-subtle hover:text-primary underline"
                >
                  Xem chi tiết giải pháp
                </Link>
                <Link
                  href={`/lien-he?interest=${item.type === "SERVICE" ? "CUSTOM_RD" : "SOLUTION"}&source=${encodeURIComponent(item.title)}`}
                  className="text-label-lg text-primary font-semibold hover:underline"
                >
                  Nhận đề xuất cấu hình →
                </Link>
              </div>
            </article>
          ))}
        </div>
        )}
      </section>

      {/* HỒ SƠ DỰ ÁN: NHU CẦU → GIẢI PHÁP → KẾT QUẢ */}
      <section className="flex flex-col gap-6 pt-4 border-t border-outline">
        <div>
          <span className="font-label text-label-md text-primary-tech">
            Hồ sơ dự án tiêu biểu
          </span>
          <h2 className="font-headline text-headline-md text-on-surface mt-1">
            Hồ sơ dự án tham khảo
          </h2>
          <p className="text-body-md text-on-surface-subtle mt-1 max-w-3xl">
            Mỗi dự án được thiết kế bám sát bài toán thực tế của đơn vị sử dụng, đảm bảo an toàn vận hành và hiệu quả đầu tư lâu dài.
          </p>
        </div>

        {caseStudies.length === 0 ? (
          <div className="bg-surface border border-outline rounded-lg p-8 text-center text-body-md text-on-surface-subtle">
            Hồ sơ dự án đang được cập nhật bổ sung.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
            {caseStudies.map((cs) => (
              <CaseStudyCard key={cs.id} item={cs} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
