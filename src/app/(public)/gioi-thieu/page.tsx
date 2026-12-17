import { companyPhoto } from "@/lib/product-thumbnail";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Giới thiệu Năng lực R&D, Xưởng Điện tử & Tạo mẫu In 3D",
  "Tìm hiểu đội ngũ kỹ sư đa lĩnh vực, xưởng chế tạo điện tử – In 3D tại Hòa Lạc, tiêu chuẩn an toàn học đường 5V–12V DC và hoạt động lắp đặt phòng STEM của SM-LAB.",
  "/gioi-thieu"
);
import React from "react";
import Link from "next/link";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-12 flex flex-col gap-12">
      {/* Intro + Team Photo */}
      <section className="bg-surface border border-outline rounded-lg p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <span className="font-label text-label-md text-primary-tech tracking-wide">
            Giới thiệu doanh nghiệp
          </span>
          <h1 className="font-headline text-headline-lg lg:text-display-lg text-on-surface">
            {settings.companyName} — Nghiên cứu và chế tạo thiết bị công nghệ
          </h1>
          <p className="text-body-lg text-on-surface-subtle">
            SM-LAB tập trung nghiên cứu, thiết kế và trực tiếp chế tạo thiết bị giáo dục STEM,
            hệ thống nhúng IoT, mô hình Robotics và gia công tạo mẫu công nghiệp 3D phục vụ nhà trường,
            viện nghiên cứu và doanh nghiệp tại Việt Nam.
          </p>
        </div>
        <div className="lg:col-span-5">
          <img
            src={companyPhoto(settings.teamPhotoUrl)} fetchPriority="high"
            alt="Đội ngũ kỹ sư nghiên cứu và phát triển tại SM-LAB"
            className="w-full aspect-[16/10] object-cover rounded-md border border-outline"
          />
        </div>
      </section>

      {/* Real Workshop, Team & Field Deployment Photos */}
      <section className="flex flex-col gap-6">
        <div>
          <h2 className="font-headline text-headline-md text-on-surface">
            Cơ sở vật chất, đội ngũ kỹ thuật và hoạt động triển khai
          </h2>
          <p className="text-body-md text-on-surface-subtle mt-1">
            Hình minh họa xưởng kỹ thuật, công việc đo kiểm điện tử và lắp đặt phòng học STEM.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          <div className="bg-surface border border-outline rounded-lg overflow-hidden flex flex-col">
            <img
              src={companyPhoto(settings.workshopPhotoUrl)} loading="lazy"
              alt="Xưởng điện tử và tạo mẫu in 3D"
              className="aspect-[16/10] w-full object-cover border-b border-outline"
            />
            <div className="p-5 flex flex-col gap-2">
              <h3 className="font-title text-title-md text-on-surface">Xưởng điện tử và tạo mẫu in 3D</h3>
              <p className="text-body-sm text-on-surface-subtle">
                Hệ thống máy in 3D FDM/SLA, trạm hàn sửa mạch, máy hiện sóng số và nguồn cấp lập trình phục vụ chế tạo nguyên mẫu và kiểm tra chất lượng trước bàn giao.
              </p>
            </div>
          </div>

          <div className="bg-surface border border-outline rounded-lg overflow-hidden flex flex-col">
            <img
              src={companyPhoto(settings.teamPhotoUrl)} loading="lazy"
              alt="Đội ngũ kỹ sư thiết kế phần cứng và phần mềm"
              className="aspect-[16/10] w-full object-cover border-b border-outline"
            />
            <div className="p-5 flex flex-col gap-2">
              <h3 className="font-title text-title-md text-on-surface">Đội ngũ kỹ sư đa lĩnh vực</h3>
              <p className="text-body-sm text-on-surface-subtle">
                Kết hợp kỹ sư mạch điện tử, lập trình nhúng, thiết kế cơ khí CAD và chuyên viên biên soạn tài liệu thực hành tiếng Việt sát chương trình giảng dạy.
              </p>
            </div>
          </div>

          <div className="bg-surface border border-outline rounded-lg overflow-hidden flex flex-col">
            <img
              src={companyPhoto(settings.deploymentPhotoUrl)} loading="lazy"
              alt="Lắp đặt thiết bị phòng STEM và hướng dẫn giáo viên"
              className="aspect-[16/10] w-full object-cover border-b border-outline"
            />
            <div className="p-5 flex flex-col gap-2">
              <h3 className="font-title text-title-md text-on-surface">Chuyển giao và tập huấn tại chỗ</h3>
              <p className="text-body-sm text-on-surface-subtle">
                Trực tiếp lắp đặt, cân chỉnh thiết bị tại phòng học và tổ chức buổi thực hành mẫu cùng giáo viên trước khi ký nghiệm thu đưa vào giảng dạy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Standards, Safety & Warranty Disclosure */}
      <section id="bao-hanh" className="bg-surface border border-outline rounded-lg p-4 sm:p-8 flex flex-col gap-6">
        <div className="border-b border-outline pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="font-label text-label-md text-primary-tech">
              Cam kết chất lượng minh bạch
            </span>
            <h2 className="font-headline text-headline-md text-on-surface mt-1">
              Tiêu chuẩn kỹ thuật, an toàn học đường và phạm vi bảo hành công bố
            </h2>
          </div>
          <Link
            href="/bao-hanh"
            className="text-label-lg text-primary font-semibold hover:underline sm:whitespace-nowrap"
          >
            Xem chính sách bảo hành →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-body-sm">
          <div className="bg-surface-canvas border border-outline rounded-md p-5 flex flex-col gap-2">
            <h3 className="font-title text-title-md text-on-surface">1. Tiêu chuẩn an toàn và đo kiểm</h3>
            <p className="text-on-surface-subtle">{settings.safetyStandardsSummary}</p>
            <p className="text-on-surface-muted pt-1">
              * Ghi chú minh bạch: SM-LAB công bố đúng tiêu chuẩn thiết kế kỹ thuật nội bộ và biên bản đo kiểm xuất xưởng thực tế của từng lô thiết bị.
            </p>
          </div>

          <div className="bg-surface-canvas border border-outline rounded-md p-5 flex flex-col gap-2">
            <h3 className="font-title text-title-md text-on-surface">2. Hạng mục và thời hạn bảo hành</h3>
            <p className="text-on-surface-subtle">{settings.warrantyPolicySummary}</p>
            <ul className="text-on-surface-subtle flex flex-col gap-1 pt-1">
              <li>• Bảo hành lỗi linh kiện điện tử &amp; bo mạch do nhà sản xuất.</li>
              <li>• Miễn phí cập nhật phần mềm điều khiển &amp; tài liệu hướng dẫn.</li>
              <li>• Tra cứu lịch sử thiết bị theo mã định danh trên tem bảo hành.</li>
            </ul>
          </div>

          <div className="bg-surface-canvas border border-outline rounded-md p-5 flex flex-col gap-2">
            <h3 className="font-title text-title-md text-on-surface">3. Trường hợp ngoài bảo hành</h3>
            <p className="text-on-surface-subtle">
              Áp dụng hỗ trợ sửa chữa, thay thế theo chi phí linh kiện thực tế đối với:
            </p>
            <ul className="text-on-surface-subtle flex flex-col gap-1 pt-1">
              <li>• Rơi vỡ, biến dạng cơ học hoặc tự ý can thiệp thay đổi mạch gốc.</li>
              <li>• Cấp sai nguồn điện vượt ngưỡng quy định (đấu trực tiếp 220V AC vào chân tín hiệu).</li>
              <li>• Ngấm nước, hóa chất ăn mòn hoặc vật tư tiêu hao tự nhiên (nhựa in, dây nối, pin).</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Official Contact Locations */}
      <section className="bg-surface border border-outline rounded-lg p-4 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2 max-w-2xl">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Địa điểm làm việc và kênh liên hệ chính thức
          </h2>
          <p className="text-body-sm text-on-surface-subtle">
            <strong className="text-on-surface">Văn phòng:</strong> {settings.officeAddress}
          </p>
          <p className="text-body-sm text-on-surface-subtle">
            <strong className="text-on-surface">Xưởng kỹ thuật:</strong> {settings.workshopAddress}
          </p>
          <p className="text-body-sm text-on-surface-subtle">
            <strong className="text-on-surface">Điện thoại:</strong>{" "}
            <span className="font-mono">{settings.hotline}</span> ·{" "}
            <strong className="text-on-surface">Email:</strong> {settings.email} ({settings.workingHours})
          </p>
        </div>
        <Link
          href="/lien-he?source=Đặt%20lịch%20tham%20quan%20xưởng%20%26%20tư%20vấn%20trực%20tiếp"
          className="px-5 py-3 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-lg font-semibold sm:whitespace-nowrap"
        >
          Đặt lịch tham quan và nhận báo giá
        </Link>
      </section>
    </div>
  );
}
