import { companyPhoto } from "@/lib/product-thumbnail";
import { pageMetadata } from "@/lib/seo";
import { StemConsultation } from "@/components/StemConsultation";
import React from "react";
import Link from "next/link";
import { getSiteSettings } from "@/lib/site-settings";
import { ViewContextTracker } from "@/components/ViewContextTracker";
import type { InterestTypeKey } from "@/components/ViewContextTracker";

export const metadata = pageMetadata(
  "Dịch vụ kỹ thuật — Thiết kế Điện tử, In 3D & Phòng Lab STEM",
  "Chi tiết đầu ra bàn giao, quy trình thực hiện, thời gian dự kiến và dự án tham khảo cho từng dịch vụ kỹ thuật tại SM-LAB.",
  "/dich-vu"
);

export const dynamic = "force-dynamic";

interface ServiceSpec {
  icon: string;
  code: string;
  badge: string;
  title: string;
  audience: string;
  desc: string;
  interest: InterestTypeKey;
  deliverables: string[];
  processSteps: string[];
  timeline: {
    quoteSla: string;
    executionTime: string;
    note: string;
  };
  proofProject: {
    title: string;
    segment: string;
    outcome: string;
    href: string;
    linkLabel: string;
  };
}

const SERVICES: ServiceSpec[] = [
  {
    icon: "developer_board",
    code: "DV-RD-01",
    badge: "Thiết kế & Chế tạo Điện tử",
    title: "Nghiên cứu R&D, thiết kế mạch điện tử và hệ thống nhúng",
    audience: "Doanh nghiệp sản xuất, đơn vị tích hợp tự động hóa & đề tài nghiên cứu ứng dụng",
    desc: "Phát triển trọn gói phần cứng điện tử từ bài toán kỹ thuật ban đầu đến nguyên mẫu hoạt động ổn định trong môi trường thực tế, sẵn sàng chuyển sang sản xuất lô nhỏ.",
    interest: "CUSTOM_RD",
    deliverables: [
      "Hồ sơ thiết kế phần cứng: sơ đồ nguyên lý, bản vẽ mạch in nhiều lớp (Gerber) & danh mục linh kiện (cha/thay thế)",
      "Nguyên mẫu phần cứng đã hàn lắp hoàn chỉnh kèm biên bản đo kiểm thông mạch & chạy thử tải (burn-in)",
      "Mã nguồn điều khiển nhúng (C/C++, MicroPython hoặc RTOS) kèm tài liệu giao thức truyền thông (Modbus, MQTT, USB/BLE)",
    ],
    processSteps: [
      "Tiếp nhận bài toán, thông số đầu vào/đầu ra, điều kiện môi trường lắp đặt và tiêu chuẩn nguồn cấp.",
      "Thiết kế sơ đồ khối, vẽ nguyên lý – bố trí mạch in chống nhiễu và lập trình firmware điều khiển cốt lõi.",
      "Gia công bo mạch mẫu, hàn lắp linh kiện tại xưởng, đo kiểm tín hiệu trên máy hiện sóng và thử tải liên tục 48 giờ.",
      "Nghiệm thu nguyên mẫu cùng khách hàng, tinh chỉnh lần cuối và bàn giao hồ sơ kỹ thuật sản xuất.",
    ],
    timeline: {
      quoteSla: "Đánh giá đề bài & gửi phương án kỹ thuật trong 2 – 5 ngày làm việc",
      executionTime: "2 – 5 tuần cho nguyên mẫu vòng đầu tiên",
      note: "Phụ thuộc số lớp bo mạch, chuẩn giao tiếp công nghiệp và yêu cầu thiết kế vỏ cơ khí đi kèm.",
    },
    proofProject: {
      title: "Thiết kế thiết bị thu thập dữ liệu IoT RS485/LoRaWAN và lô thử nghiệm công nghiệp",
      segment: "Doanh nghiệp tự động hóa tại khu CNC Hòa Lạc",
      outcome:
        "Thiết kế mạch cách ly quang chống nhiễu công nghiệp, lắp ráp hoàn thiện và chạy thử tải 48 giờ từng thiết bị, bàn giao đúng tiến độ thử nghiệm nhà máy.",
      href: "/bai-viet/ho-so-du-an-thiet-ke-mach-va-in-3d-lo-thu-nghiem-cong-nghiep",
      linkLabel: "Xem hồ sơ dự án tham khảo →",
    },
  },
  {
    icon: "view_in_ar",
    code: "DV-3D-02",
    badge: "Cơ khí CAD & Gia công Tạo mẫu",
    title: "Thiết kế cơ khí CAD và gia công in 3D kỹ thuật",
    audience: "Nhóm phát triển sản phẩm, phòng thí nghiệm đại học & xưởng bảo trì thiết bị",
    desc: "Dựng mô hình 3D chuẩn lắp ghép và trực tiếp gia công trên hệ thống máy in FDM kỹ thuật / SLA Resin tại xưởng SM-LAB cho vỏ thiết bị, đồ gá kiểm tra và phụ tùng cơ điện tử.",
    interest: "SERVICE",
    deliverables: [
      "Tệp thiết kế 3D chuẩn kỹ thuật (.STEP / .STL) đã tối ưu hướng chịu lực, độ dày vách và khe hở lắp ghép",
      "Chi tiết thực tế in bằng vật liệu PLA+, PETG chịu nhiệt, ABS, PA-CF (nhựa pha sợi carbon) hoặc SLA Resin độ mịn cao",
      "Xử lý hậu kỳ hoàn thiện (làm sạch gờ đỡ, đóng sẵn tán ren đồng M2.5/M3/M4) & đối chiếu các kích thước lắp ghép chính",
    ],
    processSteps: [
      "Tiếp nhận file 3D có sẵn (.STEP/.STL) hoặc bản vẽ phác thảo, bo mạch/mẫu vật lý cần dựng lại vỏ cơ khí.",
      "Kiểm tra khả năng gia công, tư vấn chọn vật liệu – độ đặc ruột in phù hợp môi trường nhiệt/lực và chốt báo giá.",
      "Gia công trên máy in FDM/SLA tại xưởng Hòa Lạc, xử lý bề mặt, ép tán ren đồng và lắp thử khớp nối.",
      "Đo kiểm kích thước bao/lỗ bắt vít bằng thước cặp điện tử, đóng gói chống va đập và bàn giao.",
    ],
    timeline: {
      quoteSla: "Rà soát file 3D & gửi báo giá chi tiết trong 1 – 2 ngày làm việc",
      executionTime: "1 – 3 ngày làm việc (có sẵn file 3D) · 3 – 7 ngày làm việc (vẽ CAD mới / lô 20–100 chi tiết)",
      note: "Giúp kiểm chứng thiết kế vỏ và triển khai lô thử nghiệm nhanh mà chưa tốn chi phí mở khuôn ép nhựa.",
    },
    proofProject: {
      title: "Gia công lô vỏ hộp kỹ thuật PETG/PA-CF gắn thanh DIN 35mm tủ điện",
      segment: "Dự án thiết bị giám sát hiện trường công nghiệp",
      outcome:
        "Chế tạo đồng bộ lô vỏ hộp chịu nhiệt chuẩn kích thước công nghiệp gắn thanh DIN-Rail, khớp chính xác cầu đấu RS485 và ăng-ten trước khi đầu tư khuôn.",
      href: "/bai-viet/ho-so-du-an-thiet-ke-mach-va-in-3d-lo-thu-nghiem-cong-nghiep",
      linkLabel: "Xem hồ sơ dự án tham khảo →",
    },
  },
  {
    icon: "school",
    code: "DV-LAB-03",
    badge: "Hạ tầng Thực hành Giáo dục",
    title: "Tư vấn, trang bị và tập huấn phòng lab STEM / makerspace",
    audience: "Trường Tiểu học, THCS, THPT, Trung tâm STEM & Khoa Kỹ thuật Đại học",
    desc: "Triển khai đồng bộ không gian thực hành từ khảo sát phòng học, trang bị thiết bị điện áp thấp an toàn (5V–12V DC), giáo trình tiếng Việt đến tập huấn giáo viên đứng lớp.",
    interest: "SOLUTION",
    deliverables: [
      "Phương án bố trí mặt bằng bàn thực hành, tủ bảo quản học cụ và sơ đồ cấp nguồn hạ áp an toàn học đường",
      "Hệ thống bộ KIT IoT, Robotics, thiết bị thí nghiệm Vật lý cảm biến số đồng bộ kèm tem mã định danh từng máy",
      "Bộ giáo trình giảng dạy tiếng Việt + phiếu thực hành học sinh + buổi tập huấn trực tiếp cùng tổ giáo viên bộ môn",
    ],
    processSteps: [
      "Khảo sát diện tích phòng học hiện hữu, quy mô sĩ số/ca thực hành, cấp đào tạo và khung ngân sách của đơn vị.",
      "Xây dựng đề xuất danh mục thiết bị theo lộ trình môn học, bản vẽ bố trí không gian và dự toán chi tiết từng hạng mục.",
      "Lắp ráp, hiệu chuẩn đồng bộ lô thiết bị tại xưởng SM-LAB, vận chuyển lắp đặt và kiểm tra an toàn điện tận trường.",
      "Tổ chức tập huấn giáo viên vận hành bài thực hành mẫu, ký biên bản nghiệm thu và xác nhận điều kiện bảo hành theo hợp đồng.",
    ],
    timeline: {
      quoteSla: "Khảo sát sơ bộ & gửi đề xuất cấu hình trong 2 – 4 ngày làm việc",
      executionTime: "2 – 4 tuần từ khi chốt cấu hình đến khi bàn giao & tập huấn xong",
      note: "Tiến độ được sắp xếp linh hoạt theo lịch năm học hoặc mốc khai giảng của nhà trường.",
    },
    proofProject: {
      title: "Triển khai phòng thực hành STEM vật lý cảm biến số và IoT cho khối THPT",
      segment: "Trường THPT công lập tại Hà Nội",
      outcome:
        "Đồng bộ thiết bị SM-PhyLab và KIT IoT ESP32-S3 nguồn 5V–12V DC an toàn, giáo trình 24 chủ đề GDPT 2018 và 2 buổi tập huấn giúp giáo viên chủ động giảng dạy ngay.",
      href: "/bai-viet/ho-so-du-an-phong-thuc-hanh-stem-vat-ly-iot-thpt",
      linkLabel: "Xem hồ sơ dự án tham khảo →",
    },
  },
  {
    icon: "build_circle",
    code: "DV-MNT-04",
    badge: "Vận hành, Hiệu chuẩn & Hậu mãi",
    title: "Cho thuê thiết bị theo học kỳ, hiệu chuẩn và bảo trì kỹ thuật",
    audience: "Trung tâm đào tạo, sự kiện thi đấu Robotics & các phòng Lab đang vận hành thiết bị",
    desc: "Cung cấp gói thuê thiết bị thực hành lưu động tối ưu chi phí đầu tư ban đầu, đồng thời thực hiện hiệu chuẩn định kỳ cảm biến và bảo trì – thay thế linh kiện chính hãng.",
    interest: "SERVICE",
    deliverables: [
      "Tổ hợp bộ KIT / Robot thực hành lưu động đóng hộp chống sốc, đã kiểm tra 100% chức năng kèm vật tư dự phòng (với gói thuê)",
      "Biên bản kiểm tra độ trôi, hiệu chuẩn điểm không (Zero) và xác nhận sai số đầu dò cảm biến theo ngưỡng công bố",
      "Phiếu nghiệm thu bảo trì / thay thế mô-đun linh kiện chính hãng, cập nhật firmware mới và lưu lịch sử theo mã thiết bị",
    ],
    processSteps: [
      "Tiếp nhận danh mục thiết bị/thời gian cần thuê hoặc mã thiết bị (SKU/Serial) cùng mô tả tình trạng cần hiệu chuẩn, sửa chữa.",
      "Chẩn đoán kỹ thuật từ xa, đối chiếu thời hạn bảo hành hoặc gửi báo giá chi phí thuê / linh kiện thay thế minh bạch.",
      "Thực hiện cân chỉnh cơ khí, hiệu chuẩn cảm biến trên thiết bị chuẩn tại xưởng hoặc đóng gói lô thiết bị cho thuê.",
      "Bàn giao thiết bị kèm biên bản đo kiểm và duy trì kênh hỗ trợ kỹ thuật trực tuyến trong suốt kỳ giảng dạy.",
    ],
    timeline: {
      quoteSla: "Phản hồi tiếp nhận & hướng dẫn kỹ thuật trong 1 ngày làm việc",
      executionTime: "2 – 5 ngày làm việc (hiệu chuẩn / bảo trì) · 3 – 7 ngày làm việc (chuẩn bị gói thuê học kỳ)",
      note: "Chủ động sẵn có bo mạch và phụ tùng cơ khí sản xuất tại Hà Nội, không phải chờ nhập khẩu nhiều tháng.",
    },
    proofProject: {
      title: "Hiệu chuẩn động học và làm chủ phụ tùng bảo trì tổ hợp robot 6 bậc tự do SML-Arm6",
      segment: "Khoa điện tử – tự động hóa, trường đại học kỹ thuật",
      outcome:
        "Bàn giao tài liệu giao tiếp mở kèm kho phụ tùng cơ khí – mạch điều khiển dự phòng tại Hà Nội, giúp phòng Lab tự chủ bảo trì và nâng cấp đồ án liên tục.",
      href: "/bai-viet/ho-so-du-an-mo-hinh-robot-co-dien-tu-dai-hoc",
      linkLabel: "Xem hồ sơ dự án tham khảo →",
    },
  },
];

