import HomeContent from "@/components/HomeContent"
import { pageMetadata } from "@/lib/seo"
import { liveContent } from "@/lib/site-store"
export const metadata = pageMetadata(
  "Phòng Lab STEM, Thiết bị IoT – Robotics & Chế tạo Công nghệ",
  "SM-LAB cung cấp phòng Lab STEM đồng bộ chuẩn GDPT 2018, bộ KIT thực hành IoT – Robotics điện áp thấp 5V–12V an toàn, thiết kế mạch điện tử và gia công In 3D tại Hà Nội.",
  "/"
);

export const dynamic = "force-dynamic";

export default async function HomePage(){
 return <HomeContent publicHome content={await liveContent()}/>
}
