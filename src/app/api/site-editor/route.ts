import {randomUUID} from "node:crypto"
import {editor,ready,schema} from "@/lib/site-store"
import {prisma} from "@/lib/prisma"
export async function POST(req:Request){
 const user=await editor()
 if(!user)return new Response(null,{status:403})
 const body=await req.json().catch(()=>null)
 const now=new Date().toISOString()
 await ready()
 if(body?.action==="cancel"&&typeof body.id==="string"){
  const changed=await prisma.$executeRaw`UPDATE SiteRevision SET cancelled=1 WHERE id=${body.id} AND publishAt>${now} AND cancelled=0`
  return Response.json({changed},{status:changed?200:409})
 }
 const result=schema.safeParse(body?.content)
 if(!result.success)return Response.json({error:"Kiểm tra trường "+result.error.issues[0].path.join(".")+" — cần nhập đủ nội dung, đường dẫn hợp lệ và mô tả ảnh."},{status:400})
 if(!["draft","publish","schedule"].includes(body.action))return new Response(null,{status:400})
 const date=new Date(body.date)
 if(body.action==="schedule"&&!(date.getTime()>Date.now()))return Response.json({error:"Chọn thời điểm trong tương lai."},{status:400})
 const publishAt=body.action==="draft"?null:body.action==="publish"?now:date.toISOString()
 const id=randomUUID()
 const content=JSON.stringify(result.data)
 await prisma.$executeRaw`INSERT INTO SiteRevision (id,author,created,publishAt,content) VALUES (${id},${user.name},${now},${publishAt},${content})`
 return Response.json({id})
}
