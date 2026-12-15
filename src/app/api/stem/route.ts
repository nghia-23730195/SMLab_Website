import {randomBytes,createHash} from "node:crypto"
import {getSession} from "@/lib/auth"
import {prisma} from "@/lib/prisma"

const hash=(key:string)=>createHash("sha256").update(key).digest("hex")
const invalid=()=>Response.json({error:"Mã không hợp lệ hoặc đã hết hạn."},{status:403})
const moduleName="STEM_ACCESS"
export async function POST(req:Request){
 const body=await req.json().catch(()=>null)
 if(body?.action==="issue"||body?.action==="revoke"){
  const user=await getSession()
  if(user?.roleCode!=="SUPER_ADMIN"||typeof body.id!=="string")return invalid()
  const customer=await prisma.customer.findUnique({where:{id:body.id}})
  if(!customer)return invalid()
  const key=randomBytes(18).toString("hex")
  await prisma.auditLog.create({data:{module:moduleName,action:body.action,targetId:customer.id,userId:user.id,actorName:user.name,detail:body.action==="issue"?hash(key):"revoked"}})
  return Response.json({key:body.action==="issue"?key:null},{headers:{"Cache-Control":"no-store"}})
 }
 if(typeof body?.key!=="string"||!/^[0-9a-f]{36}$/.test(body.key))return invalid()
 const entry=await prisma.auditLog.findFirst({where:{module:moduleName,action:"issue",detail:hash(body.key),createdAt:{gt:new Date(Date.now()-30*86400000)}}})
 if(!entry?.targetId)return invalid()
 const latest=await prisma.auditLog.findFirst({where:{module:moduleName,targetId:entry.targetId},orderBy:[{createdAt:"desc"},{id:"desc"}]})
 if(latest?.id!==entry.id||!await prisma.customer.findUnique({where:{id:entry.targetId}}))return invalid()
 const sheet=[
 "SM-LAB | Phiếu thực hành mở rộng – Đo chu kỳ bằng Arduino Uno",
 "Nhóm ………………   Lớp ………………   Ngày ………………",
 "1. Nạp NhipDen.ino. Thử lần lượt halfPeriod bằng 250, 500 và 750 ms.",
 "2. Bấm giờ từ lần bật đầu tiên đến lần bật thứ 11. Lặp lại ba lần.",
 "halfPeriod (ms) | t1 (s) | t2 (s) | t3 (s) | T đo (s) | T lý thuyết (s) | sai số (%)",
 ...[250,500,750].map(n=>n+" | ………… | ………… | ………… | ………… | ………… | …………"),
 "3. T đo = (t1 + t2 + t3) / 30. Sai số = 100 × |T đo − T lý thuyết| / T lý thuyết.",
 "4. Giải thích vì sao đo mười chu kỳ giúp giảm ảnh hưởng của thời gian phản ứng.",
 "Hướng dẫn giáo viên – T lý thuyết lần lượt 0,5 s, 1 s và 1,5 s. Không thay số đo bằng đáp án.",
 "Thang điểm – Bảng đo đủ 3 điểm, tính chu kỳ 3 điểm, sai số 2 điểm, giải thích 2 điểm."
 ].join("\r\n")
 return new Response("\uFEFF"+sheet,{headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"private, no-store","Content-Disposition":"attachment; filename=Phieu-Arduino.txt"}})
}
