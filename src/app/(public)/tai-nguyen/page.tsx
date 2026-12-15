import {topics,assets} from "@/lib/project-store";
import { StemLibrary } from "@/components/StemLibrary";
import { pageMetadata } from "@/lib/seo";
import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CATEGORY_LABELS, formatDate } from "@/lib/format";
import { ViewContextTracker } from "@/components/ViewContextTracker";
import type { InterestTypeKey } from "@/components/ViewContextTracker";

export const metadata = pageMetadata(
  "Đề tài KHKT, STTTND, mô hình STEM và Arduino",
  "Tra cứu đề tài KHKT và STTTND, tải poster và hình minh họa. Khám phá học cụ và phương pháp đo theo cấp học.",
  "/tai-nguyen"
);

export const dynamic = "force-dynamic";

interface RequestOnlyPackage {
  code: string;
  title: string;
  category: string;
  formats: string;
  audience: string;
  description: string;
  whyRequestNeeded: string;
  deliverySla: string;
  interest: InterestTypeKey;
}

const REQUEST_ONLY_PACKAGES: RequestOnlyPackage[] = [
  {
    code: "TL-GT-01",
    title: "Bộ giáo trình thực hành IoT ESP32-S3 và vật lý cảm biến số (24 chủ đề GDPT 2018)",
    category: "Giáo trình & Bài giảng",
    formats: "PDF Hướng dẫn Giáo viên + Phiếu thực hành Học sinh (.DOCX) + Mã nguồn mẫu C++/MicroPython",
    audience: "Tổ bộ môn Vật lý, Công nghệ, Tin học THCS/THPT & Trung tâm STEM",
    description:
      "Bao gồm kế hoạch bài dạy 45–90 phút, sơ đồ lắp mạch hạ áp 5V–12V DC, kịch bản thảo luận nhóm và bộ câu hỏi đánh giá năng lực học sinh.",
    whyRequestNeeded:
      "Cần đối chiếu cấp học (THCS hay THPT) và cấu hình bộ KIT dự kiến sử dụng để gửi đúng phiên bản bài giảng tương thích.",
    deliverySla: "Gửi liên kết tải qua email trong 1 – 2 ngày làm việc",
    interest: "PRODUCT",
  },
  {
    code: "TL-SDK-02",
    title: "Gói thư viện Python SDK, mô hình mô phỏng ROS2 và sơ đồ động học robot SML-Arm6 / SML-Rover",
    category: "Mã nguồn & Mô phỏng",
    formats: "Kho mã nguồn mẫu (.ZIP) + Cấu hình URDF/Gazebo + Tài liệu tra cứu lệnh API",
    audience: "Giảng viên, Sinh viên Đại học Kỹ thuật & Nhóm nghiên cứu Cơ điện tử – AI",
    description:
      "Cung cấp tập lệnh điều khiển động học thuận/ngược, ví dụ kết nối thị giác máy tính OpenCV và cấu hình mô phỏng trước khi nạp lên robot thật.",
    whyRequestNeeded:
      "Phiên bản firmware và tham số hiệu chuẩn khớp J1–J6 phụ thuộc vào phiên bản phần cứng (Revision) của tổ hợp robot.",
    deliverySla: "Gửi qua email kỹ thuật trong 1 – 2 ngày làm việc",
    interest: "PRODUCT",
  },
  {
    code: "TL-LAB-03",
    title: "Hồ sơ thiết kế mặt bằng phòng lab STEM mẫu và danh mục định mức thiết bị theo quy mô lớp",
    category: "Hồ sơ Dự toán Phòng Lab",
    formats: "Bản vẽ bố trí mặt bằng 2D (.PDF) + Bảng cấu hình định mức 20–35 học sinh (.XLSX)",
    audience: "Ban Giám hiệu, Phòng Cơ sở Vật chất & Ban Quản lý Dự án Trường học",
    description:
      "Gợi ý cách chia cụm bàn thực hành nhóm, vị trí tủ sạc/lưu trữ hộp KIT, tiêu chuẩn đường điện hạ áp an toàn và lộ trình đầu tư theo giai đoạn.",
    whyRequestNeeded:
      "Kỹ sư SM-LAB điều chỉnh hồ sơ mẫu theo diện tích phòng thực tế (40m², 60m² hay >80m²) và cấp đào tạo của nhà trường.",
    deliverySla: "Tư vấn & gửi hồ sơ mẫu phù hợp trong 1 – 2 ngày làm việc",
    interest: "SOLUTION",
  },
  {
    code: "TL-IND-04",
    title: "Bảng thanh ghi Modbus RTU/TCP, cấu hình bảo mật MQTTs và bản vẽ lắp ghép 3D STEP (gateway SML-GW400)",
    category: "Tích hợp Công nghiệp & CAD",
    formats: "Tài liệu giao thức tích hợp (.PDF) + Mô hình cơ khí vỏ ngoài (.STEP)",
    audience: "Kỹ sư Tự động hóa, Đơn vị Tích hợp Hệ thống (SI) & Nhóm R&D Doanh nghiệp",
    description:
      "Chi tiết bản đồ thanh ghi đọc cảm biến RS485, cấu hình chứng chỉ TLS cho MQTTs đẩy dữ liệu về máy chủ riêng và kích thước gá lắp thanh DIN tủ điện.",
    whyRequestNeeded:
      "Cấp phát theo cấu hình truyền thông khách hàng lựa chọn (Ethernet, LoRa 923MHz hoặc 4G LTE) để tránh nhầm lẫn sơ đồ chân đấu nối.",
    deliverySla: "Kỹ sư R&D phản hồi & gửi tài liệu trong 1 – 2 ngày làm việc",
    interest: "CUSTOM_RD",
  },
];

