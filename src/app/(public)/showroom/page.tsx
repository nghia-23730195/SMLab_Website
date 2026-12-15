import { PageFrame, secondaryButton } from "@/components/PageFrame"
import {prisma} from "@/lib/prisma"
import {catalog,parseSettings} from "@/lib/showroom"
import Showroom from "./Showroom"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata(
  "Showroom 3D học cụ STEM",
  "Khám phá học cụ STEM qua mô hình 3D tương tác. Xoay, phóng to và xem chi tiết từng mẫu trước khi chọn cấu hình in 3D.",
  "/showroom"
)
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
  const params=new URLSearchParams()
  for(const [key,value] of Object.entries(await searchParams))if(typeof value==="string")params.set(key,value)
  const products=await prisma.product.findMany({where:{sku:{in:Object.keys(catalog)},category:"STEM_MODEL",status:"PUBLISHED"},orderBy:{sku:"asc"},select:{sku:true,name:true,slug:true,summary:true,imageUrl:true,videoUrl:true,videoCaption:true}})
  if(!products.length)return <PageFrame title="Showroom mô hình STEM" actions={<a className={secondaryButton} href="/san-pham">Xem danh mục sản phẩm</a>}><p>Chưa có mô hình nào đang trưng bày.</p></PageFrame>
  const sku=products.find(p=>p.sku===params.get("sku"))?.sku||products[0].sku
  return <Showroom key={params.toString()} products={products} initial={sku} settings={parseSettings(params)}/>
}
