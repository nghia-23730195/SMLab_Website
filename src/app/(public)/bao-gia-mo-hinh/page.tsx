import ModelQuote from "./ModelQuote"

import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata(
  "Báo giá mô hình STEM theo yêu cầu",
  "Chọn kích thước, vật liệu, bo mạch và số lượng để ước tính chi phí làm mô hình STEM. Đính kèm bản vẽ để kỹ sư SM-LAB tư vấn báo giá.",
  "/bao-gia-mo-hinh"
)
export default async function Page({searchParams}:{searchParams:Promise<{ten?:string}>}){
  const {ten}=await searchParams
  return <ModelQuote initial={typeof ten==="string"?ten.slice(0,180):""}/>
}
