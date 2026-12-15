import type { InterestTypeKey } from "@/components/ViewContextTracker";

export type CustomerSegmentSlug =
  | "truong-hoc"
  | "doanh-nghiep"
  | "khach-dat-gia-cong";

export interface SegmentSolutionItem {
  code: string;
  title: string;
  desc: string;
  deliverableHighlight: string;
  href: string;
  linkLabel: string;
}

export interface CustomerJourneyConfig {
  slug: CustomerSegmentSlug;
  order: string;
  icon: string;
  shortLabel: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  whoFor: string;
  summary: string;
  painPoints: string[];
  solutions: SegmentSolutionItem[];
  recommendedSkus: string[];
  proofCaseSlugs: string[];
  proofPreview: {
    title: string;
    segment: string;
    need: string;
    solution: string;
    result: string;
    caseSlug: string;
  };
  contactInterest: InterestTypeKey;
  contactSource: string;
  contactCtaLabel: string;
  secondaryHref: string;
  secondaryLabel: string;
}

export function groupInSentence({ shortLabel }: { shortLabel: string }) {
  return shortLabel.charAt(0).toLowerCase() + shortLabel.slice(1);
}

export const UNSURE_JOURNEY_CTA = {
  buttonText: "Nhờ tư vấn chọn giải pháp",
  headline: "Bạn cần hỗ trợ chọn giải pháp?",
  description:
    "Bạn chưa chắc nên mua bộ KIT lẻ, triển khai phòng Lab trọn gói, dùng thiết bị có sẵn hay đặt thiết kế – gia công riêng? Chỉ cần chia sẻ mục tiêu và để lại số điện thoại, kỹ sư SM-LAB sẽ gọi phân tích phương án tiết kiệm và phù hợp nhất.",
  href: "/lien-he?nhu-cau=UNSURE&muc=Tôi%20chưa%20biết%20chọn%20giải%20pháp%20nào",
};

