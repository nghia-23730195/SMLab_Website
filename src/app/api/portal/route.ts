import {NextResponse} from "next/server"
import {cookies} from "next/headers"
import bcrypt from "bcryptjs"
import {z} from "zod"
import {prisma} from "@/lib/prisma"
import {getSession} from "@/lib/auth"
import {account,digest,portalCookie,portalReady,token} from "@/lib/portal"
import {topics} from "@/lib/project-store"

const fail=(error:string,status=400)=>Response.json({error},{status})
const ok=(value:object={ok:true})=>NextResponse.json(value,{headers:{"Cache-Control":"private, no-store"}})
const forbidden=()=>fail("Bạn không có quyền thực hiện thao tác này.",403)
const credentials=z.object({email:z.string().trim().email().max(254).toLowerCase(),password:z.string().min(10).refine(s=>Buffer.byteLength(s)<=72)})
const later=(seconds:number)=>new Date(Date.now()+1000*seconds).toISOString()

export async function POST(req:Request){
  if(process.env.NEXT_PUBLIC_DEMO_READONLY==="1")return forbidden()
  if(req.headers.get("sec-fetch-site")==="cross-site")return forbidden()
  await portalReady()
  if(req.headers.get("content-type")?.includes("multipart/form-data")){
    const staff=await getSession()
    if(!staff)return forbidden()
    const len=Number(req.headers.get("content-length"))
    if(!len||len>26*1024*1024)return fail("Tệp quá lớn.")
    const form=await req.formData()
    const project=await prisma.project.findUnique({where:{id:String(form.get("projectId"))}})
    if(!project||(staff.roleCode!=="SUPER_ADMIN"&&project.managerId!==staff.id))return forbidden()
    const file=form.get("file")
    if(!(file instanceof File)||!file.size||file.size>25*1024*1024)return fail("Chọn tệp tối đa 25 MB.")
    const data=Buffer.from(await file.arrayBuffer())
    const sig=data.subarray(0,4).toString("hex")
    const mime=sig==="89504e47"?"image/png":sig.startsWith("ffd8ff")?"image/jpeg":data.subarray(8,12).toString()==="WEBP"?"image/webp":data.subarray(0,5).toString()==="%PDF-"?"application/pdf":null
    if(!mime)return fail("Chỉ hỗ trợ JPG, PNG, WebP hoặc PDF.")
    const name=file.name.replace(/[^\p{L}\p{N} ._-]/gu,"_").slice(-140)
    const caption=String(form.get("caption")||"").trim().slice(0,250)
    await prisma.$executeRaw`INSERT INTO PortalDelivery(id,projectId,customerId,name,mime,caption,created,data) VALUES(${token()},${project.id},${project.customerId},${name},${mime},${caption},${later(0)},${data})`
    return ok()
  }
  if(!req.headers.get("content-type")?.includes("application/json"))return fail("Sai định dạng.")
  const b=await req.json().catch(()=>null)
  const action=b?.action
  if(action==="login"||action==="register"){
    const parsed=credentials.safeParse(b)
    if(!parsed.success)return fail("Cần email hợp lệ và mật khẩu từ 10 ký tự, tối đa 72 byte.")
    const {email,password}=parsed.data
    let id:string
    if(action==="register"){
      const name=typeof b.name==="string"?b.name.trim():""
      if(name.length<2||name.length>100)return fail("Nhập họ tên từ 2 đến 100 ký tự.")
      id=token()
      const hash=await bcrypt.hash(password,12)
      const created=await prisma.$executeRaw`INSERT OR IGNORE INTO PortalAccount(id,name,email,password) VALUES(${id},${name},${email},${hash})`
      if(!created)return fail("Không thể đăng ký email này. Vui lòng đăng nhập.",409)
    }else{
      const [row]=await prisma.$queryRaw<{id:string;password:string;retry:string|null}[]>`SELECT id,password,retry FROM PortalAccount WHERE email=${email}`
      if(row?.retry&&row.retry>later(0))return fail("Vui lòng thử lại sau 5 phút.",429)
      if(!row||!await bcrypt.compare(password,row.password)){
        if(row)await prisma.$executeRaw`UPDATE PortalAccount SET retry=CASE WHEN attempts>=4 THEN ${later(300)} ELSE NULL END,attempts=(attempts+1)%5 WHERE id=${row.id}`
        return fail("Email hoặc mật khẩu chưa đúng.",401)
      }
      id=row.id
      await prisma.$executeRaw`UPDATE PortalAccount SET retry=NULL,attempts=0 WHERE id=${id}`
    }
    const key=token(),age=7*86400
    await prisma.$executeRaw`INSERT INTO PortalSession(hash,account,expires) VALUES(${digest(key)},${id},${later(age)})`
    const res=ok()
    res.cookies.set(portalCookie,key,{httpOnly:true,sameSite:"lax",secure:new URL(req.url).protocol==="https:",path:"/",maxAge:age})
    return res
  }
  if(action==="logout"){
    const key=(await cookies()).get(portalCookie)?.value
    if(key)await prisma.$executeRaw`DELETE FROM PortalSession WHERE hash=${digest(key)}`
    const res=ok()
    res.cookies.delete(portalCookie)
    return res
  }
  if(action==="invite"||action==="revoke"){
    if((await getSession())?.roleCode!=="SUPER_ADMIN"||typeof b.id!=="string")return forbidden()
    const customer=await prisma.customer.findUnique({where:{id:b.id}})
    if(!customer||customer.status==="INACTIVE")return fail("Hồ sơ không hoạt động.")
    if(action==="revoke"){
      await prisma.$transaction([
        prisma.$executeRaw`DELETE FROM PortalInvite WHERE customerId=${b.id}`,
        prisma.$executeRaw`UPDATE PortalAccount SET customerId=NULL WHERE customerId=${b.id}`
      ])
      return ok()
    }
    const key=token()
    await prisma.$executeRaw`INSERT OR REPLACE INTO PortalInvite(customerId,hash,expires) VALUES(${b.id},${digest(key)},${later(86400)})`
    return ok({key})
  }
  if(action==="remove"){
    const staff=await getSession()
    if(!staff||typeof b.id!=="string")return forbidden()
    const [row]=await prisma.$queryRaw<{projectId:string}[]>`SELECT projectId FROM PortalDelivery WHERE id=${b.id}`
    if(!row)return fail("Không tìm thấy tệp.")
    const p=await prisma.project.findUnique({where:{id:row.projectId}})
    if(staff.roleCode!=="SUPER_ADMIN"&&p?.managerId!==staff.id)return forbidden()
    await prisma.$executeRaw`DELETE FROM PortalDelivery WHERE id=${b.id}`
    return ok()
  }
  const user=await account()
  if(!user)return fail("Vui lòng đăng nhập.",401)
  if(action==="link"&&typeof b.key==="string"&&!user.customerId){
    const hash=digest(b.key.trim())
    const linked=await prisma.$transaction(async tx=>{
      const [invite]=await tx.$queryRaw<{customerId:string}[]>`SELECT customerId FROM PortalInvite WHERE hash=${hash} AND expires>${later(0)}`
      if(!invite)return false
      const count=await tx.$executeRaw`UPDATE OR IGNORE PortalAccount SET customerId=${invite.customerId} WHERE id=${user.id} AND customerId IS NULL`
      if(count)await tx.$executeRaw`DELETE FROM PortalInvite WHERE hash=${hash}`
      return count
    })
    return linked?ok():fail("Mã đã dùng, hết hạn hoặc hồ sơ đã có tài khoản.")
  }
  if(action==="favorite"&&typeof b.ref==="string"&&["topic","product"].includes(b.kind)){
    if(b.remove)await prisma.$executeRaw`DELETE FROM PortalFavorite WHERE account=${user.id} AND kind=${b.kind} AND ref=${b.ref}`
    else{
      const available=b.kind==="product"?await prisma.product.findFirst({where:{slug:b.ref,status:"PUBLISHED"}}):(await topics()).some(p=>p.code===b.ref)
      if(!available)return fail("Nội dung không còn công khai.")
      await prisma.$executeRaw`INSERT OR IGNORE INTO PortalFavorite(account,kind,ref) VALUES(${user.id},${b.kind},${b.ref})`
    }
    return ok()
  }
  return fail("Không thể xử lý yêu cầu.")
}