function inferArticleInterest(category: string, slug: string): InterestTypeKey {
  if (category.includes("In 3D") || slug.includes("in-3d")) return "SERVICE";
  if (category.includes("R&D") || slug.includes("rd")) return "CUSTOM_RD";
  if (category.includes("Tài liệu Kỹ thuật") || slug.includes("esp32")) return "PRODUCT";
  return "SOLUTION";
}

export default async function ResourcesPage({searchParams}:{searchParams:Promise<{nhom?:string}>}) {
  const {nhom}=await searchParams;
  const initialKind=nhom==="KHKT"||nhom==="STTTND"?nhom:"";
  const [products, articles] = await Promise.all([
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ featured: "desc" }, { createdAt: "asc" }],
      select: {
        id: true,
        sku: true,
        slug: true,
        name: true,
        category: true,
        unit: true,
      },
    }),
    prisma.cmsArticle.findMany({
      where: { status: "PUBLISHED", type: { in: ["RESOURCE", "NEWS"] } },
      orderBy: { publishedAt: "desc" },
    }),
  ]);

  return (
    <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-10 flex flex-col gap-10">
      <ViewContextTracker
        interestType="PRODUCT"
        label="Thư viện Giáo trình STEM & Tài liệu Kỹ thuật"
      />

      <StemLibrary projects={await topics()} paidCodes={[...new Set((await assets()).filter(a=>a.paid).map(a=>a.code))]} key={initialKind} initialKind={initialKind} products={products} />
      <details className="group" id="tai-lieu-truc-tiep">
        <summary className="cursor-pointer text-primary font-semibold py-4 border-t border-outline">Tài liệu sản phẩm và bài viết kỹ thuật</summary>
      <section className="scroll-mt-24 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-outline pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-success/15 text-on-success-container font-label text-label-sm font-semibold">
                NHÓM 1 · TRUY CẬP MỞ TRỰC TIẾP
              </span>
              <span className="text-label-md text-on-surface-muted">Mở ngay trên trình duyệt · Hỗ trợ In / Lưu PDF A4</span>
            </div>
            <h2 className="font-headline text-headline-md text-on-surface mt-1.5">
              Phiếu thông số kỹ thuật, hướng dẫn vận hành an toàn và cẩm nang mở
            </h2>
          </div>
          <Link
            href="/san-pham"
            className="text-label-lg text-primary font-semibold hover:underline"
          >
            Xem toàn bộ Danh mục thiết bị →
          </Link>
        </div>

        {/* 1A. Direct Product Datasheets & Quick-Start Manuals */}
        {products.length === 0 ? (
          <div className="bg-surface border border-outline rounded-lg p-8 text-center text-body-md text-on-surface-subtle">
            Danh mục phiếu thông số kỹ thuật thiết bị đang được cập nhật. Quý khách có thể{" "}
            <Link href="/lien-he" className="text-primary underline font-medium">
              liên hệ kỹ sư SM-LAB
            </Link>{" "}
            để nhận tài liệu trực tiếp qua email.
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
          {products.map((p) => (
            <div
              key={p.id}
              className="bg-surface border border-outline rounded-lg p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-primary font-semibold">
                    {p.sku}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-success/15 text-on-success-container text-label-sm font-medium">
                    Xem &amp; Lưu PDF trực tiếp
                  </span>
                </div>
                <Link
                  href={`/san-pham/${p.slug}`}
                  className="font-title text-title-md text-on-surface hover:text-primary transition-colors"
                >
                  {p.name}
                </Link>
                <span className="text-label-md text-on-surface-muted">
                  Nhóm: {CATEGORY_LABELS[p.category] || p.category} · ĐVT: {p.unit}
                </span>
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-outline">
                <Link
                  href={`/tai-lieu-san-pham/${p.slug}?doc=datasheet`}
                  className="px-3 py-2 rounded bg-surface-canvas border border-outline hover:border-primary text-body-sm text-on-surface hover:text-primary flex items-center justify-between gap-2 transition-colors"
                >
                  <span className="inline-flex items-center gap-2 font-medium">
                    <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-sm">
                      description
                    </span>
                    Phiếu thông số kỹ thuật
                  </span>
                  <span className="text-label-sm text-primary font-semibold whitespace-nowrap">
                    Mở / Lưu PDF →
                  </span>
                </Link>

                <Link
                  href={`/tai-lieu-san-pham/${p.slug}?doc=manual`}
                  className="px-3 py-2 rounded bg-surface-canvas border border-outline hover:border-primary text-body-sm text-on-surface hover:text-primary flex items-center justify-between gap-2 transition-colors"
                >
                  <span className="inline-flex items-center gap-2 font-medium">
                    <span aria-hidden="true" className="material-symbols-outlined text-success text-title-sm">
                      fact_check
                    </span>
                    Hướng dẫn khởi động &amp; an toàn
                  </span>
                  <span className="text-label-sm text-primary font-semibold whitespace-nowrap">
                    Mở / Lưu PDF →
                  </span>
                </Link>
              </div>
            </div>
          ))}
        </div>
        )}

        {/* 1B. Direct-Read Technical Articles & Guides */}
        {articles.length > 0 && (
          <div className="flex flex-col gap-4 pt-2">
            <h3 className="font-title text-title-lg text-on-surface">
              Bài viết chuyên đề và hướng dẫn kỹ thuật đọc trực tuyến
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              {articles.map((r) => {
                const targetInterest = inferArticleInterest(r.category, r.slug);
                return (
                  <article
                    key={r.id}
                    className="bg-surface border border-outline rounded-lg p-6 flex flex-col justify-between gap-4"
                  >
                    <div className="flex flex-col gap-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-label-md text-on-surface-muted">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-surface-subtle text-on-surface-subtle">
                            {r.category}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-success/15 text-on-success-container text-label-sm font-medium">
                            Đọc &amp; In PDF trực tiếp
                          </span>
                        </div>
                        <span>
                          {formatDate(r.publishedAt)} · {r.readTimeMin} phút đọc
                        </span>
                      </div>
                      <h4 className="font-title text-title-lg text-on-surface">
                        <Link href={`/bai-viet/${r.slug}`} className="hover:text-primary hover:underline">
                          {r.title}
                        </Link>
                      </h4>
                      <p className="text-body-sm text-on-surface-subtle">{r.summary}</p>
                    </div>

                    <div className="pt-3 border-t border-outline flex flex-wrap items-center justify-between gap-3">
                      <Link
                        href={`/bai-viet/${r.slug}`}
                        className="inline-flex items-center gap-1.5 text-primary text-label-lg font-semibold hover:underline"
                      >
                        <span aria-hidden="true" className="material-symbols-outlined text-title-sm">menu_book</span>
                        Đọc bài viết &amp; Lưu PDF ngay →
                      </Link>
                      <Link
                        href={`/lien-he?interest=${targetInterest}&source=${encodeURIComponent("Yêu cầu bộ tài liệu mở rộng: " + r.title)}`}
                        className="inline-flex items-center gap-1 text-on-surface-subtle hover:text-primary text-label-md underline"
                      >
                        Nhận kèm file mẫu mở rộng
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* TIER 2 — REQUEST-REQUIRED IN-DEPTH PACKAGES */}
      </details>
      <details id="tai-lieu-theo-yeu-cau" className="scroll-mt-24">
        <summary className="cursor-pointer text-primary font-semibold py-4 border-t border-outline">Bộ tài liệu chuyên sâu theo yêu cầu</summary>
      <section

        className="scroll-mt-24 bg-surface border border-outline rounded-lg p-6 lg:p-8 flex flex-col gap-6"
      >
        <div className="border-b border-outline pb-4 flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-primary font-label text-label-sm font-semibold">
              NHÓM 2 · TÀI LIỆU CHUYÊN SÂU CẦN GỬI YÊU CẦU
            </span>
            <span className="text-label-md text-on-surface-muted">
              Đối chiếu đúng cấu hình &amp; gửi qua Email trong 1 – 2 ngày làm việc
            </span>
          </div>
          <h2 className="font-headline text-headline-md text-on-surface mt-1">
            Bộ giáo trình đầy đủ, mã nguồn mẫu, bản vẽ 3D STEP và hồ sơ mặt bằng phòng lab
          </h2>
          <p className="text-body-sm text-on-surface-subtle max-w-3xl">
            Các bộ hồ sơ dưới đây có dung lượng lớn hoặc phụ thuộc trực tiếp vào cấp đào tạo, diện tích phòng học và phiên bản bo mạch. Quý thầy cô và kỹ sư chỉ cần gửi yêu cầu ngắn gọn để nhận đúng bộ tài liệu tương thích.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          {REQUEST_ONLY_PACKAGES.map((pkg) => (
            <article
              key={pkg.code}
              className="bg-surface-canvas border border-outline rounded-lg p-6 flex flex-col justify-between gap-5"
            >
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-mono-sm text-primary font-semibold">
                      {pkg.code}
                    </span>
                    <span className="text-label-sm px-2 py-0.5 rounded bg-surface border border-outline text-on-surface-subtle">
                      {pkg.category}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-primary text-label-sm font-semibold">
                    Cần gửi yêu cầu
                  </span>
                </div>

                <h3 className="font-title text-title-lg text-on-surface">{pkg.title}</h3>
                <p className="text-body-sm text-on-surface-subtle">{pkg.description}</p>

                <div className="p-3 rounded bg-surface border border-outline flex flex-col gap-1.5 text-body-sm">
                  <p>
                    <strong className="text-on-surface">Thành phần &amp; định dạng:</strong>{" "}
                    <span className="text-on-surface-subtle">{pkg.formats}</span>
                  </p>
                  <p>
                    <strong className="text-on-surface">Dành cho:</strong>{" "}
                    <span className="text-on-surface-subtle">{pkg.audience}</span>
                  </p>
                  <p>
                    <strong className="text-on-surface">Lý do cấp qua tư vấn:</strong>{" "}
                    <span className="text-on-surface-subtle">{pkg.whyRequestNeeded}</span>
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-outline flex flex-wrap items-center justify-between gap-3">
                <span className="text-label-md text-on-surface-muted flex items-center gap-1">
                  <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-sm">
                    schedule
                  </span>
                  {pkg.deliverySla}
                </span>
                <Link
                  href={`/lien-he?interest=${pkg.interest}&source=${encodeURIComponent("Đăng ký nhận tài liệu: " + pkg.title)}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-md font-semibold transition-colors"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-title-sm">mail</span>
                  Yêu cầu gửi bộ tài liệu này
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      </details>
    </div>
  );
}

