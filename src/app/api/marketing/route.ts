import {zaloPhone} from "@/lib/vietnam-phone"
import {getSession} from "@/lib/auth"
import {account} from "@/lib/portal"
import {marketingReady,booking} from "@/lib/marketing"
import {prisma} from "@/lib/prisma"
import {slots} from "@/lib/appointments"

const fail=(error:string,status=400)=>Response.json({error},{status})
const ok=()=>Response.json({ok:true})
export async function POST(req:Request){
 if(process.env.NEXT_PUBLIC_DEMO_READONLY==="1"||req.headers.get("sec-fetch-site")==="cross-site"||!req.headers.get("content-type")?.includes("application/json"))return fail("Không có quyền",403)
 const b=await req.json().catch(()=>null)
 if(!b||typeof b.id!=="string")return fail("Thiếu thông tin.")
 const {id,action}=b
 await marketingReady()
 if(action==="review"||action==="withdraw"){
   const user=await account()
   if(!user?.customerId)return fail("Cần liên kết tài khoản.",403)
   const order=await prisma.salesOrder.findFirst({where:{id,status:"DELIVERED",customerId:user.customerId}})
   if(!order)return fail("Đơn hàng không đủ điều kiện.",403)
   if(action==="withdraw"){
    await prisma.$executeRaw`DELETE FROM OrderReview WHERE orderId=${id} AND customerId=${user.customerId}`
    return ok()
   }
   const comment=typeof b.comment==="string"?b.comment.trim():""
   if(b.consent!==true||!Number.isInteger(b.stars)||b.stars<1||b.stars>5||comment.length<10||comment.length>1000)return fail("Chọn số sao và nhập nhận xét từ 10 đến 1.000 ký tự.")
   await prisma.$executeRaw`INSERT OR REPLACE INTO OrderReview(orderId,customerId,stars,comment,state,created) VALUES(${id},${user.customerId},${b.stars},${comment},'PENDING',${new Date().toISOString()})`
   return ok()
 }
 if((await getSession())?.roleCode!=="SUPER_ADMIN")return fail("Không có quyền",403)
 if(action==="zalo"){
   const parsed=zaloPhone.safeParse(b.phone)
   if(!parsed.success)return fail("Nhập số di động Việt Nam hợp lệ hoặc để trống để ẩn Zalo.")
   const phone=parsed.data
   await prisma.$executeRaw`INSERT OR REPLACE INTO MarketingChannel(id,phone) VALUES('zalo',${phone})`
 }else if(action==="booking"){
   const current=await booking(id)
   if(!current||!["CONFIRMED","CANCELLED","DONE"].includes(b.state))return fail("Không tìm thấy lịch.")
   if(b.state==="CONFIRMED"&&!slots(current.slot.slice(0,10)).includes(current.slot))return fail("Khung giờ đã qua.")
   if(b.state==="DONE"&&current.state!=="CONFIRMED")return fail("Cần xác nhận lịch trước.")
   const count=await prisma.$executeRaw`UPDATE OR IGNORE Consultation SET state=${b.state},reserved=${b.state==="CANCELLED"?null:current.slot} WHERE code=${id} AND state=${current.state} AND state IN ('PENDING','CONFIRMED')`
   if(!count)return fail("Khung giờ đã có lịch xác nhận hoặc trạng thái đã thay đổi.",409)
 }else if(action==="moderate"&&["APPROVED","HIDDEN"].includes(b.state)){
   const count=await prisma.$executeRaw`UPDATE OrderReview SET state=${b.state} WHERE orderId=${id} AND created=${String(b.created)}`
   if(!count)return fail("Nội dung đã thay đổi. Tải lại trang.",409)
 }else if(action==="story"){
   const project=await prisma.project.findFirst({where:{id,status:"COMPLETED",progressPct:100}})
   const title=String(b.title||"").trim(),summary=String(b.summary||"").trim()
   if(!project||b.consent!==true||!title||title.length>150||!summary||summary.length>1500)return fail("Kiểm tra dự án, nội dung và quyền công bố.")
   await prisma.$executeRaw`INSERT OR REPLACE INTO ProjectStory(projectId,title,summary,published) VALUES(${id},${title},${summary},${new Date().toISOString()})`
 }else if(action==="unpublish"){
   await prisma.$executeRaw`DELETE FROM ProjectStory WHERE projectId=${id}`
 }else return fail("Thao tác không hợp lệ.")
 return ok()
}
