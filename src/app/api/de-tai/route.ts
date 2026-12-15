import {randomUUID} from "node:crypto"
import {NextResponse} from "next/server"
import {getSession} from "@/lib/auth"
import {prisma} from "@/lib/prisma"
import {topics,issue,saveTopic,unlocked} from "@/lib/project-store"

const error=(message:string,status=400)=>Response.json({error:message},{status})
const ok=()=>Response.json({ok:true})
function format(b:Buffer){
  if(b.subarray(0,5).toString()==="%PDF-")return "pdf"
  if(b.subarray(0,4).toString("hex")==="89504e47")return "png"
  if(b.subarray(0,3).toString("hex")==="ffd8ff")return "jpeg"
  if(b.subarray(8,12).toString()==="WEBP")return "webp"
  if(b.subarray(4,8).toString()==="ftyp")return "mp4"
  if(b.subarray(0,4).toString("hex")==="1a45dfa3")return "webm"
  return ""
}
export async function POST(req:Request){
  if(process.env.NEXT_PUBLIC_DEMO_READONLY==="1")return error("Chỉ xem",403)
  const multipart=req.headers.get("content-type")?.includes("multipart/form-data")
  const body=multipart?null:await req.json().catch(()=>null)
  if(body?.action==="unlock"){
    if(typeof body.code!=="string"||typeof body.key!=="string"||!await unlocked(body.code,body.key))return error("Mã không đúng đề tài hoặc đã hết hạn.",403)
    const res=NextResponse.json({ok:true})
    res.cookies.set("topic_"+body.code,body.key,{httpOnly:true,secure:new URL(req.url).protocol==="https:",sameSite:"lax",path:"/",maxAge:30*86400})
    return res
  }
  if((await getSession())?.roleCode!=="SUPER_ADMIN")return error("Không có quyền",403)
  const all=await topics(true)
  if(multipart){
    const form=await req.formData()
    const file=form.get("file"), preview=form.get("preview"),code=String(form.get("code"))
    if(!all.some(p=>p.code===code)||!(file instanceof File)||!file.size||file.size>50*1024*1024)return error("Chọn tệp tối đa 50 MB và lưu đề tài trước.")
    const data=Buffer.from(await file.arrayBuffer())
    let type=format(data), pdf:Buffer|null=null
    if(/\.pptx?$/i.test(file.name)){
      type=file.name.toLowerCase().endsWith(".pptx")?"pptx":"ppt"
      if(!(preview instanceof File)||preview.size>50*1024*1024)return error("Cần bản PDF xem trước, tối đa 50 MB.")
      pdf=Buffer.from(await preview.arrayBuffer())
      if(format(pdf)!=="pdf"||!(type==="pptx"?data.subarray(0,4).toString("hex")==="504b0304"&&data.includes("ppt/presentation.xml"):data.subarray(0,4).toString("hex")==="d0cf11e0"))return error("Kiểm tra tệp PowerPoint và bản PDF.")
    }
    if(!type)return error("Định dạng tệp không hỗ trợ.")
    await prisma.$executeRaw`INSERT INTO LibraryFile(id,code,name,type,paid,data,preview) VALUES(${randomUUID()},${code},${file.name.slice(-150)},${type},${form.get("paid")==="on"?1:0},${data},${pdf})`
    return ok()
  }
  if(body?.action==="save"){
    const result=await saveTopic(body.topic,body.create===true)
    if(result===false)return error("Kiểm tra các trường bắt buộc, mã đề tài, năm học liên tiếp và bảng chi phí.")
    return result?ok():error("Mã đã tồn tại hoặc không tìm thấy đề tài.",409)
  }
  if(typeof body?.code!=="string"||!all.some(p=>p.code===body.code))return error("Không tìm thấy đề tài.")
  const {code,action,id}=body
  if(typeof id!=="string")return error("Thiếu thông tin")
  if(action==="issue"||action==="revoke"){
    if(!await prisma.customer.findUnique({where:{id}}))return error("Không tìm thấy khách hàng.")
    if(action==="issue")return Response.json({key:await issue(code,id)},{headers:{"Cache-Control":"no-store"}})
    await prisma.$executeRaw`DELETE FROM LibraryGrant WHERE code=${code} AND customer=${id}`
    return ok()
  }
  if(action==="remove")await prisma.$executeRaw`DELETE FROM LibraryFile WHERE id=${id} AND code=${code}`
  else if(action==="access"&&typeof body.paid==="boolean")await prisma.$executeRaw`UPDATE LibraryFile SET paid=${body.paid?1:0} WHERE id=${id} AND code=${code}`
  else return error("Thao tác không hợp lệ")
  return ok()
}
