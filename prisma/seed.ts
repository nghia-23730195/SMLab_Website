import {loadSlides} from "./load-project-slides";
import { PrismaClient } from "@prisma/client";
import { addStemProducts } from "./stem-products";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const seedPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!seedPassword || seedPassword.length < 14) throw new Error("Set SEED_ADMIN_PASSWORD (14+ characters) before seeding.");
  console.log("Seeding SMLab OS database...");

  // 1. Roles (M36)
  const rolesData = [
    {
      code: "SUPER_ADMIN",
      name: "Quản trị Hệ thống (Super Admin)",
      description: "Toàn quyền cấu hình hệ thống, phân quyền RBAC, bảo mật và tất cả 36 phân hệ.",
      permissions: JSON.stringify(["*"]),
    },
    {
      code: "DIRECTOR",
      name: "Ban Giám đốc",
      description: "Xem tổng quan điều hành, phê duyệt báo giá, hợp đồng, ngân sách dự án và tài chính.",
      permissions: JSON.stringify(["m01:read", "m03:read", "m05:approve", "m08:approve", "m09:approve", "m28:read", "m34:use"]),
    },
    {
      code: "SALES",
      name: "Kinh doanh & Tư vấn Giải pháp",
      description: "Quản lý Lead, CRM 360°, tạo báo giá CPQ, hợp đồng và đơn hàng.",
      permissions: JSON.stringify(["m03:write", "m04:write", "m07:read", "m08:write", "m09:write", "m10:write"]),
    },
    {
      code: "RND_ENGINEER",
      name: "Kỹ sư R&D & Sản xuất",
      description: "Quản lý dự án kỹ thuật, PLM, BOM/MRP, Trạm In 3D và QMS/Serial.",
      permissions: JSON.stringify(["m05:write", "m14:write", "m16:write", "m19:write", "m20:write"]),
    },
    {
      code: "OPERATIONS",
      name: "Kho vận & Mua hàng",
      description: "Quản lý tồn kho, định mức vật tư, nhà cung cấp, đơn mua hàng và bảo hành tài sản.",
      permissions: JSON.stringify(["m11:write", "m12:write", "m24:write"]),
    },
    {
      code: "FINANCE_HR",
      name: "Tài chính & Nhân sự",
      description: "Quản lý công nợ, giá thành dự án, bảng lương và hồ sơ nhân sự HRM.",
      permissions: JSON.stringify(["m28:write", "m30:write"]),
    },
  ];

  const roles: Record<string, string> = {};
  for (const r of rolesData) {
    const created = await prisma.role.upsert({
      where: { code: r.code },
      update: r,
      create: r,
    });
    roles[r.code] = created.id;
  }

  // 2. Employees / Users (M30 + Auth)
  const defaultPass = await bcrypt.hash(seedPassword, 12);
  const usersData = [
    {
      code: "NV-001",
      email: "admin@smlabvn.com",
      name: "Nguyễn Minh Khôi",
      department: "Ban Giám đốc & CNTT",
      title: "Giám đốc Kỹ thuật (CTO)",
      phone: "0912 345 601",
      status: "ACTIVE",
      salaryBase: 42000000,
      roleId: roles.SUPER_ADMIN,
    },
    {
      code: "NV-002",
      email: "kinhdoanh@smlabvn.com",
      name: "Trần Thu Hà",
      department: "Phòng Kinh doanh B2B & Giáo dục",
      title: "Trưởng phòng Kinh doanh",
      phone: "0912 345 602",
      status: "ACTIVE",
      salaryBase: 28000000,
      roleId: roles.SALES,
    },
    {
      code: "NV-003",
      email: "kythuat@smlabvn.com",
      name: "Lê Hoàng Nam",
      department: "Trung tâm R&D & Cơ điện tử",
      title: "Kỹ sư trưởng Hệ thống Nhúng",
      phone: "0912 345 603",
      status: "ACTIVE",
      salaryBase: 32000000,
      roleId: roles.RND_ENGINEER,
    },
    {
      code: "NV-004",
      email: "kho@smlabvn.com",
      name: "Phạm Quốc Anh",
      department: "Phòng Vận hành & Chuỗi cung ứng",
      title: "Quản lý Kho & Mua hàng",
      phone: "0912 345 604",
      status: "ACTIVE",
      salaryBase: 21000000,
      roleId: roles.OPERATIONS,
    },
    {
      code: "NV-005",
      email: "taichinh@smlabvn.com",
      name: "Đỗ Lan Phương",
      department: "Phòng Tài chính - Kế toán",
      title: "Kế toán trưởng",
      phone: "0912 345 605",
      status: "ACTIVE",
      salaryBase: 26000000,
      roleId: roles.FINANCE_HR,
    },
    {
      code: "NV-006",
      email: "in3d@smlabvn.com",
      name: "Vũ Đức Thịnh",
      department: "Xưởng Tạo mẫu & In 3D",
      title: "Kỹ sư CAD/CAM & Trạm In 3D",
      phone: "0912 345 606",
      status: "ACTIVE",
      salaryBase: 19500000,
      roleId: roles.RND_ENGINEER,
    },
  ];

  const users: Record<string, string> = {};
  for (const u of usersData) {
    const created = await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, department: u.department, title: u.title, roleId: u.roleId },
      create: { ...u, passwordHash: defaultPass },
    });
    users[u.code] = created.id;
  }

  // 3. Customers (M03 CRM)
  const customersData = [
    {
      code: "KH-2026-001",
      name: "Trường THPT Chuyên Khoa học Tự nhiên",
      type: "SCHOOL",
      taxCode: "0100112233",
      contactName: "TS. Nguyễn Văn Hùng",
      contactEmail: "hung.nv@hsgs.edu.vn",
      contactPhone: "0983 112 233",
      address: "182 Lương Thế Vinh, Thanh Xuân",
      city: "Hà Nội",
      tier: "STRATEGIC",
      status: "ACTIVE",
      totalRevenue: BigInt(1480000000),
      notes: "Đối tác chiến lược triển khai phòng Lab STEM Vật lý - IoT giai đoạn 2025-2027.",
    },
    {
      code: "KH-2026-002",
      name: "Đại học Bách khoa Hà Nội — Khoa Điện tử Viễn thông",
      type: "UNIVERSITY",
      taxCode: "0100114455",
      contactName: "PGS.TS. Phạm Minh Tuấn",
      contactEmail: "tuan.pm@hust.edu.vn",
      contactPhone: "0904 556 778",
      address: "Số 1 Đại Cồ Việt, Hai Bà Trưng",
      city: "Hà Nội",
      tier: "STRATEGIC",
      status: "ACTIVE",
      totalRevenue: BigInt(2150000000),
      notes: "Đặt hàng bộ kit thực hành ESP32-S3, cảm biến công nghiệp và dịch vụ gia công PCB/vỏ 3D.",
    },
    {
      code: "KH-2026-003",
      name: "Hệ thống Trung tâm STEM Teky Academy",
      type: "STEM_CENTER",
      taxCode: "0107891234",
      contactName: "Bà Lê Thị Mai Anh",
      contactEmail: "maianh@teky.edu.vn",
      contactPhone: "0977 889 900",
      address: "Tầng 5, Tòa nhà Mac Plaza, Hà Đông",
      city: "Hà Nội",
      tier: "GOLD",
      status: "ACTIVE",
      totalRevenue: BigInt(890000000),
      notes: "Cung cấp định kỳ bộ KIT Robotics và học cụ lập trình theo học kỳ.",
    },
    {
      code: "KH-2026-004",
      name: "Công ty CP Tự động hóa Công nghiệp VietTech",
      type: "ENTERPRISE",
      taxCode: "0312456789",
      contactName: "Ông Đặng Quang Vinh",
      contactEmail: "vinh.dq@viettech-auto.vn",
      contactPhone: "0938 221 445",
      address: "Khu Công nghệ cao Hòa Lạc, Thạch Thất",
      city: "Hà Nội",
      tier: "GOLD",
      status: "ACTIVE",
      totalRevenue: BigInt(1240000000),
      notes: "Đặt R&D bộ gateway giám sát năng lượng IoT và sản xuất thử nghiệm lô 150 thiết bị.",
    },
    {
      code: "KH-2026-005",
      name: "Trường Phổ thông Liên cấp Vinschool Smart City",
      type: "SCHOOL",
      taxCode: "0106543210",
      contactName: "Cô Vũ Ngọc Linh",
      contactEmail: "linh.vn@vinschool.edu.vn",
      contactPhone: "0966 334 556",
      address: "KĐT Vinhomes Smart City, Nam Từ Liêm",
      city: "Hà Nội",
      tier: "STRATEGIC",
      status: "PROSPECT",
      totalRevenue: BigInt(320000000),
      notes: "Đang thẩm định cấu hình 02 phòng Makerspace & Trạm In 3D cho năm học mới.",
    },
  ];

  const customers: Record<string, string> = {};
  for (const c of customersData) {
    const created = await prisma.customer.upsert({
      where: { code: c.code },
      update: { name: c.name, totalRevenue: c.totalRevenue },
      create: c,
    });
    customers[c.code] = created.id;
  }

  // 4. Products (M07 PIM + Public Catalog)
  const productsData = [
    {
      sku: "SML-KIT-IOT01",
      slug: "bo-kit-thuc-hanh-iot-esp32-s3-pro",
      name: "Bộ kit thực hành IoT và AIoT ESP32-S3 Pro",
      category: "STEM_KIT",
      summary: "Nền tảng thực hành lập trình nhúng, cảm biến môi trường, MQTT/Wi-Fi và Edge AI dành cho trường THPT, trung tâm STEM và đại học.",
      description: "Bộ KIT SML-KIT-IOT01 được SM-LAB thiết kế đồng bộ bo mạch chủ 4 lớp tích hợp mạch bảo vệ chống cắm ngược, vỏ nhựa kỹ thuật PETG cách điện an toàn, đi kèm vali chống sốc và bộ giáo trình 24 bài thực hành tiếng Việt chuẩn hóa.",
      specsJson: JSON.stringify({
        "Vi điều khiển trung tâm": "ESP32-S3 Dual-Core 240MHz, 16MB Flash, 8MB PSRAM",
        "Giao tiếp & Kết nối": "Wi-Fi 802.11 b/g/n, Bluetooth 5.0 LE, RS485, I2C/SPI/UART",
        "Mô-đun tích hợp sẵn": "Cảm biến nhiệt ẩm áp suất BME280, bụi mịn PM2.5, Relay 2 kênh, OLED 1.3\"",
        "Ngôn ngữ lập trình": "Arduino C/C++, MicroPython, lập trình kéo thả khối trực quan",
        "Nguồn cấp an toàn": "USB-C 5V/3A hoặc Adapter DC 12V hạ áp có mạch tự ngắt quá dòng",
        "Thời hạn bảo hành": "24 tháng (bo mạch chính) · 12 tháng (mô-đun cảm biến rời)",
      }),
      galleryJson: JSON.stringify([
        { url: "/images/products/sml-kit-iot01.png", caption: "Góc tổng thể — Bo mạch trung tâm ESP32-S3 Pro và cụm mô-đun thực hành" },
        { url: "/images/products/sml-kit-iot01-detail.jpg", caption: "Cận cảnh vali bảo quản chống sốc, cổng JST chống cắm ngược và phụ kiện đi kèm" },
        { url: "/images/company/stem-lab-deployment.jpg", caption: "Triển khai thực hành theo nhóm tại phòng học STEM trung học phổ thông" },
      ]),
      audienceJson: JSON.stringify({
        audiences: [
          "Học sinh THPT, CLB Khoa học Kỹ thuật & Trung tâm đào tạo STEM",
          "Sinh viên năm 1–3 ngành Điện tử, Viễn thông, CNTT & Tự động hóa",
          "Giáo viên môn Công nghệ / Tin học triển khai chuyên đề IoT",
        ],
        applications: [
          "Thực hành thu thập dữ liệu môi trường, nhà kính nông nghiệp thông minh",
          "Điều khiển thiết bị qua Wi-Fi/MQTT và xây dựng bảng giám sát trực quan",
          "Phát triển đề tài nghiên cứu khoa học kỹ thuật học sinh – sinh viên",
        ],
        benefits: [
          "Giắc cắm chuẩn phân màu chống cắm ngược giúp giảm hỏng mạch trong giờ học",
          "Có sẵn 24 bài thực hành tiếng Việt kèm mã nguồn mẫu, giáo viên dạy được ngay",
          "Linh kiện mô-đun tách rời dễ thay thế từng phần với chi phí vận hành thấp",
        ],
      }),
      packageItemsJson: JSON.stringify({
        standard: [
          { qty: "01 mạch", name: "Bo mạch chính SML-ESP32-S3 EduBoard vỏ bảo vệ PETG", note: "Đã nạp sẵn chương trình tự kiểm tra phần cứng" },
          { qty: "06 mô-đun", name: "Bộ cảm biến & chấp hành (BME280, PM2.5, Ánh sáng, Độ ẩm đất, Relay kép, OLED 1.3\")", note: "Kèm dây kết nối chuẩn JST chống cắm ngược" },
          { qty: "01 bộ", name: "Cáp dữ liệu USB-C bọc dù 1.2m & Bộ đổi nguồn DC 12V đạt chuẩn an toàn", note: "Cách ly hoàn toàn với điện lưới 220V" },
          { qty: "01 hộp", name: "Vali nhựa kỹ thuật chống sốc có mút định hình từng linh kiện", note: "Thuận tiện kiểm đếm sau mỗi tiết học" },
          { qty: "01 bộ", name: "Sổ tay sơ đồ chân + Quyền truy cập kho 24 bài thực hành & mã nguồn mẫu", note: "Bản in màu + tệp PDF/mã nguồn cập nhật" },
        ],
        optional: [
          "Bộ mở rộng cảm biến chất lượng nước (pH, TDS, nhiệt độ đầu dò inox chống nước)",
          "Mô-đun truyền thông công nghiệp RS485 / LoRa khoảng cách xa",
          "Gói tập huấn chuyên sâu 02 ngày cho tổ giáo viên tại trường",
        ],
      }),
      documentsJson: JSON.stringify([
        {
          title: "Phiếu thông số kỹ thuật SML-KIT-IOT01",
          type: "Thông số kỹ thuật",
          format: "Bản xem & In PDF",
          url: "/tai-lieu-san-pham/bo-kit-thuc-hanh-iot-esp32-s3-pro?doc=datasheet",
          summary: "Cấu hình chi tiết vi điều khiển, dải điện áp, chuẩn cổng giao tiếp và danh mục đóng gói.",
        },
        {
          title: "Hướng dẫn khởi động nhanh & an toàn phòng Lab SML-KIT-IOT01",
          type: "Hướng dẫn sử dụng",
          format: "Bản xem & In PDF",
          url: "/tai-lieu-san-pham/bo-kit-thuc-hanh-iot-esp32-s3-pro?doc=manual",
          summary: "Các bước kiểm tra nguồn điện, kết nối mô-đun cảm biến lần đầu và quy tắc bảo quản.",
        },
        {
          title: "Đề cương 24 bài thực hành ESP32-S3 & MQTT tiếng Việt",
          type: "Tài liệu giáo trình",
          format: "Thư viện Tài nguyên",
          url: "/tai-nguyen",
          summary: "Danh mục chủ đề thực hành từ cơ bản đến dự án nhà thông minh / trạm quan trắc.",
        },
      ]),
      fulfillmentJson: JSON.stringify({
        leadTime: "Đơn lẻ 1–10 bộ sẵn kho giao trong 2–4 ngày làm việc. Đơn trang bị phòng học 20–60 bộ sản xuất & đo kiểm đồng bộ trong 2–3 tuần.",
        installation: "Đóng gói vali chống sốc giao toàn quốc. Hỗ trợ kỹ sư bàn giao, cài đặt môi trường lập trình trên máy tính phòng Lab đối với đơn dự án.",
        training: "Kèm 01 buổi hướng dẫn vận hành trực tuyến (đơn lẻ) hoặc tập huấn trực tiếp tại trường 1–2 ngày (đơn phòng Lab) cho giáo viên phụ trách.",
        warrantyMonths: 24,
        warrantyScope: "Bảo hành 24 tháng đối với bo mạch điều khiển trung tâm SML-ESP32-S3 và 12 tháng đối với các mô-đun cảm biến rời, bộ nguồn đi kèm.",
      }),
      priceVnd: 3450000,
      costVnd: 1850000,
      unit: "Bộ",
      status: "PUBLISHED",
      featured: true,
      imageUrl: "/images/products/sml-kit-iot01.png",
      stockQty: 68,
      minStockQty: 20,
    },
    {
      sku: "SML-ROB-ARM02",
      slug: "canh-tay-robot-giao-duc-6-bac-tu-do",
      name: "Cánh tay robot giáo dục 6 bậc tự do SML-Arm6",
      category: "ROBOTICS",
      summary: "Mô hình cánh tay robot cơ điện tử 6 trục vòng kín chính xác cao, mở hoàn toàn mã nguồn Python/ROS2 cho đào tạo đại học và STEM nâng cao.",
      description: "SML-Arm6 kết hợp khung nhôm gia công CNC và khớp vỏ nhựa kỹ thuật gia cường sợi carbon (PA-CF), trang bị động cơ bước vòng kín có phản hồi encoder giúp chống trượt bước và đạt độ lặp lại ±0.2 mm.",
      specsJson: JSON.stringify({
        "Cấu trúc cơ khí": "6 bậc tự do (6-DOF), nhôm CNC & nhựa kỹ thuật PA-CF",
        "Hệ truyền động": "Động cơ bước vòng kín tích hợp Encoder từ tính",
        "Tầm với / Tải trọng": "Bán kính làm việc 420 mm · Tải trọng định mức 500 g",
        "Độ chính xác lặp lại": "±0.2 mm",
        "Giao tiếp & Phần mềm": "USB-C, Ethernet, ROS2 Humble, Python API & Giao diện Web trực quan",
        "Nguồn vận hành": "Bộ nguồn chuyển đổi 24V/5A tích hợp nút dừng khẩn cấp (E-Stop)",
      }),
      galleryJson: JSON.stringify([
        { url: "/images/products/sml-rob-arm02.jpg", caption: "Góc tổng thể — Cánh tay Robot 6 bậc tự do SML-Arm6 trên đế nhôm định vị" },
        { url: "/images/products/sml-rob-arm02-detail.jpg", caption: "Cận cảnh khớp cổ tay cơ khí CNC/PA-CF và tay gắp song song giữ phôi chuẩn" },
        { url: "/images/company/engineering-team.jpg", caption: "Kỹ sư SM-LAB hiệu chuẩn động học và kiểm thử độ lặp lại trước khi xuất xưởng" },
      ]),
      audienceJson: JSON.stringify({
        audiences: [
          "Khoa Cơ điện tử, Tự động hóa, Robotics tại các trường Đại học & Cao đẳng kỹ thuật",
          "Phòng Lab STEM nâng cao bậc THPT Chuyên & Trung tâm đào tạo Robotics",
          "Nhóm nghiên cứu phát triển thuật toán điều khiển & thị giác máy tính",
        ],
        applications: [
          "Giảng dạy động học thuận/ngược, quy hoạch quỹ đạo và điều khiển gắp thả tự động",
          "Kết hợp camera thị giác máy tính phân loại vật thể theo màu sắc, hình dạng",
          "Mô phỏng dây chuyền tự động hóa thu nhỏ kết nối PLC / băng tải phòng thí nghiệm",
        ],
        benefits: [
          "Mở hoàn toàn giao thức truyền thông & thư viện Python/ROS2, không khóa phần mềm",
          "Phụ tùng cơ khí & mạch điều khiển sản xuất tại Việt Nam, bảo trì thay thế nhanh chóng",
          "Tích hợp nút dừng khẩn cấp vật lý và giới hạn mô-men an toàn cho sinh viên thực hành",
        ],
      }),
      packageItemsJson: JSON.stringify({
        standard: [
          { qty: "01 cụm", name: "Thân cánh tay Robot 6 trục SML-Arm6 lắp sẵn trên đế nhôm định hình", note: "Đã cân chỉnh điểm gốc (Home) và hiệu chuẩn encoder" },
          { qty: "02 đầu công tác", name: "Tay gắp kẹp song song Servo & Đầu hút chân không mini kèm bơm", note: "Tháo lắp nhanh bằng ngàm cơ khí" },
          { qty: "01 bộ", name: "Hộp điều khiển trung tâm, nút dừng khẩn cấp E-Stop & Nguồn 24V/5A", note: "Kèm cáp USB-C và cáp Ethernet công nghiệp" },
          { qty: "01 bộ", name: "Bộ phôi nhôm/nhựa mẫu & Thảm tọa độ thực hành gắp thả", note: "Dùng cho bài thực hành hiệu chuẩn tọa độ" },
          { qty: "01 bộ", name: "Tài liệu hướng dẫn vận hành + Bộ mã nguồn Python SDK & gói mô phỏng ROS2", note: "Bàn giao bản cứng và kho lưu trữ mã nguồn" },
        ],
        optional: [
          "Băng tải mini đồng bộ tốc độ có cảm biến quang phát hiện vật",
          "Giá đỡ & Camera AI nhận diện tọa độ vật thể 2D/3D",
          "Bàn thao tác nhôm định hình có tấm mica che chắn an toàn",
        ],
      }),
      documentsJson: JSON.stringify([
        {
          title: "Phiếu thông số kỹ thuật & Không gian làm việc SML-Arm6",
          type: "Thông số kỹ thuật",
          format: "Bản xem & In PDF",
          url: "/tai-lieu-san-pham/canh-tay-robot-giao-duc-6-bac-tu-do?doc=datasheet",
          summary: "Thông số các khớp J1–J6, tải trọng, độ chính xác lặp và danh mục phụ kiện tiêu chuẩn.",
        },
        {
          title: "Hướng dẫn lắp đặt an toàn & vận hành ban đầu SML-Arm6",
          type: "Hướng dẫn sử dụng",
          format: "Bản xem & In PDF",
          url: "/tai-lieu-san-pham/canh-tay-robot-giao-duc-6-bac-tu-do?doc=manual",
          summary: "Quy trình cố định đế máy, kiểm tra nút dừng khẩn cấp E-Stop và gọi lệnh về gốc tọa độ.",
        },
      ]),
      fulfillmentJson: JSON.stringify({
        leadTime: "Đơn 1–2 bộ giao trong 5–7 ngày làm việc (hiệu chuẩn riêng từng máy). Đơn phòng thí nghiệm 4–12 bộ cung cấp trong 3–4 tuần.",
        installation: "Kỹ sư SM-LAB trực tiếp bàn giao, cố định mặt bàn và hiệu chuẩn tọa độ tại phòng thí nghiệm khu vực miền Bắc hoặc hướng dẫn nghiệm thu từ xa toàn quốc.",
        training: "Đào tạo chuyển giao 01 ngày cho giảng viên và kỹ thuật viên phòng Lab về vận hành an toàn, gọi API Python và tích hợp ROS2.",
        warrantyMonths: 24,
        warrantyScope: "Bảo hành 24 tháng cho bộ điều khiển trung tâm và khung cơ khí chính; 12 tháng cho động cơ bước, đầu gắp servo và bơm hút chân không.",
      }),
      priceVnd: 18500000,
      costVnd: 10200000,
      unit: "Bộ",
      status: "PUBLISHED",
      featured: true,
      imageUrl: "/images/products/sml-rob-arm02.jpg",
      stockQty: 14,
      minStockQty: 5,
    },
    {
      sku: "SML-LAB-PHY03",
      slug: "bo-thi-nghiem-vat-ly-cam-bien-so-stem",
      name: "Bộ thí nghiệm vật lý cảm biến số SM-PhyLab",
      category: "LAB_EQUIPMENT",
      summary: "Thiết bị thu thập dữ liệu thí nghiệm thời gian thực với 6 cổng cảm biến tự nhận dạng, vẽ đồ thị trực tiếp trên máy tính và máy tính bảng.",
      description: "SM-PhyLab giúp số hóa các bài thí nghiệm Vật lý và Khoa học Tự nhiên bậc THCS/THPT: học sinh quan sát trực quan đồ thị lực, gia tốc, nhiệt độ, ánh sáng và điện áp ngay trong lúc thao tác thí nghiệm.",
      specsJson: JSON.stringify({
        "Tốc độ lấy mẫu tối đa": "10.000 mẫu/giây · Độ phân giải ADC 16-bit",
        "Số kênh đầu vào": "6 cổng cảm biến chuẩn công nghiệp tự động nhận dạng đầu dò",
        "Kết nối hiển thị": "USB-C & Bluetooth 5.0 LE (tương thích trình duyệt Web, Windows, iPad)",
        "Nguồn điện": "Pin sạc LiFePO4 4000mAh an toàn cao (sử dụng liên tục ~10–12 tiết học)",
        "Vỏ bảo vệ": "Nhựa kỹ thuật ABS/PC cách điện kèm viền chống va đập mặt bàn",
      }),
      galleryJson: JSON.stringify([
        { url: "/images/products/sml-lab-phy03.jpg", caption: "Góc tổng thể — Bộ thu thập dữ liệu SM-PhyLab và các đầu dò cảm biến vật lý" },
        { url: "/images/products/sml-lab-phy03-detail.jpg", caption: "Thực nghiệm đo biến thiên nhiệt độ và vẽ đồ thị thời gian thực trên máy tính" },
        { url: "/images/company/stem-lab-deployment.jpg", caption: "Hướng dẫn giáo viên tổ Khoa học Tự nhiên khai thác thiết bị tại phòng bộ môn" },
      ]),
      audienceJson: JSON.stringify({
        audiences: [
          "Phòng bộ môn Vật lý & Khoa học Tự nhiên tại các trường THCS và THPT",
          "Trường Sư phạm đào tạo giáo viên KHTN & Trung tâm thực nghiệm STEM",
          "Câu lạc bộ nghiên cứu khoa học học sinh phổ thông",
        ],
        applications: [
          "Khảo sát chuyển động thẳng biến đổi đều, định luật II Newton và va chạm cơ học",
          "Đo đặc tuyến dòng điện – hiệu điện thế, cảm ứng điện từ và dao động sóng âm",
          "Theo dõi quá trình truyền nhiệt, bức xạ ánh sáng và thông số môi trường",
        ],
        benefits: [
          "Tự động nhận diện cảm biến khi cắm, rút ngắn thời gian chuẩn bị đầu tiết xuống dưới 3 phút",
          "Phần mềm giao diện tiếng Việt chạy ngay trên trình duyệt Web không cần cài đặt phức tạp",
          "Pin LiFePO4 tuổi thọ cao và an toàn cháy nổ vượt trội trong môi trường học đường",
        ],
      }),
      packageItemsJson: JSON.stringify({
        standard: [
          { qty: "01 máy", name: "Bộ thu thập dữ liệu trung tâm SM-PhyLab 6 kênh tích hợp pin LiFePO4", note: "Có màn hình báo trạng thái pin và kênh đo" },
          { qty: "05 đầu dò", name: "Bộ cảm biến vật lý cốt lõi: Lực (±50N), Nhiệt độ inox, Ánh sáng, Điện áp (±15V), Dòng điện (±2A)", note: "Đã hiệu chuẩn sẵn tại xưởng" },
          { qty: "01 bộ", name: "Cáp kết nối USB-C, Sạc chuẩn 5V & Bộ gá kẹp đầu dò lên giá thí nghiệm", note: "Tương thích chân đế vật lý phổ thông sẵn có của trường" },
          { qty: "01 hộp", name: "Hộp bảo quản chuyên dụng chia ngăn chống ẩm", note: "Bảo vệ đầu dò nhạy cảm" },
          { qty: "01 cuốn", name: "Tài liệu hướng dẫn 18 bài thí nghiệm Vật lý & KHTN theo chương trình GDPT 2018", note: "Kèm phiếu báo cáo thực hành mẫu cho học sinh" },
        ],
        optional: [
          "Đầu dò khoảng cách siêu âm, cảm biến từ trường Hall & cảm biến áp suất khí",
          "Cổng quang học (Photogate) kép đo thời gian chuyển động chính xác tới 0.1 ms",
        ],
      }),
      documentsJson: JSON.stringify([
        {
          title: "Phiếu thông số kỹ thuật hệ thống SM-PhyLab & dải đo cảm biến",
          type: "Thông số kỹ thuật",
          format: "Bản xem & In PDF",
          url: "/tai-lieu-san-pham/bo-thi-nghiem-vat-ly-cam-bien-so-stem?doc=datasheet",
          summary: "Độ phân giải từng đầu dò, tần số lấy mẫu và cấu hình phần mềm vẽ đồ thị.",
        },
        {
          title: "Hướng dẫn thao tác thí nghiệm & bảo quản đầu dò SM-PhyLab",
          type: "Hướng dẫn sử dụng",
          format: "Bản xem & In PDF",
          url: "/tai-lieu-san-pham/bo-thi-nghiem-vat-ly-cam-bien-so-stem?doc=manual",
          summary: "Cách kết nối trình duyệt Web/Bluetooth, lấy điểm không (Zero) cho cảm biến lực và sạc pin.",
        },
      ]),
      fulfillmentJson: JSON.stringify({
        leadTime: "Đơn mẫu 1–5 bộ giao trong 3–5 ngày làm việc. Đơn trang bị đồng bộ phòng bộ môn 12–24 bộ bàn giao trong 2–3 tuần.",
        installation: "Giao tận trường và hỗ trợ kiểm tra tương thích với máy chiếu, máy tính phòng bộ môn hiện hữu.",
        training: "Tập huấn thực hành 01 ngày cho tổ giáo viên Vật lý / KHTN thực hiện trọn vẹn các bài thí nghiệm trọng tâm.",
        warrantyMonths: 24,
        warrantyScope: "Bảo hành 24 tháng cho bộ thu thập dữ liệu trung tâm SM-PhyLab; 12 tháng cho các đầu dò cảm biến rời và cáp tín hiệu.",
      }),
      priceVnd: 12900000,
      costVnd: 7100000,
      unit: "Bộ",
      status: "PUBLISHED",
      featured: true,
      imageUrl: "/images/products/sml-lab-phy03.jpg",
      stockQty: 24,
      minStockQty: 10,
    },
    {
      sku: "SML-IOT-GW04",
      slug: "bo-thu-thap-du-lieu-iot-cong-nghiep-sml-gw400",
      name: "Gateway IoT công nghiệp SML-GW400 (Modbus/LoRaWAN)",
      category: "IOT_MODULE",
      summary: "Thiết bị thu thập dữ liệu công nghiệp đa giao thức RS485 Modbus, Ethernet và LoRa gắn thanh DIN cho nhà máy, tòa nhà và trạm quan trắc.",
      description: "Phát triển bởi đội ngũ R&D SM-LAB với mạch cách ly quang chống nhiễu công nghiệp trên cổng RS485, vỏ nhôm đùn tản nhiệt gắn thanh DIN-Rail tủ điện, hỗ trợ lưu đệm dữ liệu nội bộ khi gián đoạn đường truyền mạng.",
      specsJson: JSON.stringify({
        "Kiến trúc xử lý": "ARM Cortex-A7 công nghiệp + Vi điều khiển phụ trợ thời gian thực",
        "Cổng giao tiếp vật lý": "2 × RS485 cách ly quang, 2 × Ethernet RJ45, 2 × DI/DO cách ly",
        "Truyền thông không dây": "Wi-Fi công nghiệp, LoRa 923MHz (tùy chọn khe cắm 4G LTE)",
        "Giao thức hỗ trợ": "Modbus RTU/TCP, MQTT/MQTTs, HTTP REST API",
        "Cơ khí & Môi trường": "Vỏ nhôm аноd hóa chuẩn IP54 gắn DIN-Rail 35mm · Nhiệt độ -10°C đến +65°C",
        "Nguồn cấp tủ điện": "DC 12V – 24V dải rộng có bảo vệ ngược cực và xung áp",
      }),
      galleryJson: JSON.stringify([
        { url: "/images/products/sml-iot-gw04.jpg", caption: "Góc tổng thể — Gateway SML-GW400 vỏ nhôm nguyên khối kèm ăng-ten và cầu đấu rời" },
        { url: "/images/products/sml-iot-gw04-detail.jpg", caption: "Cận cảnh lắp đặt trên thanh DIN tủ điện cùng cầu đấu tín hiệu RS485 Modbus" },
        { url: "/images/company/workshop-electronics-3d.jpg", caption: "Đo kiểm thông mạch và chạy thử tải liên tục (burn-in) tại xưởng kỹ thuật SM-LAB" },
      ]),
      audienceJson: JSON.stringify({
        audiences: [
          "Doanh nghiệp sản xuất cần giám sát điện năng, nhiệt ẩm kho xưởng & trạng thái máy",
          "Đơn vị tích hợp hệ thống tự động hóa (System Integrator) & nông nghiệp công nghệ cao",
          "Phòng thí nghiệm Đại học giảng dạy mạng truyền thông công nghiệp Modbus / IIoT",
        ],
        applications: [
          "Đọc dữ liệu đồng hồ đo điện đa năng, biến tần, PLC và cảm biến môi trường RS485",
          "Đẩy dữ liệu thời gian thực về máy chủ nội bộ (On-Premise) hoặc Cloud qua MQTTs",
          "Cảnh báo mất pha, quá nhiệt kho lạnh hoặc vượt ngưỡng tiêu thụ năng lượng",
        ],
        benefits: [
          "Chủ động tùy biến firmware & bảng thanh ghi Modbus theo đúng thiết bị hiện trường của nhà máy",
          "Bộ nhớ đệm lưu giữ dữ liệu khi mất mạng Internet và tự đồng bộ bù khi có mạng trở lại",
          "Hỗ trợ kỹ thuật trực tiếp từ kỹ sư thiết kế phần cứng tại Hà Nội, không phụ thuộc hãng ngoại",
        ],
      }),
      packageItemsJson: JSON.stringify({
        standard: [
          { qty: "01 thiết bị", name: "Bộ Gateway IoT Công nghiệp SML-GW400 vỏ nhôm kèm ngàm cài DIN-Rail 35mm", note: "Đã kiểm thử burn-in 48 giờ" },
          { qty: "01 bộ", name: "Cầu đấu dây dạng rút (Pluggable Terminal Block) cho nguồn 12–24V & 2 kênh RS485", note: "Thuận tiện đấu nối và bảo trì trong tủ điện" },
          { qty: "01 chiếc", name: "Ăng-ten thu phát không dây khớp nối SMA tiêu chuẩn", note: "Tương thích dải tần cấu hình" },
          { qty: "01 bản", name: "Biên bản xuất xưởng kèm tài liệu cấu hình giao diện Web & mẫu cấu trúc bản tin MQTT", note: "Kèm thông tin đăng nhập mặc định riêng" },
        ],
        optional: [
          "Bộ nguồn tổ ong gắn thanh DIN-Rail 24V DC công nghiệp",
          "Cảm biến nhiệt ẩm công nghiệp RS485 hoặc đồng hồ đo điện năng 3 pha Modbus",
          "Dịch vụ cấu hình sẵn danh sách thanh ghi Modbus theo sơ đồ tủ điện của khách hàng",
        ],
      }),
      documentsJson: JSON.stringify([
        {
          title: "Phiếu thông số kỹ thuật & Sơ đồ chân đấu nối SML-GW400",
          type: "Thông số kỹ thuật",
          format: "Bản xem & In PDF",
          url: "/tai-lieu-san-pham/bo-thu-thap-du-lieu-iot-cong-nghiep-sml-gw400?doc=datasheet",
          summary: "Sơ đồ cầu đấu RS485 A/B, dải nguồn 12–24V DC, kích thước lắp tủ điện và giao thức hỗ trợ.",
        },
        {
          title: "Hướng dẫn lắp đặt tủ điện & cấu hình mạng SML-GW400",
          type: "Hướng dẫn sử dụng",
          format: "Bản xem & In PDF",
          url: "/tai-lieu-san-pham/bo-thu-thap-du-lieu-iot-cong-nghiep-sml-gw400?doc=manual",
          summary: "Quy tắc nối đất chống nhiễu cáp xoắn đôi RS485, truy cập trang cấu hình nội bộ và kiểm tra kết nối.",
        },
      ]),
      fulfillmentJson: JSON.stringify({
        leadTime: "Đơn thử nghiệm 1–10 thiết bị giao trong 3–5 ngày làm việc. Lô dự án nhà máy 20–150 thiết bị sản xuất & test tải 48h trong 3–5 tuần.",
        installation: "Bàn giao kèm sơ đồ đấu dây chi tiết cho đội cơ điện nhà máy, hoặc kỹ sư SM-LAB khảo sát và lắp đặt tận nơi theo hợp đồng giải pháp.",
        training: "Hướng dẫn kỹ sư vận hành nhà máy cấu hình thanh ghi Modbus, thiết lập MQTT broker và chẩn đoán trạng thái kết nối.",
        warrantyMonths: 24,
        warrantyScope: "Bảo hành chính hãng 24 tháng đối với thân máy Gateway SML-GW400; hỗ trợ cập nhật bản vá bảo mật firmware miễn phí.",
      }),
      priceVnd: 6800000,
      costVnd: 3400000,
      unit: "Thiết bị",
      status: "PUBLISHED",
      featured: true,
      imageUrl: "/images/products/sml-iot-gw04.jpg",
      stockQty: 42,
      minStockQty: 15,
    },
    {
      sku: "SML-KIT-AUTO05",
      slug: "xe-tu-hanh-ai-vision-sml-rover",
      name: "Xe tự hành AI Vision SML-Rover Edu",
      category: "ROBOTICS",
      summary: "Nền tảng robot di động đa hướng tích hợp LiDAR 2D, Camera góc rộng và khung nhôm mở cho giảng dạy SLAM, ROS2 và thị giác máy tính.",
      description: "SML-Rover Edu sử dụng khung hợp kim nhôm cứng vững, 4 bánh Mecanum điều khiển độc lập qua động cơ DC có Encoder, sẵn sàng kết nối máy tính nhúng Raspberry Pi 5 hoặc Jetson Orin Nano phục vụ đồ án xe tự hành và AI.",
      specsJson: JSON.stringify({
        "Tương thích máy tính nhúng": "Raspberry Pi 5 / NVIDIA Jetson Orin Nano (có sẵn mạch nguồn 5V/5A & 12V)",
        "Cảm biến định vị & thị giác": "LiDAR quét 360° bán kính 12m, Camera góc rộng 160°, IMU 9 trục",
        "Hệ truyền động": "4 × Động cơ DC 12V có Encoder vuông góc + Bánh xe đa hướng Mecanum",
        "Phần mềm & Mô phỏng": "Ubuntu / ROS2, OpenCV, bản đồ SLAM 2D & mô hình URDF Gazebo",
        "Nguồn pin": "Pin sạc 12V kèm bộ sạc cân bằng có mạch bảo vệ quá xả",
      }),
      galleryJson: JSON.stringify([
        { url: "/images/products/sml-kit-auto05.jpg", caption: "Góc tổng thể — Xe tự hành SML-Rover Edu với tháp LiDAR 2D, camera trước và bánh Mecanum" },
        { url: "/images/company/engineering-team.jpg", caption: "Kiểm tra bo mạch điều khiển động cơ cầu H và giao tiếp cảm biến tại phòng R&D" },
        { url: "/images/company/workshop-electronics-3d.jpg", caption: "Gia công chi tiết gá đỡ cảm biến và lắp ráp khung gầm tại xưởng SM-LAB" },
      ]),
      audienceJson: JSON.stringify({
        audiences: [
          "Sinh viên & Giảng viên đại học ngành Cơ điện tử, Khoa học Máy tính, Trí tuệ Nhân tạo",
          "Đội tuyển thi đấu Robotics & CLB nghiên cứu xe tự hành học sinh – sinh viên",
          "Phòng thí nghiệm R&D thử nghiệm thuật toán điều hướng robot trong nhà",
        ],
        applications: [
          "Xây dựng bản đồ môi trường 2D (SLAM) và tự động tìm đường tránh vật cản",
          "Huấn luyện mô hình nhận diện biển báo, bám làn đường và đi theo mục tiêu",
          "Thực hành điều khiển động học robot di động đa hướng (Omnidirectional Kinematics)",
        ],
        benefits: [
          "Mặt sàn nhôm đục lỗ tiêu chuẩn giúp sinh viên dễ dàng gắn thêm cảm biến hoặc tay gắp nhỏ",
          "Tách riêng tầng điều khiển động cơ thời gian thực và tầng xử lý AI, dễ gỡ lỗi từng phần",
          "Cung cấp sẵn gói cấu hình ROS2 mẫu giúp rút ngắn thời gian dựng khung phần mềm ban đầu",
        ],
      }),
      packageItemsJson: JSON.stringify({
        standard: [
          { qty: "01 xe", name: "Khung xe SML-Rover Edu lắp sẵn 4 động cơ Encoder, bánh Mecanum & mạch điều khiển động cơ", note: "Đã cân chỉnh chiều quay và hệ số xung Encoder" },
          { qty: "01 cụm", name: "Cảm biến quét laser LiDAR 2D 360° & Camera góc rộng gắn gá bảo vệ", note: "Kèm cáp giao tiếp USB tốc độ cao" },
          { qty: "01 bộ", name: "Khối pin sạc 12V tích hợp mạch bảo vệ BMS & Bộ sạc tiêu chuẩn", note: "Có công tắc nguồn tổng và còi báo pin yếu" },
          { qty: "01 gói", name: "Tài liệu kiến trúc phần cứng + Image phần mềm mẫu ROS2 & mã nguồn điều khiển cơ sở", note: "Lưu ý: Máy tính nhúng Raspberry Pi / Jetson chọn theo cấu hình báo giá" },
        ],
        optional: [
          "Tích hợp sẵn Raspberry Pi 5 (8GB RAM) + thẻ nhớ công nghiệp cài sẵn Ubuntu/ROS2",
          "Tích hợp sẵn NVIDIA Jetson Orin Nano cho các bài toán suy luận mạng nơ-ron tốc độ cao",
          "Bộ sa bàn đường thử và biển báo tiêu chuẩn cho lớp thực hành xe tự hành",
        ],
      }),
      documentsJson: JSON.stringify([
        {
          title: "Phiếu thông số kỹ thuật & Kiến trúc kết nối SML-Rover Edu",
          type: "Thông số kỹ thuật",
          format: "Bản xem & In PDF",
          url: "/tai-lieu-san-pham/xe-tu-hanh-ai-vision-sml-rover?doc=datasheet",
          summary: "Thông số cơ khí khung gầm, giao tiếp UART/USB với máy tính nhúng và cấu hình cảm biến.",
        },
        {
          title: "Hướng dẫn sạc pin an toàn & khởi chạy thử nghiệm SML-Rover Edu",
          type: "Hướng dẫn sử dụng",
          format: "Bản xem & In PDF",
          url: "/tai-lieu-san-pham/xe-tu-hanh-ai-vision-sml-rover?doc=manual",
          summary: "Quy trình kê cao bánh xe khi test động cơ lần đầu, đọc dữ liệu LiDAR và bảo quản pin.",
        },
      ]),
      fulfillmentJson: JSON.stringify({
        leadTime: "Đơn 1–3 bộ lắp ráp & cân chỉnh trong 5–7 ngày làm việc. Đơn phòng thí nghiệm 5–15 bộ giao trong 3–4 tuần.",
        installation: "Bàn giao hoàn chỉnh kèm kiểm thử chạy mẫu trực tiếp hoặc qua phiên hỗ trợ kỹ thuật trực tuyến.",
        training: "Hướng dẫn giảng viên/sinh viên kết nối SSH, khởi chạy node ROS2 cơ bản và hiệu chuẩn thông số PID động cơ.",
        warrantyMonths: 12,
        warrantyScope: "Bảo hành 12 tháng đối với bo mạch điều khiển động cơ, mô-đun LiDAR và camera (không bao gồm hao mòn lốp xe và va chạm cơ học khi chạy thử).",
      }),
      priceVnd: 14200000,
      costVnd: 8300000,
      unit: "Bộ",
      status: "PUBLISHED",
      featured: false,
      imageUrl: "/images/products/sml-kit-auto05.jpg",
      stockQty: 9,
      minStockQty: 10,
    },
    {
      sku: "SML-3D-PROTO06",
      slug: "dich-vu-tao-mau-nhanh-in-3d-cong-nghiep",
      name: "Gói gia công tạo mẫu nhanh và in 3D kỹ thuật",
      category: "3D_SERVICE",
      summary: "Dịch vụ thiết kế cơ khí CAD, tối ưu kết cấu lắp ghép và gia công in 3D FDM/SLA bằng nhựa kỹ thuật PETG, ABS, PA-CF, Resin chịu lực.",
      description: "Xưởng tạo mẫu In 3D kỹ thuật tại SM-LAB nhận gia công từ 01 nguyên mẫu thử nghiệm đến lô nhỏ hàng trăm chi tiết vỏ hộp thiết bị điện tử, đồ gá kiểm tra (test jig) và phụ tùng cơ khí thay thế cho phòng Lab, doanh nghiệp.",
      specsJson: JSON.stringify({
        "Công nghệ gia công": "FDM nhựa kỹ thuật buồng nhiệt kín & SLA Resin độ phân giải cao",
        "Dung sai kích thước tiêu chuẩn": "±0.15 mm (FDM) · ±0.05 mm (SLA chi tiết nhỏ)",
        "Vật liệu sẵn kho": "PLA+, PETG chống ẩm, ABS/ASA chịu nhiệt, Nylon sợi Carbon (PA-CF), Tough Resin",
        "Định dạng tệp nhận gia công": "STEP (.stp), IGES, Parasolid, STL, 3MF hoặc bản vẽ 2D/mẫu vật lý",
        "Gia công hoàn thiện sau in": "Ép ren đồng (Heat-set insert) M2–M5, làm sạch bavia & kiểm tra lắp ghép thử",
      }),
      galleryJson: JSON.stringify([
        { url: "/images/products/sml-3d-proto06.jpg", caption: "Chi tiết vỏ hộp điện tử PETG ép sẵn tán đồng và khớp cơ khí PA-CF đo kiểm bằng thước cặp" },
        { url: "/images/company/workshop-electronics-3d.jpg", caption: "Khu vực máy in 3D buồng kín và bàn hoàn thiện cơ khí tại xưởng SM-LAB" },
        { url: "/images/company/engineering-team.jpg", caption: "Kỹ sư kiểm tra lắp ghép thực tế bo mạch điện tử vào vỏ in 3D trước khi giao khách" },
      ]),
      audienceJson: JSON.stringify({
        audiences: [
          "Doanh nghiệp & Nhóm R&D cần làm vỏ thiết bị điện tử lô nhỏ chưa mở khuôn ép nhựa",
          "Kỹ sư nhà máy cần chế tạo đồ gá lắp ráp, jig kiểm tra mạch (PCB Test Jig)",
          "Giảng viên, sinh viên & trường học cần chế tạo chi tiết cơ khí đặc thù cho đề tài nghiên cứu",
        ],
        applications: [
          "Chế tạo vỏ thiết bị IoT gắn tường / gắn thanh DIN có sẵn trụ bắt vít và khe thoáng nhiệt",
          "In chi tiết chịu lực bằng nhựa pha sợi carbon (PA-CF) cho khớp robot và cơ cấu máy",
          "Thiết kế ngược (Reverse Engineering) từ chi tiết nhựa bị gãy hỏng để in thay thế",
        ],
        benefits: [
          "Kỹ sư cơ khí – điện tử rà soát miễn phí độ dày thành, hướng lớp in và khe hở lắp ghép trước khi in",
          "Hỗ trợ đóng sẵn đai ốc đồng (brass insert) giúp bắt vít tháo lắp nhiều lần không tuôn ren",
          "Tiết kiệm toàn bộ chi phí khuôn mẫu ban đầu khi thử nghiệm thị trường lô 5–200 sản phẩm",
        ],
      }),
      packageItemsJson: JSON.stringify({
        standard: [
          { qty: "Theo đơn", name: "Chi tiết in 3D hoàn thiện đúng vật liệu & tỷ lệ đặc (infill) đã thống nhất", note: "Đã tháo cấu trúc đỡ (support) và vệ sinh bề mặt cơ bản" },
          { qty: "01 bản", name: "Phiếu kiểm tra kích thước các chiều lắp ghép quan trọng bằng thước đo cơ khí", note: "Đảm bảo lắp vừa bo mạch / trục cơ khí của khách hàng" },
          { qty: "01 lần", name: "Tư vấn tối ưu thiết kế cho công nghệ in 3D (DFAM) trước khi chạy máy", note: "Giúp tăng độ bền tách lớp và giảm thời gian in" },
        ],
        optional: [
          "Thiết kế 3D CAD trọn gói từ bo mạch PCB thật hoặc bản phác thảo ý tưởng",
          "Gia công ép nhiệt tán ren đồng M2 / M2.5 / M3 / M4 tại các trụ bắt vít",
          "Ký thỏa thuận bảo mật kiểu dáng & tệp thiết kế kỹ thuật (NDA) cho dự án doanh nghiệp",
        ],
      }),
      documentsJson: JSON.stringify([
        {
          title: "Phiếu thông số dung sai & tiêu chuẩn thiết kế file in 3D tại SM-LAB",
          type: "Thông số kỹ thuật",
          format: "Bản xem & In PDF",
          url: "/tai-lieu-san-pham/dich-vu-tao-mau-nhanh-in-3d-cong-nghiep?doc=datasheet",
          summary: "Độ dày vách tối thiểu khuyến nghị, khe hở lắp ghép và bảng vật liệu sẵn có.",
        },
        {
          title: "Hướng dẫn chọn vật liệu in 3D kỹ thuật: PLA+, PETG, ABS hay PA-CF?",
          type: "Cẩm nang kỹ thuật",
          format: "Thư viện Tài nguyên",
          url: "/tai-nguyen",
          summary: "So sánh nhiệt độ làm việc, độ bền va đập và môi trường sử dụng phù hợp.",
        },
      ]),
      fulfillmentJson: JSON.stringify({
        leadTime: "Mẫu đơn lẻ giao nhanh trong 24–72 giờ sau khi chốt file STEP/STL. Lô nhỏ 20–200 vỏ thiết bị hoàn thiện trong 5–12 ngày làm việc.",
        installation: "Đóng gói chống trầy xước giao tận nơi; hỗ trợ lắp thử trực tiếp lên bo mạch mẫu của khách hàng tại văn phòng/xưởng SM-LAB.",
        training: "Tư vấn kỹ thuật trực tiếp về cách bố trí ngàm sập, trụ vít và hướng chịu lực để tối ưu chi phí cho các đợt sản xuất tiếp theo.",
        warrantyMonths: 12,
        warrantyScope: "Cam kết in lại miễn phí 100% trong 07 ngày nếu chi tiết bị cong vênh, tách lớp hoặc sai lệch kích thước vượt dung sai đã cam kết trên báo giá.",
      }),
      priceVnd: 1500000,
      costVnd: 620000,
      unit: "Gói",
      status: "PUBLISHED",
      featured: false,
      imageUrl: "/images/products/sml-3d-proto06.jpg",
      stockQty: 999,
      minStockQty: 10,
    },
  ];

  const products: Record<string, string> = {};
  await addStemProducts(prisma);
  await loadSlides();
  for (const p of productsData) {
    const created = await prisma.product.upsert({
      where: { sku: p.sku },
      update: {
        name: p.name,
        summary: p.summary,
        description: p.description,
        specsJson: p.specsJson,
        galleryJson: p.galleryJson,
        audienceJson: p.audienceJson,
        packageItemsJson: p.packageItemsJson,
        documentsJson: p.documentsJson,
        fulfillmentJson: p.fulfillmentJson,
        imageUrl: p.imageUrl,
        stockQty: p.stockQty,
        priceVnd: p.priceVnd,
      },
      create: p,
    });
    products[p.sku] = created.id;
  }

  // 5. Leads (M04)
  const leadsData = [
    {
      code: "LD-2026-014",
      source: "WEBSITE_RFQ",
      contactName: "Cô Vũ Ngọc Linh",
      organization: "Trường Phổ thông Liên cấp Vinschool Smart City",
      email: "linh.vn@vinschool.edu.vn",
      phone: "0966 334 556",
      interestType: "SOLUTION",
      itemsJson: JSON.stringify([
        { sku: "SML-KIT-IOT01", name: "Bộ KIT Thực hành IoT & AIoT ESP32-S3 Pro", qty: 40 },
        { sku: "SML-ROB-ARM02", name: "Cánh tay Robot Giáo dục 6 Bậc Tự do SML-Arm6", qty: 6 },
      ]),
      budgetRange: "500 triệu – 1 tỷ VND",
      message: "Nhà trường cần khảo sát thiết kế trọn gói 02 phòng STEM Makerspace cho khối THCS & THPT trong quý II.",
      status: "QUALIFIED",
      priority: "HIGH",
      assignedToId: users["NV-002"],
      customerId: customers["KH-2026-005"],
    },
    {
      code: "LD-2026-015",
      source: "WEBSITE_RFQ",
      contactName: "ThS. Hoàng Anh Đức",
      organization: "Trường Đại học Công nghiệp Hà Nội",
      email: "duc.ha@haui.edu.vn",
      phone: "0915 778 234",
      interestType: "PRODUCT",
      itemsJson: JSON.stringify([
        { sku: "SML-IOT-GW04", name: "Gateway IoT Công nghiệp SML-GW400", qty: 25 },
      ]),
      budgetRange: "150 – 300 triệu VND",
      message: "Cần báo giá chi tiết và datasheet thiết bị SML-GW400 phục vụ đề tài nghiên cứu tự động hóa.",
      status: "NEW",
      priority: "HIGH",
      assignedToId: users["NV-002"],
    },
    {
      code: "LD-2026-016",
      source: "HOTLINE",
      contactName: "Ông Nguyễn Tiến Dũng",
      organization: "Công ty TNHH Thiết bị Y tế MedCore",
      email: "dung.nt@medcore.vn",
      phone: "0903 445 889",
      interestType: "CUSTOM_RD",
      itemsJson: JSON.stringify([
        { sku: "SML-3D-PROTO06", name: "Gói Gia công Tạo mẫu Nhanh & In 3D Kỹ thuật", qty: 10 },
      ]),
      budgetRange: "80 – 150 triệu VND",
      message: "Đặt thiết kế mạch điều khiển bơm tiêm tự động và in 3D thử nghiệm 30 bộ vỏ ABS.",
      status: "QUOTED",
      priority: "MEDIUM",
      assignedToId: users["NV-003"],
    },
  ];

  for (const l of leadsData) {
    await prisma.lead.upsert({
      where: { code: l.code },
      update: { status: l.status },
      create: l,
    });
  }

  // 6. Quotations (M08 CPQ)
  await prisma.quotation.upsert({
    where: { code: "BG-2026-088" },
    update: {},
    create: {
      code: "BG-2026-088",
      title: "Báo giá Phòng Lab STEM Vật lý - IoT Giai đoạn 2",
      customerId: customers["KH-2026-001"],
      status: "APPROVED",
      subtotalVnd: BigInt(482000000),
      discountPct: 5,
      taxPct: 8,
      totalVnd: BigInt(494532000),
      validUntil: new Date("2027-01-31"),
      itemsJson: JSON.stringify([
        { sku: "SML-KIT-IOT01", name: "Bộ KIT Thực hành IoT ESP32-S3 Pro", qty: 50, unitPrice: 3450000 },
        { sku: "SML-LAB-PHY03", name: "Bộ Thí nghiệm Vật lý Cảm biến Số", qty: 20, unitPrice: 12900000 },
        { sku: "SML-ROB-ARM02", name: "Cánh tay Robot 6 DOF SML-Arm6", qty: 2, unitPrice: 18500000 },
      ]),
      notes: "Bao gồm tập huấn giáo viên 02 ngày và bảo hành tận nơi 24 tháng.",
    },
  });

  await prisma.quotation.upsert({
    where: { code: "BG-2026-089" },
    update: {},
    create: {
      code: "BG-2026-089",
      title: "Báo giá Cấu hình Makerspace Vinschool Smart City",
      customerId: customers["KH-2026-005"],
      status: "SENT",
      subtotalVnd: BigInt(625000000),
      discountPct: 8,
      taxPct: 8,
      totalVnd: BigInt(621000000),
      validUntil: new Date("2027-01-20"),
      itemsJson: JSON.stringify([
        { sku: "SML-KIT-IOT01", name: "Bộ KIT Thực hành IoT ESP32-S3 Pro", qty: 40, unitPrice: 3450000 },
        { sku: "SML-ROB-ARM02", name: "Cánh tay Robot 6 DOF SML-Arm6", qty: 6, unitPrice: 18500000 },
        { sku: "SML-KIT-AUTO05", name: "Xe Tự hành AI Vision SML-Rover", qty: 12, unitPrice: 14200000 },
      ]),
      notes: "Đề xuất phương án bàn giao chia 2 đợt trước khai giảng.",
    },
  });

  // 7. Contracts (M09)
  await prisma.contract.upsert({
    where: { code: "HD-2026-021" },
    update: {},
    create: {
      code: "HD-2026-021",
      title: "HĐ Cung cấp & Lắp đặt Phòng Lab STEM THPT Chuyên KHTN",
      customerId: customers["KH-2026-001"],
      valueVnd: BigInt(494532000),
      paidVnd: BigInt(247266000),
      status: "ACTIVE",
      signedDate: new Date("2026-10-15"),
      endDate: new Date("2027-01-15"),
      milestonesJson: JSON.stringify([
        { name: "Đợt 1: Tạm ứng 50% ký HĐ", pct: 50, status: "PAID" },
        { name: "Đợt 2: Bàn giao thiết bị & lắp đặt", pct: 40, status: "PENDING" },
        { name: "Đợt 3: Nghiệm thu & đào tạo", pct: 10, status: "PENDING" },
      ]),
    },
  });

  await prisma.contract.upsert({
    where: { code: "HD-2026-022" },
    update: {},
    create: {
      code: "HD-2026-022",
      title: "HĐ Nghiên cứu & Sản xuất 150 Gateway IoT SML-GW400",
      customerId: customers["KH-2026-004"],
      valueVnd: BigInt(960000000),
      paidVnd: BigInt(576000000),
      status: "ACTIVE",
      signedDate: new Date("2026-09-01"),
      endDate: new Date("2026-12-30"),
      milestonesJson: JSON.stringify([
        { name: "Đợt 1: Phê duyệt nguyên mẫu EVT", pct: 30, status: "PAID" },
        { name: "Đợt 2: Sản xuất lô pilot 50 bộ", pct: 30, status: "PAID" },
        { name: "Đợt 3: Giao hàng 100 bộ hoàn thiện", pct: 40, status: "PENDING" },
      ]),
    },
  });

  // 8. Sales Orders (M10)
  await prisma.salesOrder.upsert({
    where: { code: "DH-2026-104" },
    update: {},
    create: {
      code: "DH-2026-104",
      customerId: customers["KH-2026-001"],
      status: "IN_PRODUCTION",
      totalVnd: BigInt(494532000),
      deliveryDate: new Date("2026-12-28"),
      shippingAddress: "182 Lương Thế Vinh, Thanh Xuân, Hà Nội",
      itemsJson: JSON.stringify([
        { sku: "SML-KIT-IOT01", qty: 50 },
        { sku: "SML-LAB-PHY03", qty: 20 },
      ]),
    },
  });

  await prisma.salesOrder.upsert({
    where: { code: "DH-2026-105" },
    update: {},
    create: {
      code: "DH-2026-105",
      customerId: customers["KH-2026-003"],
      status: "READY_TO_SHIP",
      totalVnd: BigInt(185000000),
      deliveryDate: new Date("2026-12-16"),
      shippingAddress: "Tầng 5, Tòa nhà Mac Plaza, Hà Đông, Hà Nội",
      itemsJson: JSON.stringify([{ sku: "SML-ROB-ARM02", qty: 10 }]),
    },
  });

  // 9. Projects (M05 + Workspace)
  const proj1 = await prisma.project.upsert({
    where: { code: "DA-2026-008" },
    update: {},
    create: {
      code: "DA-2026-008",
      name: "Triển khai Phòng Lab STEM Vật lý & IoT — THPT Chuyên KHTN",
      customerId: customers["KH-2026-001"],
      managerId: users["NV-003"],
      phase: "PRODUCTION",
      status: "ON_TRACK",
      progressPct: 72,
      budgetVnd: BigInt(320000000),
      spentVnd: BigInt(218000000),
      startDate: new Date("2026-10-18"),
      dueDate: new Date("2027-01-10"),
      description: "Sản xuất đồng bộ 50 bộ KIT IoT ESP32-S3, 20 bộ thí nghiệm Vật lý số, cấu hình hạ tầng mạng và đào tạo giáo viên.",
      tasksJson: JSON.stringify([
        { id: "T1", title: "Khảo sát mặt bằng & thiết kế sơ đồ phòng Lab", owner: "Lê Hoàng Nam", status: "DONE", due: "25/10/2026" },
        { id: "T2", title: "Hoàn thiện lắp ráp & QC 50 bộ SML-KIT-IOT01", owner: "Lê Hoàng Nam", status: "DONE", due: "30/11/2026" },
        { id: "T3", title: "In 3D 20 bộ vỏ cảm biến SM-PhyLab PETG", owner: "Vũ Đức Thịnh", status: "IN_PROGRESS", due: "18/12/2026" },
        { id: "T4", title: "Lắp đặt tại trường & tập huấn giáo viên", owner: "Trần Thu Hà", status: "TODO", due: "05/01/2027" },
      ]),
    },
  });

  const proj2 = await prisma.project.upsert({
    where: { code: "DA-2026-009" },
    update: {},
    create: {
      code: "DA-2026-009",
      name: "R&D & Sản xuất Lô 150 Gateway IoT SML-GW400 — VietTech",
      customerId: customers["KH-2026-004"],
      managerId: users["NV-003"],
      phase: "DEPLOYMENT",
      status: "AT_RISK",
      progressPct: 84,
      budgetVnd: BigInt(610000000),
      spentVnd: BigInt(542000000),
      startDate: new Date("2026-09-05"),
      dueDate: new Date("2026-12-28"),
      description: "Thiết kế mạch công nghiệp, kiểm thử EMC, viết firmware LoRaWAN/Modbus và sản xuất bàn giao 150 thiết bị.",
      tasksJson: JSON.stringify([
        { id: "T1", title: "Thiết kế PCB Rev 2.3 & đặt gia công SMT", owner: "Lê Hoàng Nam", status: "DONE", due: "10/10/2026" },
        { id: "T2", title: "Kiểm thử độ bền nhiệt & chống nhiễu RS485", owner: "Lê Hoàng Nam", status: "DONE", due: "15/11/2026" },
        { id: "T3", title: "Test Burn-in 48h lô 100 thiết bị cuối", owner: "Phạm Quốc Anh", status: "IN_PROGRESS", due: "20/12/2026" },
      ]),
    },
  });

  // 10. R&D / PLM Engineering Docs (M16-M18)
  const docsData = [
    { code: "PLM-PCB-041", title: "Sơ đồ nguyên lý & PCB 4 lớp ESP32-S3 Pro (Rev 3.2)", category: "PCB_SCHEMATIC", version: "v3.2", status: "RELEASED", productId: products["SML-KIT-IOT01"], projectId: proj1.id, authorName: "Lê Hoàng Nam", fileSize: "14.8 MB" },
    { code: "PLM-CAD-082", title: "Bản vẽ STEP vỏ bảo vệ cảm biến SM-PhyLab", category: "CAD_3D", version: "v2.1", status: "RELEASED", productId: products["SML-LAB-PHY03"], projectId: proj1.id, authorName: "Vũ Đức Thịnh", fileSize: "38.2 MB" },
    { code: "PLM-FW-119", title: "Firmware Gateway SML-GW400 Modbus/LoRaWAN OTA", category: "FIRMWARE", version: "v1.8.4", status: "IN_REVIEW", productId: products["SML-IOT-GW04"], projectId: proj2.id, authorName: "Lê Hoàng Nam", fileSize: "4.1 MB" },
    { code: "PLM-SOP-015", title: "Quy trình Kiểm định QMS & Gắn mã Serial SML-Arm6", category: "SOP", version: "v1.4", status: "RELEASED", productId: products["SML-ROB-ARM02"], authorName: "Nguyễn Minh Khôi", fileSize: "2.9 MB" },
  ];
  for (const d of docsData) {
    await prisma.engineeringDoc.upsert({ where: { code: d.code }, update: {}, create: d });
  }

  // 11. BOM Items (M14-M15)
  const existingBom = await prisma.bomItem.count();
  if (existingBom === 0) {
    await prisma.bomItem.createMany({
      data: [
        { bomCode: "BOM-IOT01-R3", productId: products["SML-KIT-IOT01"], componentSku: "IC-ESP32-S3-WROOM", componentName: "Module ESP32-S3-WROOM-1-N16R8", qtyPerUnit: 1, unit: "Cái", unitCostVnd: 135000, leadTimeDays: 7, stockAvailable: 240 },
        { bomCode: "BOM-IOT01-R3", productId: products["SML-KIT-IOT01"], componentSku: "SEN-BME280-BOSCH", componentName: "Cảm biến nhiệt độ/áp suất BME280", qtyPerUnit: 1, unit: "Cái", unitCostVnd: 68000, leadTimeDays: 10, stockAvailable: 185 },
        { bomCode: "BOM-IOT01-R3", productId: products["SML-KIT-IOT01"], componentSku: "DISP-OLED-130-I2C", componentName: "Màn hình OLED 1.3 inch SH1106", qtyPerUnit: 1, unit: "Cái", unitCostVnd: 82000, leadTimeDays: 5, stockAvailable: 95 },
        { bomCode: "BOM-IOT01-R3", productId: products["SML-KIT-IOT01"], componentSku: "CASE-PETG-IOT01", componentName: "Vỏ bảo vệ In 3D PETG Xám công nghiệp", qtyPerUnit: 1, unit: "Bộ", unitCostVnd: 45000, leadTimeDays: 2, stockAvailable: 42 },
        { bomCode: "BOM-ARM02-R2", productId: products["SML-ROB-ARM02"], componentSku: "MOT-NEMA17-CL", componentName: "Động cơ bước vòng kín NEMA17 + Encoder", qtyPerUnit: 6, unit: "Cái", unitCostVnd: 680000, leadTimeDays: 14, stockAvailable: 30 },
        { bomCode: "BOM-ARM02-R2", productId: products["SML-ROB-ARM02"], componentSku: "FIL-PACF-1KG", componentName: "Sợi in 3D Nylon Carbon PA-CF (kg)", qtyPerUnit: 1.4, unit: "kg", unitCostVnd: 1250000, leadTimeDays: 5, stockAvailable: 12 },
      ],
    });
  }

  // 12. 3D Print Farm Jobs (M19)
  const printJobsData = [
    { code: "3D-2026-201", printerName: "PRINTER-01 (Bambu X1E)", printerModel: "Bambu Lab X1E", material: "PETG", projectId: proj1.id, partName: "Vỏ hộp cảm biến SM-PhyLab (Khay 4 bộ)", status: "PRINTING", progressPct: 68, estMinutes: 245, gramsUsed: 310, operatorName: "Vũ Đức Thịnh" },
    { code: "3D-2026-202", printerName: "PRINTER-02 (Bambu X1E)", printerModel: "Bambu Lab X1E", material: "PA-CF", projectId: proj1.id, partName: "Khớp cổ tay J4-J5 Robot SML-Arm6", status: "PRINTING", progressPct: 41, estMinutes: 380, gramsUsed: 220, operatorName: "Vũ Đức Thịnh" },
    { code: "3D-2026-203", printerName: "PRINTER-03 (Prusa MK4S)", printerModel: "Prusa MK4S", material: "PLA+", projectId: proj2.id, partName: "Gá kẹp Jig test mạch Gateway GW400", status: "COMPLETED", progressPct: 100, estMinutes: 140, gramsUsed: 135, operatorName: "Vũ Đức Thịnh" },
    { code: "3D-2026-204", printerName: "PRINTER-04 (Formlabs 4)", printerModel: "Formlabs Form 4 SLA", material: "RESIN_TOUGH", partName: "Vỏ nguyên mẫu bơm tiêm MedCore v1.2", status: "QUEUED", progressPct: 0, estMinutes: 195, gramsUsed: 160, operatorName: "Vũ Đức Thịnh" },
  ];
  for (const j of printJobsData) {
    await prisma.printJob.upsert({ where: { code: j.code }, update: {}, create: j });
  }

  // 13. Manufacturing Work Orders & QMS (M20-M22)
  await prisma.workOrder.upsert({
    where: { code: "SX-2026-051" },
    update: {},
    create: {
      code: "SX-2026-051",
      productId: products["SML-KIT-IOT01"],
      projectId: proj1.id,
      batchSize: 50,
      passedQty: 48,
      failedQty: 2,
      status: "QC_TESTING",
      serialPrefix: "SML-IOT01-2612-",
      serialListJson: JSON.stringify(["SML-IOT01-2612-001", "SML-IOT01-2612-002", "SML-IOT01-2612-003", "SML-IOT01-2612-048"]),
      qcInspector: "Lê Hoàng Nam",
    },
  });

  await prisma.workOrder.upsert({
    where: { code: "SX-2026-052" },
    update: {},
    create: {
      code: "SX-2026-052",
      productId: products["SML-IOT-GW04"],
      projectId: proj2.id,
      batchSize: 100,
      passedQty: 86,
      failedQty: 1,
      status: "ASSEMBLY",
      serialPrefix: "SML-GW400-2612-",
      serialListJson: JSON.stringify(["SML-GW400-2612-051", "SML-GW400-2612-052", "SML-GW400-2612-136"]),
      qcInspector: "Nguyễn Minh Khôi",
    },
  });

  // 14. Inventory Items (M11)
  const invData = [
    { sku: "IC-ESP32-S3-WROOM", name: "Module ESP32-S3-WROOM-1-N16R8", warehouse: "KHO-LINH-KIEN", category: "COMPONENT", quantity: 240, minQty: 100, unit: "Cái", unitCostVnd: 135000, locationBin: "A-02-04" },
    { sku: "SEN-BME280-BOSCH", name: "Cảm biến nhiệt độ/áp suất BME280", warehouse: "KHO-LINH-KIEN", category: "COMPONENT", quantity: 185, minQty: 80, unit: "Cái", unitCostVnd: 68000, locationBin: "A-03-01" },
    { sku: "MOT-NEMA17-CL", name: "Động cơ bước vòng kín NEMA17", warehouse: "KHO-LINH-KIEN", category: "COMPONENT", quantity: 30, minQty: 40, unit: "Cái", unitCostVnd: 680000, locationBin: "B-01-02" },
    { sku: "FIL-PETG-GREY", name: "Nhựa in 3D PETG Xám Kỹ thuật (1kg)", warehouse: "KHO-CHINH-HN", category: "RAW_MATERIAL", quantity: 18, minQty: 25, unit: "Cuộn", unitCostVnd: 320000, locationBin: "C-04-01" },
    { sku: "SML-KIT-IOT01", name: "Bộ KIT Thực hành IoT ESP32-S3 Pro (Thành phẩm)", warehouse: "KHO-THANH-PHAM", category: "FINISHED_GOOD", quantity: 68, minQty: 20, unit: "Bộ", unitCostVnd: 1850000, locationBin: "TP-01-01" },
    { sku: "SML-IOT-GW04", name: "Gateway IoT Công nghiệp SML-GW400", warehouse: "KHO-THANH-PHAM", category: "FINISHED_GOOD", quantity: 42, minQty: 15, unit: "Thiết bị", unitCostVnd: 3400000, locationBin: "TP-01-03" },
  ];
  for (const item of invData) {
    await prisma.inventoryItem.upsert({ where: { sku: item.sku }, update: {}, create: item });
  }

  // 15. Suppliers & Purchase Orders (M12-M13)
  const sup1 = await prisma.supplier.upsert({
    where: { code: "NCC-001" },
    update: {},
    create: { code: "NCC-001", name: "Digi-Key / Mouser Vietnam Partner", category: "Linh kiện Bán dẫn & IC", contactName: "Ông Trần Bảo Long", email: "sales@dk-partner.vn", phone: "024 3888 9911", rating: 4.9, leadTimeDays: 7 },
  });
  const sup2 = await prisma.supplier.upsert({
    where: { code: "NCC-002" },
    update: {},
    create: { code: "NCC-002", name: "Xưởng Mạch in SMT PCBWay / VinaPCB", category: "Gia công PCB & SMT", contactName: "Bà Nguyễn Mai Hoa", email: "order@vinapcb.vn", phone: "024 3777 4422", rating: 4.7, leadTimeDays: 5 },
  });

  await prisma.purchaseOrder.upsert({
    where: { code: "PO-2026-077" },
    update: {},
    create: {
      code: "PO-2026-077",
      supplierId: sup1.id,
      status: "ORDERED",
      totalVnd: BigInt(68400000),
      expectedDate: new Date("2026-12-20"),
      itemsJson: JSON.stringify([{ sku: "MOT-NEMA17-CL", qty: 60 }, { sku: "IC-ESP32-S3-WROOM", qty: 200 }]),
    },
  });
  await prisma.purchaseOrder.upsert({
    where: { code: "PO-2026-078" },
    update: {},
    create: {
      code: "PO-2026-078",
      supplierId: sup2.id,
      status: "RECEIVED",
      totalVnd: BigInt(42500000),
      expectedDate: new Date("2026-12-08"),
      itemsJson: JSON.stringify([{ sku: "PCB-GW400-R23", qty: 150 }]),
    },
  });

  // 16. Assets, Rental & Warranty (M24-M27)
  const assetsData = [
    { serialNumber: "SML-ARM6-2510-001", name: "Cánh tay Robot SML-Arm6 #01", customerId: customers["KH-2026-002"], type: "WARRANTY", status: "ACTIVE", startDate: new Date("2025-10-10"), endDate: new Date("2027-10-10"), monthlyFeeVnd: 0, notes: "Bảo hành chính hãng 24 tháng" },
    { serialNumber: "SML-LAB-2601-012", name: "Bộ Phòng Lab STEM Lưu động (15 KIT)", customerId: customers["KH-2026-003"], type: "RENTAL", status: "ACTIVE", startDate: new Date("2026-09-01"), endDate: new Date("2027-03-01"), monthlyFeeVnd: 18000000, notes: "Hợp đồng thuê thiết bị học kỳ I-II" },
    { serialNumber: "SML-INT-OSC-004", name: "Máy hiện sóng Tektronix TBS2104B", type: "INTERNAL_ASSET", status: "ACTIVE", startDate: new Date("2025-01-15"), endDate: new Date("2030-01-15"), monthlyFeeVnd: 0, notes: "Tài sản phòng R&D — Hiệu chuẩn định kỳ tháng 01/2027" },
  ];
  for (const a of assetsData) {
    await prisma.assetRecord.upsert({ where: { serialNumber: a.serialNumber }, update: {}, create: a });
  }

  // 17. Financials (M28-M29)
  const finData = [
    { code: "TC-2026-301", type: "REVENUE", category: "Thanh toán Hợp đồng", projectId: proj1.id, customerId: customers["KH-2026-001"], amountVnd: BigInt(247266000), status: "PAID", dueDate: new Date("2026-10-20"), description: "Tạm ứng 50% HĐ-2026-021 Phòng Lab STEM THPT Chuyên KHTN" },
    { code: "TC-2026-302", type: "REVENUE", category: "Thanh toán Hợp đồng", projectId: proj2.id, customerId: customers["KH-2026-004"], amountVnd: BigInt(576000000), status: "PAID", dueDate: new Date("2026-11-10"), description: "Thanh toán đợt 1 & 2 HĐ-2026-022 Gateway IoT VietTech" },
    { code: "TC-2026-303", type: "EXPENSE", category: "Mua vật tư linh kiện", projectId: proj2.id, amountVnd: BigInt(110900000), status: "PAID", dueDate: new Date("2026-12-08"), description: "Thanh toán PO-2026-077 & PO-2026-078 linh kiện bán dẫn & PCB" },
    { code: "TC-2026-304", type: "INVOICE", category: "Công nợ phải thu", projectId: proj1.id, customerId: customers["KH-2026-001"], amountVnd: BigInt(197812800), status: "PENDING", dueDate: new Date("2026-12-30"), description: "Đợt 2 bàn giao thiết bị HĐ-2026-021" },
  ];
  for (const f of finData) {
    await prisma.financialRecord.upsert({ where: { code: f.code }, update: {}, create: f });
  }

  // 18. CMS Articles & Verified Case Studies (M32 + Public Solutions/Services/Resources)
  const cmsData = [
    {
      slug: "giai-phap-phong-lab-stem-truong-pho-thong",
      title: "Giải pháp phòng lab STEM và makerspace chuẩn GDPT 2018",
      type: "SOLUTION",
      category: "Giáo dục STEM",
      summary: "Mô hình triển khai đồng bộ phần cứng điện áp thấp an toàn, giáo trình thực hành tiếng Việt, bàn thí nghiệm và tập huấn giáo viên cho trường THCS/THPT.",
      content: "SM-LAB cung cấp giải pháp đồng bộ từ khảo sát mặt bằng, lập phương án bố trí thiết bị, trang bị bộ KIT IoT/Robotics/Vật lý số đến tập huấn vận hành trực tiếp và bảo hành phần cứng 12–24 tháng.",
      imageUrl: "/images/company/stem-lab-deployment.jpg",
      status: "PUBLISHED",
      readTimeMin: 6,
    },
    {
      slug: "giai-phap-giam-sat-nang-luong-iot-nha-may",
      title: "Hệ thống giám sát năng lượng và môi trường IoT công nghiệp",
      type: "SOLUTION",
      category: "Điện tử & IoT",
      summary: "Thu thập dữ liệu điện năng, nhiệt độ, độ ẩm theo thời gian thực qua Modbus/LoRaWAN và cảnh báo vượt ngưỡng tự động.",
      content: "Ứng dụng bộ Gateway SML-GW400 do SM-LAB thiết kế phần cứng và phần mềm nhúng, giúp bộ phận kỹ thuật theo dõi phụ tải trực quan, phát hiện sớm thiết bị tiêu thụ bất thường và lưu trữ lịch sử đo kiểm.",
      imageUrl: "/images/products/sml-iot-gw04.jpg",
      status: "PUBLISHED",
      readTimeMin: 5,
    },
    {
      slug: "dich-vu-rd-thiet-ke-mach-dien-tu-tron-goi",
      title: "Dịch vụ nghiên cứu R&D, thiết kế mạch điện tử và hệ thống nhúng",
      type: "SERVICE",
      category: "Nghiên cứu R&D",
      summary: "Từ bài toán kỹ thuật đến nguyên mẫu hoàn chỉnh sẵn sàng sản xuất: sơ đồ nguyên lý, thiết kế mạch in nhiều lớp, phần mềm nhúng và kiểm thử tải thực tế.",
      content: "Đội ngũ kỹ sư điện tử – cơ điện tử SM-LAB phối hợp chặt chẽ cùng doanh nghiệp trong suốt quá trình thiết kế, chế tạo mẫu, đo kiểm thông số và bàn giao hồ sơ kỹ thuật sản xuất.",
      imageUrl: "/images/company/engineering-team.jpg",
      status: "PUBLISHED",
      readTimeMin: 4,
    },
    {
      slug: "tai-lieu-huong-dan-lap-trinh-esp32-s3-tieng-viet",
      title: "Giáo trình thực hành ESP32-S3 và MQTT cho học sinh THPT",
      type: "RESOURCE",
      category: "Tài liệu Kỹ thuật",
      summary: "Bộ tài liệu PDF + mã nguồn mẫu 24 bài thực hành cảm biến, kết nối Wi-Fi và điều khiển thiết bị thông minh.",
      content: "Tài liệu biên soạn chuẩn sư phạm kỹ thuật, có sơ đồ đấu nối trực quan ở điện áp thấp an toàn 5V–12V DC, giải thích từng dòng lệnh C++/MicroPython và bài tập mở rộng.",
      status: "PUBLISHED",
      readTimeMin: 12,
    },
    {
      slug: "quy-trinh-chon-vat-lieu-in-3d-cong-nghiep",
      title: "Hướng dẫn chọn vật liệu in 3D kỹ thuật: PLA+, PETG, ABS hay PA-CF?",
      type: "RESOURCE",
      category: "Thiết kế & In 3D",
      summary: "Bảng so sánh cơ tính, khả năng chịu nhiệt, độ co ngót và chi phí giúp kỹ sư chọn đúng vật liệu cho vỏ thiết bị.",
      content: "Tổng hợp thông số thực nghiệm từ quá trình gia công vỏ hộp điện tử, gá kẹp kiểm tra và khớp cơ khí trên hệ thống máy in FDM và SLA tại xưởng tạo mẫu SM-LAB.",
      status: "PUBLISHED",
      readTimeMin: 7,
    },
    {
      slug: "ho-so-du-an-phong-thuc-hanh-stem-vat-ly-iot-thpt",
      title: "Triển khai phòng thực hành STEM vật lý số và IoT cho khối THPT",
      type: "CASE_STUDY",
      category: "Phòng Lab Trường học",
      clientSegment: "Trường THPT Công lập tại Hà Nội",
      imageUrl: "/images/projects/physics-lab.png",
      summary: "Chuyển đổi phòng thí nghiệm cơ học truyền thống sang mô hình đo lường cảm biến số và lập trình IoT an toàn cho học sinh.",
      challengeText: "Nhà trường cần cập nhật thiết bị dạy học môn Vật lý và Công nghệ theo chương trình GDPT 2018 nhưng thiếu bộ học cụ đồng bộ tiếng Việt, lo ngại rủi ro an toàn điện trong giờ thực hành và giáo viên cần tài liệu hướng dẫn sẵn sàng giảng dạy ngay.",
      solutionText: "SM-LAB khảo sát mặt bằng phòng học, trang bị đồng bộ bộ thí nghiệm Vật lý cảm biến số SM-PhyLab và bộ KIT thực hành IoT ESP32-S3 vận hành ở nguồn hạ áp 5V–12V DC có bảo vệ quá dòng, kèm bộ giáo trình 24 chủ đề và 2 buổi tập huấn trực tiếp cùng tổ bộ môn.",
      resultText: "Phòng thực hành đi vào giảng dạy chính khóa đúng kế hoạch học kỳ; giáo viên rút ngắn thời gian chuẩn bị đầu tiết nhờ kết nối cảm biến tự nhận dạng, đồng thời hỗ trợ các nhóm học sinh phát triển đề tài khoa học kỹ thuật tại trường.",
      content: "Hồ sơ triển khai tiêu biểu mảng Giáo dục STEM bậc trung học phổ thông.",
      status: "PUBLISHED",
      readTimeMin: 5,
    },
    {
      slug: "ho-so-du-an-mo-hinh-robot-co-dien-tu-dai-hoc",
      title: "Trang bị tổ hợp cánh tay robot 6 bậc tự do và xe tự hành cho đào tạo đại học",
      type: "CASE_STUDY",
      category: "Đào tạo Đại học & Nghiên cứu",
      clientSegment: "Khoa Điện tử – Tự động hóa, Trường Đại học Kỹ thuật",
      imageUrl: "/images/projects/robotics.png",
      summary: "Cung cấp nền tảng phần cứng mở hỗ trợ ROS2/Python giúp sinh viên thực hành điều khiển động học và thị giác máy tính trên thiết bị thật.",
      challengeText: "Các mô hình robot nhập khẩu trước đây có phần mềm đóng kín không cho phép sinh viên can thiệp thuật toán điều khiển mức thấp, chi phí linh kiện thay thế cao và thời gian chờ nhập phụ tùng bảo trì kéo dài nhiều tháng.",
      solutionText: "Cung cấp tổ hợp Cánh tay Robot SML-Arm6 và Xe tự hành AI Vision SML-Rover Edu do SM-LAB làm chủ bản vẽ cơ khí lẫn mạch điều khiển, bàn giao đầy đủ thư viện lập trình Python/ROS2, sơ đồ giao tiếp và bộ phụ tùng cơ khí dự phòng tại Hà Nội.",
      resultText: "Sinh viên trực tiếp nạp và kiểm chứng thuật toán động học ngược, nhận diện vật thể ngay tại phòng Lab; bộ môn hoàn toàn chủ động sửa chữa, in 3D bổ sung gá kẹp cảm biến mới cho đồ án tốt nghiệp với chi phí vận hành thấp.",
      content: "Hồ sơ triển khai tiêu biểu mảng Thiết bị thực hành Đại học & Nghiên cứu.",
      status: "PUBLISHED",
      readTimeMin: 5,
    },
    {
      slug: "ho-so-du-an-thiet-ke-mach-va-in-3d-lo-thu-nghiem-cong-nghiep",
      title: "Thiết kế thiết bị thu thập dữ liệu IoT và gia công vỏ in 3D lô thử nghiệm",
      type: "CASE_STUDY",
      category: "Thiết kế & Chế tạo R&D",
      clientSegment: "Doanh nghiệp Tự động hóa Công nghiệp tại Khu CNC Hòa Lạc",
      imageUrl: "/images/projects/iot-enclosure.png",
      summary: "Phát triển phần cứng thu thập dữ liệu Modbus/LoRaWAN và chế tạo vỏ bảo vệ gắn thanh DIN mà không tốn chi phí mở khuôn ép nhựa ban đầu.",
      challengeText: "Doanh nghiệp cần lô thiết bị Gateway thu thập dữ liệu hiện trường để lắp đặt thử nghiệm tại nhà máy khách hàng trong thời gian ngắn, đòi hỏi mạch hoạt động ổn định trong môi trường nhiễu công nghiệp và vỏ hộp chuẩn kích thước tủ điện.",
      solutionText: "Đội ngũ kỹ sư SM-LAB thiết kế mạch cách ly quang RS485 chống nhiễu, gia công lô vỏ nhựa kỹ thuật PETG/PA-CF chịu nhiệt trên trạm in 3D, lắp ráp hoàn thiện và chạy kiểm thử tải liên tục (burn-in) 48 giờ cho từng thiết bị trước khi xuất xưởng.",
      resultText: "Bàn giao đúng hạn toàn bộ lô thiết bị thử nghiệm kèm biên bản đo kiểm từng mã định danh; giúp đối tác hoàn tất nghiệm thu thực tế tại nhà máy và tối ưu thiết kế vỏ trước khi quyết định đầu tư khuôn sản xuất hàng loạt.",
      content: "Hồ sơ triển khai tiêu biểu mảng Thiết kế R&D & Chế tạo nguyên mẫu công nghiệp.",
      status: "PUBLISHED",
      readTimeMin: 6,
    },
  ];
  for (const a of cmsData) {
    await prisma.cmsArticle.upsert({ where: { slug: a.slug }, update: a, create: a });
  }

  // 18b. Official Site Contact & Trust Settings
  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      companyName: "Công ty Công nghệ SM-LAB",
      domain: "smlabvn.com",
      officeAddress: "Khu vực Thanh Xuân, TP. Hà Nội (Văn phòng tư vấn & trưng bày mẫu thiết bị — tiếp khách theo lịch hẹn)",
      workshopAddress: "Khu vực Hòa Lạc, TP. Hà Nội (Xưởng nghiên cứu điện tử, lắp ráp & tạo mẫu In 3D)",
      hotline: "024 3888 6868",
      email: "contact@smlabvn.com",
      supportEmail: "kythuat@smlabvn.com",
      workingHours: "Thứ 2 – Thứ 7 · 08:00 – 17:30 (Nghỉ Chủ nhật & ngày lễ)",
      contactVerificationMsg:
        "Thông tin liên hệ và địa điểm làm việc được quản lý tập trung từ hệ thống Quản trị Website. Mọi báo giá, phiếu bảo hành và lịch hẹn khảo sát chính thức đều xác nhận qua tên miền @smlabvn.com.",
      warrantyPolicySummary:
        "Bảo hành phần cứng chính hãng 12–24 tháng ghi rõ trên biên bản bàn giao và mã định danh từng thiết bị (24 tháng đối với bo mạch điều khiển trung tâm & bộ thu thập dữ liệu phòng Lab; 12 tháng đối với đầu dò cảm biến rời, động cơ & chi tiết truyền động).",
      safetyStandardsSummary:
        "Thiết bị thực hành giáo dục vận hành ở dải điện áp thấp an toàn (5V – 12V DC), tích hợp mạch tự ngắt bảo vệ quá dòng/ngược cực và vỏ nhựa kỹ thuật cách điện; 100% sản phẩm được đo kiểm thông mạch, hiệu chuẩn cảm biến và chạy thử tải trước khi xuất xưởng.",
      workshopPhotoUrl: "/images/company/workshop-electronics-3d.jpg",
      teamPhotoUrl: "/images/company/engineering-team.jpg",
      deploymentPhotoUrl: "/images/company/stem-lab-deployment.jpg",
    },
  });

  // 19. Automation Rules & Audit Logs (M35)
  const rulesData = [
    { code: "AUTO-01", name: "Tự động phân bổ Lead Website theo khu vực & sản phẩm", trigger: "Khi có Yêu cầu Báo giá mới từ smlabvn.com", action: "Tạo Lead M04 + Gán NV Kinh doanh + Gửi thông báo", module: "M04 - Lead", isActive: true, runCount: 142, lastRunAt: new Date() },
    { code: "AUTO-02", name: "Cảnh báo Tồn kho dưới định mức tối thiểu", trigger: "Khi số lượng tồn kho < minQty", action: "Tạo cảnh báo M11 + Đề xuất đơn mua hàng M12", module: "M11 - Kho", isActive: true, runCount: 38, lastRunAt: new Date() },
    { code: "AUTO-03", name: "Đồng bộ Tiến độ Trạm In 3D về Dự án M05", trigger: "Khi lệnh in 3D chuyển trạng thái COMPLETED", action: "Cập nhật % hoàn thành hạng mục trong Dự án", module: "M19 - In 3D", isActive: true, runCount: 89, lastRunAt: new Date() },
  ];
  for (const r of rulesData) {
    await prisma.automationRule.upsert({ where: { code: r.code }, update: {}, create: r });
  }

  const existingLogs = await prisma.auditLog.count();
  if (existingLogs === 0) {
    await prisma.auditLog.createMany({
      data: [
        { userId: users["NV-001"], actorName: "Nguyễn Minh Khôi", action: "APPROVE_QUOTATION", module: "M08 - CPQ", targetId: "BG-2026-088", detail: "Phê duyệt báo giá Phòng Lab STEM THPT Chuyên KHTN (494.532.000 VND)", severity: "INFO" },
        { userId: users["NV-003"], actorName: "Lê Hoàng Nam", action: "RELEASE_PLM_DOC", module: "M16 - PLM", targetId: "PLM-PCB-041", detail: "Phát hành bản vẽ PCB ESP32-S3 Pro Rev 3.2 cho sản xuất", severity: "INFO" },
        { userId: users["NV-004"], actorName: "Phạm Quốc Anh", action: "LOW_STOCK_ALERT", module: "M11 - Kho", targetId: "MOT-NEMA17-CL", detail: "Cảnh báo tồn kho động cơ NEMA17 (30 < 40), đã tạo PO-2026-077", severity: "WARNING" },
        { userId: users["NV-001"], actorName: "Nguyễn Minh Khôi", action: "SECURITY_POLICY_CHECK", module: "M36 - RBAC", targetId: "MFA-ALL", detail: "Kiểm tra tuân thủ bắt buộc MFA cho 6/6 tài khoản nhân viên nội bộ", severity: "INFO" },
      ],
    });
  }

  console.log("SMLab OS database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
