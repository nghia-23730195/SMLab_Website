import { JsonLd } from "@/components/JsonLd";
import { breadcrumbs } from "@/lib/structured-data";
import React from "react";
import Link from "next/link";
import { getSiteSettings } from "@/lib/site-settings";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Chính sách Bảo mật & Sử dụng Dữ liệu Khách hàng",
  "Quy định minh bạch về loại dữ liệu tiếp nhận qua biểu mẫu tư vấn – báo giá, mục đích sử dụng, cam kết không chia sẻ thương mại và quyền yêu cầu chỉnh sửa/xóa dữ liệu tại SM-LAB.",
  "/chinh-sach-du-lieu"
);

export const dynamic = "force-dynamic";

export default async function DataPrivacyPolicyPage() {
  const settings = await getSiteSettings();

  return (
    <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-10 flex flex-col gap-8">
      <JsonLd nodes={[breadcrumbs(["Chính sách bảo mật & sử dụng dữ liệu khách hàng","/chinh-sach-du-lieu"])]} />
      <nav
        aria-label="Đường dẫn"
        className="flex flex-wrap items-center gap-2 text-label-md text-on-surface-muted"
      >
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <span>/</span>
        <span className="text-on-surface font-medium">
          Chính sách bảo mật &amp; sử dụng dữ liệu khách hàng
        </span>
      </nav>

      {/* HERO */}
      <section className="bg-surface border border-outline rounded-lg p-6 lg:p-8 flex flex-col gap-3">
        <span className="font-label text-label-md text-primary-tech">
          Minh bạch dữ liệu liên hệ · smlabvn.com
        </span>
        <h1 className="font-headline text-headline-lg text-on-surface">
          Chính sách bảo mật và cách sử dụng dữ liệu khách gửi qua biểu mẫu
        </h1>
        <p className="text-body-md text-on-surface-subtle max-w-3xl">
          Tài liệu này giải thích rõ ràng SM-LAB thu thập những thông tin nào khi Quý khách gửi biểu mẫu tư vấn, yêu cầu báo giá hoặc đăng ký nhận tài liệu kỹ thuật, ai được phép tiếp cận và Quý khách kiểm soát dữ liệu của mình ra sao.
        </p>
      </section>

      {/* MAIN POLICY GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 flex flex-col gap-6">
          <section className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-3 text-body-sm">
            <h2 className="font-headline text-headline-sm text-on-surface">
              1. Dữ liệu nào được tiếp nhận khi bạn gửi biểu mẫu?
            </h2>
            <p className="text-on-surface-subtle">
              SM-LAB chỉ yêu cầu mức thông tin tối thiểu để có thể phản hồi đúng người và đúng bài toán kỹ thuật:
            </p>
            <ul className="list-disc pl-5 text-on-surface-subtle flex flex-col gap-1.5">
              <li>
                <strong className="text-on-surface">Thông tin bắt buộc ở lần liên hệ đầu:</strong> Họ và tên người liên hệ, Số điện thoại liên lạc.
              </li>
              <li>
                <strong className="text-on-surface">Thông tin tùy chọn (nếu Quý khách cung cấp):</strong> Tên trường học / đơn vị / doanh nghiệp, địa chỉ Email nhận báo giá hoặc tài liệu, khung ngân sách dự kiến, danh sách mã thiết bị đã chọn và ghi chú yêu cầu kỹ thuật.
              </li>
              <li>
                <strong className="text-on-surface">Lưu ý an toàn:</strong> Quý khách không nhập mật khẩu tài khoản, số thẻ/thông tin thanh toán hoặc dữ liệu cá nhân nhạy cảm của học sinh vào ô ghi chú tự do.
              </li>
            </ul>
          </section>

          <section className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-3 text-body-sm">
            <h2 className="font-headline text-headline-sm text-on-surface">
              2. SM-LAB sử dụng dữ liệu bạn gửi vào mục đích gì?
            </h2>
            <p className="text-on-surface-subtle">
              Thông tin từ biểu mẫu chỉ được sử dụng cho các nghiệp vụ trực tiếp phục vụ yêu cầu của chính Quý khách:
            </p>
            <ul className="list-disc pl-5 text-on-surface-subtle flex flex-col gap-1.5">
              <li>
                Kỹ sư hoặc chuyên viên tư vấn gọi điện xác nhận nhu cầu, quy mô phòng học hoặc thông số gia công trong khung giờ làm việc.
              </li>
              <li>
                Lập và gửi bảng báo giá, đề xuất cấu hình phòng Lab STEM hoặc gửi liên kết tải bộ giáo trình, mã nguồn, bản vẽ 3D STEP theo đúng đề nghị.
              </li>
              <li>
                Tra cứu và đối chiếu lịch sử tiếp nhận khi Quý khách liên hệ lại để điều chỉnh cấu hình, đặt hàng hoặc yêu cầu hỗ trợ kỹ thuật – bảo hành.
              </li>
            </ul>
          </section>

          <section className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-3 text-body-sm">
            <h2 className="font-headline text-headline-sm text-on-surface">
              3. Cam kết không chia sẻ thương mại và bảo vệ nội bộ
            </h2>
            <ul className="list-disc pl-5 text-on-surface-subtle flex flex-col gap-1.5">
              <li>
                <strong className="text-on-surface">Không bán hoặc cho thuê dữ liệu:</strong> SM-LAB tuyệt đối không bán, trao đổi hoặc chia sẻ số điện thoại, email và thông tin dự án của khách hàng cho bên thứ ba phục vụ quảng cáo hay tiếp thị ngoài ý muốn.
              </li>
              <li>
                <strong className="text-on-surface">Kiểm soát truy cập nội bộ:</strong> Yêu cầu gửi lên được gán mã định danh (<span className="font-mono">LD-YYYY-XXX</span>) và chỉ những nhân sự phụ trách tư vấn kỹ thuật, báo giá hoặc chăm sóc bảo hành được phân quyền mới có thể truy cập để xử lý.
              </li>
              <li>
                <strong className="text-on-surface">Bảo mật hồ sơ thiết kế riêng:</strong> Bản vẽ cơ khí CAD/STEP và thông số mạch R&amp;D do doanh nghiệp cung cấp chỉ dùng để đánh giá kỹ thuật và gia công tại xưởng SM-LAB.
              </li>
            </ul>
          </section>

          <section className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-3 text-body-sm">
            <h2 className="font-headline text-headline-sm text-on-surface">
              4. Dữ liệu lưu tạm trên trình duyệt và thống kê vận hành ẩn danh
            </h2>
            <ul className="list-disc pl-5 text-on-surface-subtle flex flex-col gap-1.5">
              <li>
                <strong className="text-on-surface">Danh sách thiết bị báo giá (<span className="font-mono">localStorage</span>):</strong> Các mã sản phẩm bạn bấm <em>&ldquo;Thêm vào danh sách báo giá&rdquo;</em> được lưu cục bộ ngay trên trình duyệt của bạn để không bị mất khi chuyển trang. Dữ liệu này chưa được gửi về máy chủ cho tới khi bạn chủ động bấm nút gửi biểu mẫu, và bạn có thể xóa bất cứ lúc nào bằng nút <strong>&ldquo;Xóa hết&rdquo;</strong>.
              </li>
              <li>
                <strong className="text-on-surface">Gợi ý nhu cầu &amp; nguồn truy cập trong phiên (<span className="font-mono">sessionStorage</span>):</strong> Lưu tạm nhóm nội dung vừa xem và nguồn dẫn vào trang trong phiên hiện tại (như tham số chiến dịch <span className="font-mono">utm_source</span> hoặc trang đích đầu tiên, tự xóa khi đóng tab) nhằm chọn sẵn đúng nhóm câu hỏi và ghi nhận kênh tiếp nhận khi bạn chủ động gửi biểu mẫu.
              </li>
              <li>
                <strong className="text-on-surface">Đếm lượt phễu chuyển đổi không định danh:</strong> Website chỉ ghi nhận số đếm tổng hợp 4 bước phễu (xem sản phẩm, thêm báo giá, bắt đầu điền form và gửi thành công) mà không gắn với họ tên, số điện thoại, email hay cookie theo dõi cá nhân.
              </li>
            </ul>
          </section>
        </div>

        {/* RIGHT SIDEBAR — DATA RIGHTS & CONTACT */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <section className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-3 text-body-sm">
            <div className="flex items-center gap-2 text-primary border-b border-outline pb-2.5">
              <span aria-hidden="true" className="material-symbols-outlined text-headline-sm">manage_accounts</span>
              <h2 className="font-title text-title-md text-on-surface">
                5. Quyền kiểm tra, chỉnh sửa và xóa dữ liệu
              </h2>
            </div>
            <p className="text-on-surface-subtle">
              Quý khách có toàn quyền đề nghị tra cứu lại nội dung đã gửi, cập nhật thông tin người phụ trách hoặc yêu cầu xóa bản ghi liên hệ khỏi hệ thống tiếp nhận của SM-LAB.
            </p>
            <div className="p-3.5 rounded bg-surface-canvas border border-outline flex flex-col gap-1.5">
              <p>
                <strong className="text-on-surface">Cách gửi đề nghị:</strong> Gửi email tới{" "}
                <a
                  href={`mailto:${settings.email}`}
                  className="text-primary font-medium underline"
                >
                  {settings.email}
                </a>{" "}
                hoặc gọi <strong className="font-mono">{settings.hotline}</strong> kèm mã yêu cầu (<span className="font-mono">LD-YYYY-XXX</span>) hoặc số điện thoại đã đăng ký.
              </p>
              <p className="text-on-surface-muted">
                <strong className="text-on-surface">Thời gian xử lý:</strong> Bộ phận phụ trách xác minh chính chủ và phản hồi kết quả trong <strong>1 – 2 ngày làm việc</strong>.
              </p>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <Link
                href="/lien-he"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-md font-semibold transition-colors"
              >
                Quay lại Biểu mẫu Tư vấn &amp; Báo giá
              </Link>
              <Link
                href="/bao-hanh"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded border border-outline-strong bg-surface-canvas text-on-surface hover:border-primary hover:text-primary font-label text-label-md font-medium transition-colors"
              >
                Xem Chính sách Bảo hành Thiết bị
              </Link>
            </div>
          </section>

          <section className="bg-surface-canvas border border-outline rounded-lg p-5 flex flex-col gap-2 text-body-sm text-on-surface-subtle">
            <h3 className="font-title text-title-sm text-on-surface">Đơn vị quản lý thông tin</h3>
            <p>
              <strong className="text-on-surface">{settings.companyName}</strong> ({settings.domain})
            </p>
            <p>
              <strong className="text-on-surface">Văn phòng:</strong> {settings.officeAddress}
            </p>
            <p>
              <strong className="text-on-surface">Xưởng kỹ thuật:</strong> {settings.workshopAddress}
            </p>
            <p>
              <strong className="text-on-surface">Giờ làm việc:</strong> {settings.workingHours}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
