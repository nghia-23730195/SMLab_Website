import React from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Nhận Tư vấn Kỹ thuật & Yêu cầu Báo giá Thiết bị, Phòng Lab STEM",
  "Gửi yêu cầu tư vấn phòng Lab STEM, thiết kế mạch điện tử, gia công In 3D hoặc nhận báo giá theo số lượng thiết bị. Kỹ sư SM-LAB liên hệ xác nhận trong 1 ngày làm việc.",
  "/lien-he"
);

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