export default async function ServicesPage() {
  const settings = await getSiteSettings();

  return (
    <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-10 flex flex-col gap-10">
      <ViewContextTracker
        interestType="SERVICE"
        label="Dịch vụ Thiết kế, Gia công In 3D & Triển khai Phòng Lab"
      />

      {/* HERO */}
      <section className="bg-surface border border-outline rounded-lg p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col gap-3.5">
          <span className="font-label text-label-md text-primary-tech">
            Trung tâm dịch vụ kỹ thuật SM-LAB
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Dịch vụ thiết kế điện tử, gia công in 3D và triển khai phòng lab STEM
          </h1>
          <p className="text-body-md text-on-surface-subtle">
            Mỗi dịch vụ tại SM-LAB đều công bố rõ <strong>đầu ra bàn giao</strong>,{" "}
            <strong>quy trình thực hiện 4 bước</strong>, <strong>khung thời gian dự kiến</strong> và{" "}
            <strong>ví dụ triển khai</strong>. Thực hiện trực tiếp tại xưởng kỹ thuật Hòa Lạc với quy trình đo kiểm trước khi xuất xưởng.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/lien-he?interest=SERVICE&source=Tư%20vấn%20dịch%20vụ%20kỹ%20thuật%20SM-LAB"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-lg font-semibold transition-colors"
            >
              Gửi yêu cầu tư vấn dịch vụ
              <span aria-hidden="true" className="material-symbols-outlined text-title-md">arrow_forward</span>
            </Link>
            <Link
              href="/bao-hanh"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded border border-outline-strong bg-surface-canvas text-on-surface hover:border-primary hover:text-primary font-label text-label-md font-medium transition-colors"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-title-sm">verified_user</span>
              Xem Chính sách bảo hành &amp; hậu mãi
            </Link>
          </div>
        </div>
        <div className="lg:col-span-5">
          <img
            src={companyPhoto(settings.workshopPhotoUrl)} fetchPriority="high"
            alt="Xưởng kỹ thuật điện tử và gia công In 3D tại SM-LAB"
            className="w-full aspect-[16/10] object-cover rounded-md border border-outline"
          />
          <p className="text-label-sm text-on-surface-muted mt-2">
            Hình minh họa xưởng nghiên cứu điện tử, đo kiểm hiện sóng &amp; trạm tạo mẫu In 3D — {settings.workshopAddress}
          </p>
        </div>
      </section>

      <StemConsultation />
      <section className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="font-label text-label-md text-primary-tech">
              Danh mục 04 nhóm dịch vụ chuyên môn
            </span>
            <h2 className="font-headline text-headline-md text-on-surface mt-1">
              Chi tiết đầu ra, quy trình, thời gian và hồ sơ tham khảo
            </h2>
          </div>
          <Link
            href="/giai-phap"
            className="text-label-lg text-primary font-semibold hover:underline"
          >
            Xem toàn bộ Hồ sơ dự án đã triển khai →
          </Link>
        </div>

        <div className="flex flex-col gap-6">
          {SERVICES.map((s) => (
            <article
              key={s.code}
              id={s.code.toLowerCase()}
              className="bg-surface border border-outline rounded-lg overflow-hidden"
            >
              {/* Service Header */}
              <div className="p-6 lg:px-8 border-b border-outline bg-surface-canvas flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <span className="w-11 h-11 rounded-md bg-primary-container text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <span aria-hidden="true" className="material-symbols-outlined text-headline-sm">{s.icon}</span>
                  </span>
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-mono-sm text-primary font-semibold px-2 py-0.5 rounded bg-primary-container">
                        {s.code}
                      </span>
                      <span className="text-label-md text-on-surface-muted font-medium">
                        {s.badge}
                      </span>
                    </div>
                    <h3 className="font-headline text-headline-sm text-on-surface">{s.title}</h3>
                    <p className="text-body-sm text-on-surface-subtle max-w-3xl">{s.desc}</p>
                    <p className="text-label-md text-primary-tech pt-0.5">
                      <strong>Phù hợp cho:</strong> {s.audience}
                    </p>
                  </div>
                </div>

                <Link
                  href={s.code === "DV-3D-02" ? "/in-3d" : `/lien-he?interest=${s.interest}&source=${encodeURIComponent(s.title)}`}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-lg font-semibold whitespace-nowrap shrink-0 transition-colors"
                >
                  {s.code === "DV-3D-02" ? "Tải mẫu và tính giá in 3D" : "Yêu cầu tư vấn & báo giá"}
                  <span aria-hidden="true" className="material-symbols-outlined text-title-md">arrow_forward</span>
                </Link>
              </div>

              {/* 4 Pillars Grid: Deliverables, Process, Timeline, Proof Project */}
              <div className="p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* 1. Đầu ra bàn giao */}
                <div className="lg:col-span-4 flex flex-col gap-2.5">
                  <div className="flex items-center gap-2 text-on-surface">
                    <span aria-hidden="true" className="material-symbols-outlined text-success text-title-lg">
                      inventory
                    </span>
                    <h4 className="font-title text-title-sm">1. Đầu ra bàn giao</h4>
                  </div>
                  <ul className="flex flex-col gap-2 text-body-sm text-on-surface-subtle">
                    {s.deliverables.map((d) => (
                      <li
                        key={d}
                        className="flex items-start gap-2 p-2.5 rounded bg-surface-canvas border border-outline"
                      >
                        <span aria-hidden="true" className="material-symbols-outlined text-success text-title-sm shrink-0 mt-0.5">
                          check_circle
                        </span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 2. Quy trình thực hiện */}
                <div className="lg:col-span-4 flex flex-col gap-2.5">
                  <div className="flex items-center gap-2 text-on-surface">
                    <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-lg">
                      account_tree
                    </span>
                    <h4 className="font-title text-title-sm">2. Quy trình thực hiện</h4>
                  </div>
                  <ol className="flex flex-col gap-2 text-body-sm text-on-surface-subtle">
                    {s.processSteps.map((step, idx) => (
                      <li
                        key={step}
                        className="flex items-start gap-2.5 p-2.5 rounded bg-surface-canvas border border-outline"
                      >
                        <span className="w-5 h-5 rounded-full bg-primary text-on-primary font-mono text-mono-sm flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* 3. Thời gian dự kiến & 4. Dự án tham khảo */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                  {/* Timeline */}
                  <div className="p-4 rounded-md bg-surface-canvas border border-outline flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-on-surface">
                      <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-lg">
                        schedule
                      </span>
                      <h4 className="font-title text-title-sm">3. Thời gian dự kiến</h4>
                    </div>
                    <div className="text-body-sm flex flex-col gap-1.5">
                      <p className="text-on-surface">
                        <strong>Phản hồi &amp; báo giá:</strong>{" "}
                        <span className="text-on-surface-subtle">{s.timeline.quoteSla}</span>
                      </p>
                      <p className="text-on-surface">
                        <strong>Triển khai &amp; bàn giao:</strong>{" "}
                        <span className="text-primary font-semibold">{s.timeline.executionTime}</span>
                      </p>
                      <p className="text-label-md text-on-surface-muted pt-0.5">
                        {s.timeline.note}
                      </p>
                    </div>
                  </div>

                  {/* Proof Project */}
                  <div className="p-4 rounded-md bg-primary-container/40 border border-primary/25 flex flex-col gap-2 flex-1 justify-between">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-primary">
                          <span aria-hidden="true" className="material-symbols-outlined text-title-md">
                            verified
                          </span>
                          <h4 className="font-title text-title-sm text-on-surface">
                            4. Dự án tham khảo
                          </h4>
                        </div>
                        <span className="text-label-sm px-2 py-0.5 rounded bg-surface border border-outline text-on-surface-muted">
                          {s.proofProject.segment}
                        </span>
                      </div>
                      <p className="font-title text-title-sm text-on-surface pt-0.5">
                        {s.proofProject.title}
                      </p>
                      <p className="text-body-sm text-on-surface-subtle">
                        {s.proofProject.outcome}
                      </p>
                    </div>
                    <Link
                      href={s.proofProject.href}
                      className="inline-flex items-center gap-1 text-label-md text-primary font-semibold hover:underline pt-1"
                    >
                      {s.proofProject.linkLabel}
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ & WORKING PRINCIPLES */}
      <section className="bg-surface rounded-lg border border-outline p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 flex flex-col gap-2">
          <span className="font-label text-label-md text-primary-tech">
            Câu hỏi thường gặp khi đặt dịch vụ
          </span>
          <h2 className="font-headline text-headline-sm text-on-surface">
             Chuẩn bị thông tin đầu vào và cam kết bảo mật kỹ thuật
          </h2>
          <p className="text-body-sm text-on-surface-subtle">
            Ở lần liên hệ đầu tiên, bạn chưa cần chuẩn bị hồ sơ hoàn chỉnh. Kỹ sư phụ trách sẽ gọi trao đổi trong <strong>1 ngày làm việc</strong> để cùng làm rõ phạm vi.
          </p>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-3 text-body-sm">
          <details className="p-4 rounded-md bg-surface-canvas border border-outline" open>
            <summary className="cursor-pointer font-title text-title-sm text-on-surface">
              Chưa có bản vẽ 3D hoặc sơ đồ mạch chi tiết thì có đặt dịch vụ được không?
            </summary>
            <p className="mt-2 text-on-surface-subtle">
              Hoàn toàn được. Bạn chỉ cần mô tả mục tiêu sử dụng, kích thước bao dự kiến hoặc mẫu thiết bị tham khảo. SM-LAB sẽ tách rõ hạng mục thiết kế kiểu dáng/mạch và hạng mục gia công chế tạo trong bảng đề xuất.
            </p>
          </details>

          <details className="p-4 rounded-md bg-surface-canvas border border-outline">
            <summary className="cursor-pointer font-title text-title-sm text-on-surface">
              Bản vẽ thiết kế riêng và mã nguồn R&amp;D của doanh nghiệp được bảo mật thế nào?
            </summary>
            <p className="mt-2 text-on-surface-subtle">
              Tệp CAD/STEP, sơ đồ mạch và thông tin bài toán khách gửi chỉ phục vụ báo giá và gia công nội bộ tại xưởng SM-LAB. Với các dự án R&amp;D phần cứng riêng, SM-LAB sẵn sàng ký thỏa thuận bảo mật thông tin (NDA) trước khi tiếp nhận hồ sơ chi tiết. Xem thêm tại{" "}
              <Link href="/chinh-sach-du-lieu" className="text-primary underline font-medium">
                Chính sách bảo mật &amp; sử dụng dữ liệu
              </Link>
              .
            </p>
          </details>

          <details className="p-4 rounded-md bg-surface-canvas border border-outline">
            <summary className="cursor-pointer font-title text-title-sm text-on-surface">
              Sản phẩm chế tạo, lắp đặt theo dịch vụ được bảo hành ra sao?
            </summary>
            <p className="mt-2 text-on-surface-subtle">
              Thời hạn bảo hành thiết bị và thời gian nghiệm thu chi tiết in 3D được xác nhận riêng trong báo giá hoặc hợp đồng. Xem chi tiết tại{" "}
              <Link href="/bao-hanh" className="text-primary underline font-medium">
                Trang Chính sách bảo hành riêng
              </Link>
              .
            </p>
          </details>
        </div>
      </section>
    </div>
  );
}