export const CUSTOMER_JOURNEYS: CustomerJourneyConfig[] = [
  {
    slug: "truong-hoc",
    order: "01",
    icon: "school",
    shortLabel: "Trường học và đào tạo",
    title: "Hành trình dành cho trường học, trung tâm STEM và đại học",
    seoTitle: "Giải pháp Phòng Lab STEM & Thiết bị Thực hành cho Trường học",
    seoDescription:
      "Lộ trình trang bị phòng Lab STEM đồng bộ chuẩn GDPT 2018, bộ thí nghiệm Vật lý cảm biến số, tổ hợp Robotics mở mã nguồn và tập huấn giáo viên cho trường phổ thông, đại học.",
    whoFor:
      "Ban Giám hiệu, Tổ bộ môn Vật lý – Công nghệ – Tin học (THCS/THPT), Trung tâm STEM và Khoa Kỹ thuật Đại học – Cao đẳng",
    summary:
      "Đồng bộ từ khảo sát phòng học, thiết bị thực hành nguồn hạ áp an toàn 5V–12V DC, giáo trình tiếng Việt bám sát chương trình GDPT 2018 đến tập huấn giáo viên trực tiếp đứng lớp.",
    painPoints: [
      "Thiết bị mua lẻ thiếu giáo trình tiếng Việt đồng bộ khiến giáo viên mất nhiều thời gian tự soạn bài.",
      "Lo ngại rủi ro an toàn điện cho học sinh khi thực hành trực tiếp trong phòng bộ môn.",
      "Mô hình nhập khẩu đóng kín phần mềm, chi phí thay thế linh kiện cao và chờ phụ tùng kéo dài.",
    ],
    solutions: [
      {
        code: "GP-TH-01",
        title: "Phòng lab STEM và vật lý cảm biến số chuẩn GDPT 2018",
        desc: "Bố trí bàn thực hành nhóm, cấp nguồn hạ áp 5V–12V DC có tự ngắt quá dòng, kết hợp máy thu thập dữ liệu SM-PhyLab và bộ KIT IoT ESP32-S3 kèm 24 bài giảng.",
        deliverableHighlight: "Bản vẽ bố trí phòng + Thiết bị đồng bộ + Giáo trình & 02 buổi tập huấn giáo viên",
        href: "/giai-phap/giai-phap-phong-lab-stem-truong-pho-thong",
        linkLabel: "Xem chi tiết gói phòng lab STEM →",
      },
      {
        code: "GP-TH-02",
        title: "Tổ hợp robotics và cơ điện tử mã nguồn mở cho đại học / THPT chuyên",
        desc: "Trang bị Cánh tay Robot 6 bậc tự do SML-Arm6 và Xe tự hành AI Vision SML-Rover mở hoàn toàn thư viện Python/ROS2 để sinh viên can thiệp thuật toán.",
        deliverableHighlight: "Phần cứng hiệu chuẩn sẵn + Kho mã nguồn Python/ROS2 + Phụ tùng dự phòng tại Hà Nội",
        href: "/san-pham?category=ROBOTICS",
        linkLabel: "Xem nhóm thiết bị robotics đào tạo →",
      },
      {
        code: "GP-TH-03",
        title: "Gói thuê thiết bị theo học kỳ và hiệu chuẩn định kỳ",
        desc: "Hỗ trợ thuê bộ KIT lưu động cho học kỳ thử nghiệm hoặc cuộc thi khoa học kỹ thuật, kèm dịch vụ hiệu chuẩn cảm biến trước năm học mới.",
        deliverableHighlight: "Bộ KIT đóng vali chống sốc + Hỗ trợ kỹ thuật trong ngày làm việc",
        href: "/dich-vu#dv-mnt-04",
        linkLabel: "Xem dịch vụ cho thuê & bảo trì →",
      },
    ],
    recommendedSkus: [
      "SML-LAB-PHY03",
      "SML-KIT-IOT01",
      "SML-ROB-ARM02",
      "SML-KIT-AUTO05",
    ],
    proofCaseSlugs: [
      "ho-so-du-an-phong-thuc-hanh-stem-vat-ly-iot-thpt",
      "ho-so-du-an-mo-hinh-robot-co-dien-tu-dai-hoc",
    ],
    proofPreview: {
      title: "Triển khai phòng thực hành STEM vật lý số và IoT cho khối THPT",
      segment: "Trường THPT công lập tại Hà Nội",
      need: "Cần nâng cấp phòng thí nghiệm Vật lý – Công nghệ theo chương trình GDPT 2018, đảm bảo tuyệt đối an toàn điện và có sẵn bài giảng cho giáo viên.",
      solution:
        "Trang bị đồng bộ bộ cảm biến số SM-PhyLab, bộ KIT IoT ESP32-S3 nguồn 5V–12V DC, bộ tài liệu 24 chủ đề thực hành và tổ chức tập huấn trực tiếp cùng tổ bộ môn.",
      result:
        "Đưa vào giảng dạy chính khóa đúng tiến độ học kỳ, rút ngắn thời gian chuẩn bị đầu tiết xuống dưới 3 phút nhờ cảm biến tự nhận dạng.",
      caseSlug: "ho-so-du-an-phong-thuc-hanh-stem-vat-ly-iot-thpt",
    },
    contactInterest: "SOLUTION",
    contactSource: "Hành trình Trường học — Tư vấn Phòng Lab & Thiết bị STEM",
    contactCtaLabel: "Nhận đề xuất cấu hình cho trường học",
    secondaryHref: "/tai-nguyen#tai-lieu-theo-yeu-cau",
    secondaryLabel: "Xem hồ sơ mặt bằng & giáo trình mẫu",
  },
  {
    slug: "doanh-nghiep",
    order: "02",
    icon: "factory",
    shortLabel: "Doanh nghiệp và nhà máy",
    title: "Hành trình dành cho doanh nghiệp sản xuất và đơn vị tích hợp kỹ thuật",
    seoTitle: "Giải pháp Giám sát IoT Công nghiệp & Thiết kế Phần cứng R&D cho Doanh nghiệp",
    seoDescription:
      "Giải pháp thu thập dữ liệu Modbus/LoRaWAN nhà máy, thiết kế mạch điện tử chống nhiễu công nghiệp và phát triển thiết bị nhúng theo bài toán riêng cho doanh nghiệp.",
    whoFor:
      "Ban Kỹ thuật – Cơ điện nhà máy, Đơn vị tích hợp hệ thống tự động hóa (SI) và Nhóm phát triển sản phẩm công nghệ",
    summary:
      "Làm chủ cả thiết kế bo mạch phần cứng lẫn firmware truyền thông công nghiệp tại Hà Nội, giúp doanh nghiệp tùy biến linh hoạt giao thức và kết nối trực tiếp vào máy chủ nội bộ.",
    painPoints: [
      "Thiết bị nhập khẩu khóa cứng firmware, không tùy biến được bảng thanh ghi Modbus hoặc chuẩn đẩy dữ liệu về máy chủ riêng.",
      "Môi trường tủ điện nhà máy nhiều nhiễu làm treo mạch, hoặc mất dữ liệu đo khi đường truyền mạng chập chờn.",
      "Cần phát triển thiết bị phần cứng chuyên dụng mang thương hiệu riêng nhưng thiếu đội ngũ R&D mạch – nhúng.",
    ],
    solutions: [
      {
        code: "GP-DN-01",
        title: "Hệ thống thu thập dữ liệu điện năng và môi trường nhà máy (Modbus / LoRaWAN)",
        desc: "Sử dụng Gateway công nghiệp SML-GW400 gắn thanh DIN tủ điện, cách ly quang RS485 chống nhiễu, tự lưu đệm khi rớt mạng và đồng bộ bù qua MQTTs.",
        deliverableHighlight: "Thiết bị Gateway vỏ nhôm IP54 + Tùy biến bảng thanh ghi theo đồng hồ/PLC hiện trường",
        href: "/giai-phap/giai-phap-giam-sat-nang-luong-iot-nha-may",
        linkLabel: "Xem giải pháp giám sát IoT nhà máy →",
      },
      {
        code: "GP-DN-02",
        title: "Nghiên cứu R&D, thiết kế bo mạch điện tử và hệ thống nhúng trọn gói",
        desc: "Thiết kế sơ đồ nguyên lý, mạch in nhiều lớp, lập trình điều khiển thời gian thực và chạy thử tải liên tục (burn-in 48 giờ) trước khi bàn giao.",
        deliverableHighlight: "Nguyên mẫu hoàn chỉnh + Hồ sơ sản xuất Gerber/linh kiện + Mã nguồn firmware",
        href: "/giai-phap/dich-vu-rd-thiet-ke-mach-dien-tu-tron-goi",
        linkLabel: "Xem chi tiết giải pháp R&D phần cứng →",
      },
      {
        code: "GP-DN-03",
        title: "Chế tạo lô thiết bị thử nghiệm hiện trường (pilot 5 – 50 máy)",
        desc: "Kết hợp lắp ráp bo mạch và vỏ cơ khí kỹ thuật cho giai đoạn chạy thử tại nhà máy khách hàng trước khi đầu tư dây chuyền số lượng lớn.",
        deliverableHighlight: "Lô thiết bị hoàn thiện có mã định danh & biên bản đo kiểm từng máy",
        href: "/san-pham/bo-thu-thap-du-lieu-iot-cong-nghiep-sml-gw400",
        linkLabel: "Xem thông số gateway SML-GW400 →",
      },
    ],
    recommendedSkus: ["SML-IOT-GW04", "SML-3D-PROTO06"],
    proofCaseSlugs: [
      "ho-so-du-an-thiet-ke-mach-va-in-3d-lo-thu-nghiem-cong-nghiep",
    ],
    proofPreview: {
      title: "Thiết kế thiết bị thu thập dữ liệu IoT và lô thử nghiệm công nghiệp",
      segment: "Doanh nghiệp tự động hóa công nghiệp tại khu CNC Hòa Lạc",
      need: "Cần lô thiết bị Gateway RS485/LoRaWAN hoạt động ổn định trong tủ điện nhiễu công nghiệp để lắp thử nghiệm hiện trường trong thời gian ngắn.",
      solution:
        "SM-LAB thiết kế mạch cách ly quang chống nhiễu, lắp ráp hoàn thiện trong vỏ chuẩn thanh DIN và chạy thử tải liên tục 48 giờ cho từng máy.",
      result:
        "Bàn giao đúng hạn kèm biên bản đo kiểm từng mã serial, giúp đối tác hoàn tất nghiệm thu nhà máy trước khi sản xuất hàng loạt.",
      caseSlug: "ho-so-du-an-thiet-ke-mach-va-in-3d-lo-thu-nghiem-cong-nghiep",
    },
    contactInterest: "CUSTOM_RD",
    contactSource: "Hành trình Doanh nghiệp — Tư vấn Giải pháp IoT & Thiết kế R&D",
    contactCtaLabel: "Trao đổi bài toán IoT và R&D doanh nghiệp",
    secondaryHref: "/tai-nguyen#tai-lieu-theo-yeu-cau",
    secondaryLabel: "Yêu cầu bảng thanh ghi Modbus và file 3D STEP",
  },
  {
    slug: "khach-dat-gia-cong",
    order: "03",
    icon: "precision_manufacturing",
    shortLabel: "Khách đặt gia công",
    title: "Hành trình dành cho khách đặt gia công in 3D, cơ khí CAD và tạo mẫu nhanh",
    seoTitle: "Dịch vụ Đặt Gia công In 3D Kỹ thuật, Dựng CAD & Chế tạo Lô Nhỏ",
    seoDescription:
      "Nhận gia công in 3D kỹ thuật (PLA+, PETG, ABS, PA-CF, SLA Resin), dựng mô hình 3D CAD từ bo mạch/mẫu vật lý và chế tạo vỏ thiết bị lô nhỏ lấy nhanh trong 1–3 ngày tại Hà Nội.",
    whoFor:
      "Kỹ sư phần cứng cần làm vỏ hộp/đồ gá lấy nhanh, Xưởng bảo trì cần chế tạo chi tiết cơ khí thay thế, Nhóm R&D & Startup làm mẫu thử không cần mở khuôn",
    summary:
      "Gia công trực tiếp tại xưởng tạo mẫu Hòa Lạc trên máy FDM kỹ thuật và SLA Resin, kiểm soát dung sai lắp ghép bằng thước cặp điện tử, đóng sẵn tán ren đồng và bàn giao từ 1 – 3 ngày làm việc.",
    painPoints: [
      "Đặt in 3D dịch vụ phổ thông bị cong vênh, lệch lỗ bắt vít hoặc dùng nhựa giòn không chịu được nhiệt độ làm việc.",
      "Chỉ mới có bo mạch điện tử hoặc chi tiết nhựa bị gãy, chưa có tệp thiết kế 3D (.STEP / .STL) hoàn chỉnh.",
      "Chi phí mở khuôn ép nhựa hàng chục triệu đồng không khả thi khi chỉ cần gia công lô nhỏ 5 – 100 bộ vỏ.",
    ],
    solutions: [
      {
        code: "GP-GC-01",
        title: "Gia công in 3D kỹ thuật lấy nhanh từ file .STEP / .STL có sẵn",
        desc: "Tư vấn hướng đặt phôi chịu lực và gia công bằng nhựa kỹ thuật PLA+, PETG chịu nhiệt, ABS, PA-CF (pha sợi carbon) hoặc Resin SLA mịn bề mặt.",
        deliverableHighlight: "Báo giá trong 1–2 ngày · Bàn giao chi tiết hoàn thiện trong 1–3 ngày làm việc",
        href: "/san-pham/dich-vu-tao-mau-nhanh-in-3d-cong-nghiep",
        linkLabel: "Xem gói tạo mẫu nhanh và vật liệu in 3D →",
      },
      {
        code: "GP-GC-02",
        title: "Đo mẫu vật lý và thiết kế vỏ cơ khí 3D CAD chuẩn lắp ghép",
        desc: "Dựng mô hình 3D từ bo mạch thật hoặc bản vẽ phác thảo, bố trí trụ bắt vít, khe tản nhiệt, ngàm cài thanh DIN và xuất tệp .STEP bàn giao trọn quyền.",
        deliverableHighlight: "File 3D .STEP/.STL gốc + Mẫu in thử kiểm tra độ khít thực tế với bo mạch",
        href: "/dich-vu#dv-3d-02",
        linkLabel: "Xem quy trình thiết kế CAD và in 3D →",
      },
      {
        code: "GP-GC-03",
        title: "Xử lý hậu kỳ, ép tán ren đồng và sản xuất lô nhỏ (10 – 100 chi tiết)",
        desc: "Làm sạch gờ đỡ, đóng tán ren đồng nhiệt M2.5/M3/M4 chắc chắn và kiểm tra đồng đều kích thước cho lô sản phẩm thử nghiệm thương mại.",
        deliverableHighlight: "Lô vỏ đồng nhất kích thước · Đối chiếu nghiệm thu cơ tính trong 07 ngày",
        href: "/bai-viet/quy-trinh-chon-vat-lieu-in-3d-cong-nghiep",
        linkLabel: "Đọc hướng dẫn chọn vật liệu in 3D kỹ thuật →",
      },
    ],
    recommendedSkus: ["SML-3D-PROTO06", "SML-ROB-ARM02"],
    proofCaseSlugs: [
      "ho-so-du-an-thiet-ke-mach-va-in-3d-lo-thu-nghiem-cong-nghiep",
      "ho-so-du-an-mo-hinh-robot-co-dien-tu-dai-hoc",
    ],
    proofPreview: {
      title: "Gia công lô vỏ hộp kỹ thuật PETG/PA-CF chuẩn thanh DIN tủ điện",
      segment: "Đơn hàng gia công lô vỏ thiết bị công nghiệp tại hòa lạc",
      need: "Cần chế tạo nhanh lô vỏ bảo vệ chịu nhiệt gắn thanh DIN 35mm khớp chính xác với cầu đấu tín hiệu và ăng-ten mà chưa mở khuôn ép nhựa.",
      solution:
        "Tối ưu kết cấu vách chịu lực trên CAD, in 3D bằng vật liệu PETG/PA-CF trên trạm máy tại xưởng, đóng sẵn tán ren đồng và kiểm tra lắp ghép từng vỏ.",
      result:
        "Rút ngắn thời gian ra mẫu xuống vài ngày, tiết kiệm toàn bộ chi phí khuôn ban đầu và giúp khách hàng tối ưu thiết kế vỏ qua thực tế lắp đặt.",
      caseSlug: "ho-so-du-an-thiet-ke-mach-va-in-3d-lo-thu-nghiem-cong-nghiep",
    },
    contactInterest: "SERVICE",
    contactSource: "Hành trình Khách đặt gia công — Báo giá In 3D & Cơ khí CAD",
    contactCtaLabel: "Gửi yêu cầu báo giá đặt gia công",
    secondaryHref: "/bai-viet/quy-trinh-chon-vat-lieu-in-3d-cong-nghiep",
    secondaryLabel: "So sánh cơ tính PLA+, PETG, ABS & PA-CF",
  },
];

export function getCustomerJourney(
  slug: string | null | undefined
): CustomerJourneyConfig | undefined {
  return CUSTOMER_JOURNEYS.find((j) => j.slug === slug);
}
