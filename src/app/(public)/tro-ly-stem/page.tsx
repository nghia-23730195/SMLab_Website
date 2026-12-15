import {readFile} from "node:fs/promises"
import path from "node:path"
import {prisma} from "@/lib/prisma"
import {topics} from "@/lib/project-store"
import {lessons} from "@/lib/stem-assistant"
import StemChat from "@/components/StemChat"

import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata(
  "Trợ lý STEM tư vấn đề tài và Arduino",
  "Hỏi trợ lý STEM về đề tài khoa học kỹ thuật, bài thực hành Arduino và thiết bị phù hợp. Tra cứu linh kiện và mã nguồn mẫu cho dự án của bạn.",
  "/tro-ly-stem"
)
export default async function Page({searchParams}:{searchParams:Promise<{ma?:string}>}){
  const [rows,products,code,{ma}]=await Promise.all([
    topics(),prisma.product.findMany({where:{status:"PUBLISHED"},select:{name:true,slug:true,sku:true,summary:true}}),
    Promise.all(lessons.map(l=>readFile(path.join(process.cwd(),"public","stem",l.file),"utf8"))),searchParams
  ])
  const selected=rows.find(p=>p.code===ma)?.code||""
  return <StemChat key={selected} initial={selected} rows={rows} products={products} code={code}/>
}
