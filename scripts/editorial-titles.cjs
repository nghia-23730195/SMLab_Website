// Update only unedited seed titles in the local development database.
const { PrismaClient } = require("@prisma/client")
const db = new PrismaClient({datasourceUrl: "file:./dev.db"})
const changes = [
  ["bo-kit-thuc-hanh-iot-esp32-s3-pro","name","Bộ KIT Thực hành IoT & AIoT ESP32-S3 Pro","Bộ kit thực hành IoT và AIoT ESP32-S3 Pro"],
  ["canh-tay-robot-giao-duc-6-bac-tu-do","name","Cánh tay Robot Giáo dục 6 Bậc Tự do SML-Arm6","Cánh tay robot giáo dục 6 bậc tự do SML-Arm6"],
  ["bo-thi-nghiem-vat-ly-cam-bien-so-stem","name","Bộ Thí nghiệm Vật lý Cảm biến Số SM-PhyLab","Bộ thí nghiệm vật lý cảm biến số SM-PhyLab"],
  ["bo-thu-thap-du-lieu-iot-cong-nghiep-sml-gw400","name","Gateway IoT Công nghiệp SML-GW400 (Modbus/LoRaWAN)","Gateway IoT công nghiệp SML-GW400 (Modbus/LoRaWAN)"],
  ["xe-tu-hanh-ai-vision-sml-rover","name","Xe Tự hành AI Vision SML-Rover Edu","Xe tự hành AI Vision SML-Rover Edu"],
  ["dich-vu-tao-mau-nhanh-in-3d-cong-nghiep","name","Gói Gia công Tạo mẫu Nhanh & In 3D Kỹ thuật","Gói gia công tạo mẫu nhanh và in 3D kỹ thuật"],
  ["giai-phap-phong-lab-stem-truong-pho-thong","title","Giải pháp Phòng Lab STEM & Makerspace chuẩn GDPT 2018","Giải pháp phòng lab STEM và makerspace chuẩn GDPT 2018"],
  ["giai-phap-giam-sat-nang-luong-iot-nha-may","title","Hệ thống Giám sát Năng lượng & Môi trường IoT Công nghiệp","Hệ thống giám sát năng lượng và môi trường IoT công nghiệp"],
  ["dich-vu-rd-thiet-ke-mach-dien-tu-tron-goi","title","Dịch vụ Nghiên cứu R&D, Thiết kế Mạch Điện tử & Hệ thống Nhúng","Dịch vụ nghiên cứu R&D, thiết kế mạch điện tử và hệ thống nhúng"],
  ["tai-lieu-huong-dan-lap-trinh-esp32-s3-tieng-viet","title","Giáo trình Thực hành ESP32-S3 & MQTT cho Học sinh THPT","Giáo trình thực hành ESP32-S3 và MQTT cho học sinh THPT"],
  ["quy-trinh-chon-vat-lieu-in-3d-cong-nghiep","title","Hướng dẫn Chọn Vật liệu In 3D Kỹ thuật: PLA+, PETG, ABS hay PA-CF?","Hướng dẫn chọn vật liệu in 3D kỹ thuật: PLA+, PETG, ABS hay PA-CF?"],
  ["ho-so-du-an-phong-thuc-hanh-stem-vat-ly-iot-thpt","title","Triển khai Phòng thực hành STEM Vật lý số & IoT cho khối THPT","Triển khai phòng thực hành STEM vật lý số và IoT cho khối THPT"],
  ["ho-so-du-an-mo-hinh-robot-co-dien-tu-dai-hoc","title","Trang bị Tổ hợp Cánh tay Robot 6 bậc tự do & Xe tự hành cho Đào tạo Đại học","Trang bị tổ hợp cánh tay robot 6 bậc tự do và xe tự hành cho đào tạo đại học"],
  ["ho-so-du-an-thiet-ke-mach-va-in-3d-lo-thu-nghiem-cong-nghiep","title","Thiết kế Thiết bị Thu thập Dữ liệu IoT & Gia công Vỏ In 3D Lô Thử nghiệm","Thiết kế thiết bị thu thập dữ liệu IoT và gia công vỏ in 3D lô thử nghiệm"],
]
async function main() {
  const results = await db.$transaction(changes.map(([slug, field, before, after]) =>
    field === "name"
      ? db.product.updateMany({where: {slug, name: before}, data: {name: after}})
      : db.cmsArticle.updateMany({where: {slug, title: before}, data: {title: after}})
  ))
  console.log("Updated:", results.reduce((n, result) => n + result.count, 0))
}
main().finally(() => db.$disconnect())
