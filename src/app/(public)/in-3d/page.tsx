import {catalog,parseSettings} from "@/lib/showroom"
import {prisma} from "@/lib/prisma"
import {pageMetadata} from "@/lib/seo"
import Quote from "./Quote"
export const metadata=pageMetadata("Báo giá in 3D","Xem mô hình STL, STEP, OBJ, dự toán in FDM và theo dõi gia công.","/in-3d")
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const q=new URLSearchParams()
 for(const [k,v] of Object.entries(await searchParams))if(typeof v==="string")q.set(k,v)
 const sku=q.get("sku")
 const selected=sku&&Object.hasOwn(catalog,sku)&&await prisma.product.findFirst({where:{sku,status:"PUBLISHED",category:"STEM_MODEL"},select:{sku:true}})
 return <Quote key={q.toString()} preset={selected?{sku:selected.sku,...parseSettings(q)}:undefined}/>
}
