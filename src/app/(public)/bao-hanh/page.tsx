import { JsonLd } from "@/components/JsonLd";
import { breadcrumbs } from "@/lib/structured-data";
import React from "react";
import Link from "next/link";
import { getSiteSettings } from "@/lib/site-settings";
import { pageMetadata } from "@/lib/seo";
import { ViewContextTracker } from "@/components/ViewContextTracker";

export const metadata = pageMetadata(
  "Chính sách Bảo hành & Hỗ trợ Kỹ thuật",
  "Tra cứu thông tin bảo hành, phạm vi áp dụng, trường hợp ngoài bảo hành, quy trình xử lý 4 bước và kênh tiếp nhận chính thức tại SM-LAB.",
  "/bao-hanh"
);

export const dynamic = "force-dynamic";

const WARRANTY_TIERS = [
  {
    group: "Thiết bị Phòng Lab, Bộ thu thập dữ liệu & Bo mạch Điều khiển Trung tâm",
    examples: "Bộ cảm biến số SM-PhyLab, Khung & hộp điều khiển Robot SML-Arm6, Gateway IoT SML-GW400",
    duration: "24 tháng",
    method: "Sửa chữa hoặc đổi mô-đun bo mạch tương đương tại xưởng SM-LAB",
  },
  {
    group: "Bộ KIT Thực hành STEM, Đầu dò Cảm biến Rời & Cơ cấu Truyền động",
    examples: "Xe tự hành SML-Rover, Đầu dò lực/nhiệt/điện, Động cơ bước/servo, Bộ nguồn DC",
    duration: "12 tháng",
    method: "Kiểm tra, hiệu chuẩn lại hoặc thay thế linh kiện/đầu dò chính hãng",
  },
  {
    group: "Chi tiết Gia công In 3D Kỹ thuật & Vỏ Cơ khí Chế tạo Theo File",
    examples: "Vỏ hộp nhựa kỹ thuật PLA+/PETG/ABS/PA-CF, đồ gá kiểm tra, chi tiết SLA Resin",
    duration: "07 ngày nghiệm thu",
    method: "Gia công bù miễn phí nếu sai lệch kích thước lắp ghép hoặc khuyết tật lớp in so với bản vẽ chốt",
  },
  {
    group: "Phần mềm Điều khiển, Giao diện Web Đo lường & Tài liệu Hướng dẫn",
    examples: "Firmware tiêu chuẩn, Phần mềm vẽ đồ thị SM-PhyLab, Thư viện SDK Python/ROS2 mẫu",
    duration: "Trọn vòng đời",
    method: "Cập nhật bản vá lỗi kỹ thuật và hỗ trợ hướng dẫn cài đặt từ xa miễn phí",
  },
];

const WARRANTY_STEPS = [
  {
    step: "01",
    title: "Gửi thông tin và chẩn đoán kỹ thuật từ xa",
    sla: "Phản hồi trong 1 ngày làm việc",
    desc: "Khách hàng cung cấp mã thiết bị (SKU/Serial trên tem bảo hành), mã đơn hàng/biên bản bàn giao kèm ảnh hoặc video ngắn mô tả hiện tượng. Kỹ sư hướng dẫn kiểm tra nhanh cấu hình và nguồn cấp từ xa.",
  },
  {
    step: "02",
    title: "Tiếp nhận thiết bị về xưởng kỹ thuật SM-LAB",
    sla: "Xác nhận ngay khi nhận máy",
    desc: "Nếu cần kiểm tra phần cứng chuyên sâu, Quý khách gửi thiết bị trực tiếp hoặc qua chuyển phát về Xưởng kỹ thuật Hòa Lạc theo hướng dẫn đóng gói chống sốc của kỹ thuật viên.",
  },
  {
    step: "03",
    title: "Đo kiểm chuyên sâu và thông báo phương án xử lý",
    sla: "1 – 2 ngày làm việc kể từ khi nhận thiết bị",
    desc: "Kỹ sư đo kiểm thông mạch, xác nhận thiết bị thuộc diện bảo hành miễn phí hay ngoài phạm vi bảo hành. Trường hợp có chi phí linh kiện thay thế, SM-LAB báo giá rõ ràng và chỉ thực hiện khi khách hàng đồng ý.",
  },
  {
    step: "04",
    title: "Sửa chữa, hiệu chuẩn lại và bàn giao",
    sla: "3 – 7 ngày làm việc",
    desc: "Sau khi khắc phục và chạy thử tải ổn định, thiết bị được dán tem xác nhận đo kiểm, cập nhật lịch sử kỹ thuật và bàn giao lại cho đơn vị sử dụng.",
  },
];

