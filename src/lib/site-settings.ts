import {cache} from "react";
import {readRegistration} from "./registration-store";
import { prisma } from "@/lib/prisma";

export const DEFAULT_SITE_SETTINGS = {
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
};

async function readSettings() {
  try {
    const existing = await prisma.siteSetting.findUnique({ where: { id: "default" } });
    if (existing) return {
      ...existing,
      officeAddress: existing.officeAddress.replace(/^Khu vực Quận Thanh Xuân,/i, "Khu vực Thanh Xuân,"),
    };
    return await prisma.siteSetting.create({ data: DEFAULT_SITE_SETTINGS });
  } catch {
    return { ...DEFAULT_SITE_SETTINGS, updatedAt: new Date() };
  }
}

export const getSiteSettings = cache(async () => {
  const [settings,registration]=await Promise.all([readSettings(),readRegistration().catch(()=>{
    console.error("Không đọc được thông tin đăng ký doanh nghiệp.");
    return null;
  })]);
  const publicPolicy = settings.warrantyPolicySummary === DEFAULT_SITE_SETTINGS.warrantyPolicySummary
    ? "Thời hạn bảo hành được xác nhận riêng cho bo mạch, phụ kiện và hạng mục gia công trong báo giá hoặc hợp đồng."
    : settings.warrantyPolicySummary;
  return {...settings,registration,warrantyPolicySummary:publicPolicy};
});
