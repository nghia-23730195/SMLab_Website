import HomeContent from "@/components/HomeContent"
import { pageMetadata } from "@/lib/seo"
import { liveContent } from "@/lib/site-store"
export const metadata = pageMetadata(
  "Mô hình STEM, in 3D và linh kiện điện tử",
  "SM-LAB làm mô hình STEM, in 3D theo file STL/OBJ/STEP, tư vấn đồ án và đề tài KHKT, bán linh kiện điện tử (ESP32, Arduino, cảm biến, động cơ) có giá và tồn kho tại Hà Nội.",
  "/"
);

export const dynamic = "force-dynamic";

export default async function HomePage(){
 return <HomeContent publicHome content={await liveContent()}/>
}