export default async function WarrantyPolicyPage() {
  const settings = await getSiteSettings();

  return (
    <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-10 flex flex-col gap-10">
      <ViewContextTracker
        interestType="SERVICE"
        label="Chính sách Bảo hành & Hỗ trợ Kỹ thuật SM-LAB"
      />

      <JsonLd nodes={[breadcrumbs(["Chính sách bảo hành & hỗ trợ kỹ thuật","/bao-hanh"])]} />
      <nav
        aria-label="Đường dẫn"
        className="flex flex-wrap items-center gap-2 text-label-md text-on-surface-muted"
      >
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <span>/</span>
        <span className="text-on-surface font-medium">Chính sách bảo hành &amp; hỗ trợ kỹ thuật</span>
      </nav>

      {/* HERO */}
      <section className="bg-surface border border-outline rounded-lg p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 flex flex-col gap-3">
          <span className="font-label text-label-md text-primary-tech">
            Chính sách hậu mãi chính thức · smlabvn.com
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Chính sách bảo hành và hỗ trợ kỹ thuật thiết bị SM-LAB
          </h1>
          <p className="text-body-md text-on-surface-subtle">
            Vui lòng đối chiếu báo giá hoặc hợp đồng để biết thời hạn bảo hành áp dụng cho thiết bị của bạn.
          </p>
          <p className="text-body-sm text-on-surface-muted">
            Thời hạn và phạm vi bảo hành cụ thể của từng lô thiết bị được ghi nhận minh bạch trên{" "}
            <strong className="text-on-surface">Báo giá, Hợp đồng, Biên bản bàn giao nghiệm thu</strong> và quản lý theo{" "}
            <strong className="text-on-surface">mã định danh trên tem bảo hành</strong> dán tại thân máy.
          </p>
        </div>

        <div className="lg:col-span-4 bg-surface-canvas border border-outline rounded-lg p-5 flex flex-col gap-3 text-body-sm">
          <div className="flex items-center gap-2 text-primary">
            <span aria-hidden="true" className="material-symbols-outlined text-headline-sm">support_agent</span>
            <h2 className="font-title text-title-md text-on-surface">Kênh tiếp nhận bảo hành</h2>
          </div>
          <p className="text-on-surface-subtle">
            <strong className="text-on-surface">Hotline kỹ thuật:</strong>{" "}
            <a
              href={`tel:${settings.hotline.replace(/[^+\d]/g, "")}`}
              className="font-mono text-primary font-semibold hover:underline"
            >
              {settings.hotline}
            </a>
          </p>
          <p className="text-on-surface-subtle">
            <strong className="text-on-surface">Email kỹ thuật:</strong>{" "}
            <a
              href={`mailto:${settings.supportEmail}`}
              className="text-primary font-medium hover:underline"
            >
              {settings.supportEmail}
            </a>
          </p>
          <p className="text-on-surface-subtle">
            <strong className="text-on-surface">Khung giờ tiếp nhận:</strong> {settings.workingHours}
          </p>
          <Link
            href="/lien-he?interest=SERVICE&source=Yêu%20cầu%20bảo%20hành%20%26%20hỗ%20trợ%20kỹ%20thuật"
            className="mt-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-md font-semibold transition-colors"
          >
            Gửi yêu cầu bảo hành trực tuyến
            <span aria-hidden="true" className="material-symbols-outlined text-title-sm">arrow_forward</span>
          </Link>
        </div>
      </section>

      {/* SECTION 1 — WARRANTY DURATION TABLE BY PRODUCT GROUP */}
      <section className="bg-surface border border-outline rounded-lg p-6 lg:p-8 flex flex-col gap-5">
        <div>
          <span className="font-label text-label-md text-primary-tech">
            1. thông tin tham khảo
          </span>
          <h2 className="font-headline text-headline-md text-on-surface mt-1">
            Bảo hành theo hạng mục
          </h2>
        </div>

        <div className="overflow-x-auto border border-outline rounded-md">
          <table className="w-full text-left border-collapse text-body-sm">
            <thead>
              <tr className="bg-surface-canvas border-b border-outline text-on-surface">
                <th className="p-3.5 font-title text-title-sm">Nhóm thiết bị / hạng mục</th>
                <th className="p-3.5 font-title text-title-sm">Sản phẩm tiêu biểu</th>
                <th className="p-3.5 font-title text-title-sm whitespace-nowrap">Thời hạn tham khảo</th>
                <th className="p-3.5 font-title text-title-sm">Hình thức thực hiện</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {WARRANTY_TIERS.map((tier) => (
                <tr key={tier.group} className="hover:bg-surface-canvas/60">
                  <td className="p-3.5 font-medium text-on-surface">{tier.group}</td>
                  <td className="p-3.5 text-on-surface-subtle">{tier.examples}</td>
                  <td className="p-3.5 whitespace-nowrap">
                    <span className="px-2.5 py-0.5 rounded bg-primary-container text-primary font-mono text-mono-sm font-semibold">
                      {tier.duration}
                    </span>
                  </td>
                  <td className="p-3.5 text-on-surface-subtle">{tier.method}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 2 — COVERED VS OUT-OF-WARRANTY */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        <div className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2.5 text-success border-b border-outline pb-3">
            <span aria-hidden="true" className="material-symbols-outlined text-headline-sm">verified_user</span>
            <h2 className="font-headline text-headline-sm text-on-surface">
              2. Điều kiện và hạng mục bảo hành miễn phí
            </h2>
          </div>
          <ul className="flex flex-col gap-2.5 text-body-sm text-on-surface-subtle">
            <li className="flex items-start gap-2">
              <span aria-hidden="true" className="material-symbols-outlined text-success text-title-sm shrink-0 mt-0.5">
                check_circle
              </span>
              <span>
                Thiết bị còn trong thời hạn bảo hành tính từ ngày ký biên bản bàn giao nghiệm thu hoặc phiếu xuất kho.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden="true" className="material-symbols-outlined text-success text-title-sm shrink-0 mt-0.5">
                check_circle
              </span>
              <span>
                Hư hỏng xác định do lỗi linh kiện điện tử, lỗi hàn lắp bo mạch, lỗi cổng giao tiếp hoặc lỗi kết cấu cơ khí từ phía nhà sản xuất.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden="true" className="material-symbols-outlined text-success text-title-sm shrink-0 mt-0.5">
                check_circle
              </span>
              <span>
                Đầu dò cảm biến có độ sai lệch vượt ngưỡng thông số kỹ thuật công bố dù vận hành đúng quy trình hướng dẫn và dải đo cho phép.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden="true" className="material-symbols-outlined text-success text-title-sm shrink-0 mt-0.5">
                check_circle
              </span>
              <span>
                Tem mã định danh bảo hành của SM-LAB còn đối chiếu được và bo mạch trung tâm chưa bị tự ý tháo gỡ, câu dây sửa đổi mạch gốc.
              </span>
            </li>
          </ul>
        </div>

        <div className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2.5 text-warning border-b border-outline pb-3">
            <span aria-hidden="true" className="material-symbols-outlined text-headline-sm">build</span>
            <h2 className="font-headline text-headline-sm text-on-surface">
              3. Trường hợp ngoài bảo hành (hỗ trợ sửa chữa tính phí linh kiện)
            </h2>
          </div>
          <ul className="flex flex-col gap-2.5 text-body-sm text-on-surface-subtle">
            <li className="flex items-start gap-2">
              <span aria-hidden="true" className="material-symbols-outlined text-warning text-title-sm shrink-0 mt-0.5">
                info
              </span>
              <span>
                <strong>Cấp sai nguồn điện quy định:</strong> Đấu nối trực tiếp nguồn điện xoay chiều 220V AC hoặc nguồn vượt quá ngưỡng cho phép vào các chân tín hiệu thực hành hạ áp (5V – 12V DC).
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden="true" className="material-symbols-outlined text-warning text-title-sm shrink-0 mt-0.5">
                info
              </span>
              <span>
                <strong>Tác động cơ học &amp; môi trường:</strong> Rơi vỡ, nứt gãy cơ khí do va đập, quá tải trọng định mức cánh tay robot, ngấm nước, hóa chất ăn mòn hoặc cháy nổ do chập điện lưới bên ngoài.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden="true" className="material-symbols-outlined text-warning text-title-sm shrink-0 mt-0.5">
                info
              </span>
              <span>
                <strong>Vật tư tiêu hao tự nhiên trong thực hành:</strong> Cuộn sợi nhựa in 3D, dây cắm breadboard rời, linh kiện điện tử rời dùng để học sinh tập hàn, pin tiêu hao theo chu kỳ sạc.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-sm shrink-0 mt-0.5">
                handyman
              </span>
              <span className="text-on-surface">
                <strong>Cam kết đồng hành:</strong> Với mọi trường hợp ngoài bảo hành hoặc hết hạn bảo hành, SM-LAB vẫn tiếp nhận kiểm tra miễn phí và cung cấp linh kiện thay thế theo chi phí vật tư thực tế tại xưởng Hà Nội.
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* SECTION 3 — 4-STEP HANDLING PROCESS & SLA */}
      <section className="bg-surface border border-outline rounded-lg p-6 lg:p-8 flex flex-col gap-6">
        <div>
          <span className="font-label text-label-md text-primary-tech">
            4. quy trình &amp; thời gian xử lý
          </span>
          <h2 className="font-headline text-headline-md text-on-surface mt-1">
            Quy trình tiếp nhận bảo hành 4 bước rõ ràng
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {WARRANTY_STEPS.map((s) => (
            <div
              key={s.step}
              className="bg-surface-canvas border border-outline rounded-md p-5 flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm font-semibold px-2 py-0.5 rounded bg-primary text-on-primary">
                  BƯỚC {s.step}
                </span>
                <span className="text-label-sm text-primary font-semibold">{s.sla}</span>
              </div>
              <h3 className="font-title text-title-sm text-on-surface">{s.title}</h3>
              <p className="text-body-sm text-on-surface-subtle">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4 — CHECKLIST BEFORE SENDING & WORKSHOP RECEIVING ADDRESS */}
      <section className="bg-surface border border-outline rounded-lg p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Thông tin quý khách cần chuẩn bị khi liên hệ bảo hành
          </h2>
          <ul className="list-disc pl-5 text-body-sm text-on-surface-subtle flex flex-col gap-1.5">
            <li>
              <strong>Mã sản phẩm (SKU) hoặc số Serial</strong> in trên tem định danh dán ở mặt dưới/mặt sau thiết bị (hoặc mã hợp đồng, biên bản bàn giao).
            </li>
            <li>
              <strong>Mô tả ngắn hiện tượng</strong> (ví dụ: đèn nguồn không sáng, máy tính không nhận cổng USB, cảm biến lực báo lệch điểm 0) kèm ảnh chụp/video ngắn nếu có.
            </li>
            <li>
              <strong>Thông tin người phụ trách &amp; địa chỉ nhận lại thiết bị</strong> của nhà trường hoặc doanh nghiệp.
            </li>
          </ul>
          <p className="text-body-sm text-on-surface-muted pt-1">
            * Lưu ý: Quý khách vui lòng liên hệ kỹ thuật viên trước khi gửi chuyển phát thiết bị để tránh gửi nhầm các lỗi cấu hình phần mềm có thể xử lý ngay từ xa trong vài phút.
          </p>
        </div>

        <div className="lg:col-span-5 bg-surface-canvas border border-outline rounded-lg p-5 flex flex-col gap-2.5 text-body-sm">
          <h3 className="font-title text-title-sm text-on-surface">
            Địa điểm tiếp nhận kiểm tra và bảo hành kỹ thuật
          </h3>
          <p className="text-on-surface-subtle">
            <strong className="text-on-surface">Xưởng kỹ thuật SM-LAB:</strong>{" "}
            {settings.workshopAddress}
          </p>
          <p className="text-on-surface-subtle">
            <strong className="text-on-surface">Văn phòng giao dịch:</strong>{" "}
            {settings.officeAddress}
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/lien-he?interest=SERVICE&source=Yêu%20cầu%20bảo%20hành%20%26%20hỗ%20trợ%20kỹ%20thuật"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-md font-semibold"
            >
              Tạo yêu cầu hỗ trợ kỹ thuật
            </Link>
            <Link
              href="/tai-nguyen#tai-lieu-truc-tiep"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-outline-strong bg-surface text-on-surface hover:border-primary hover:text-primary font-label text-label-md font-medium"
            >
              Tra cứu hướng dẫn vận hành
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
