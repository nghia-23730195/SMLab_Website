import {normalizePhone} from "./vietnam-phone"
import {createHash, createHmac, randomBytes, timingSafeEqual} from "node:crypto"
import {isIP} from "node:net"
import type {Prisma} from "@prisma/client"
import {prisma} from "./prisma"

const windowMs = 600_000
const day = 86_400_000
function digest(kind:string, value:string) {
  const secret = process.env.JWT_SECRET
  if (!secret?.trim()) throw new Error("JWT_SECRET is required")
  return createHmac("sha256", secret).update(kind+"\0"+value).digest("hex")
}

function clientKey(req:Request) {
  // Only use a proxy header when the operator explicitly trusts its last hop.
  const proxy = process.env.FORM_PROXY
  const raw = proxy==="cloudflare" ? req.headers.get("cf-connecting-ip")
    : proxy==="forwarded" ? req.headers.get("x-forwarded-for")?.split(",").at(-1)
    : req.headers.get("x-smlab-peer")
  let ip = raw?.trim().replace(/^::ffff:(?=\d+\.)/i,"") || ""
  if (isIP(ip)===6) ip=new URL("http://["+ip+"]").hostname
  else if (!isIP(ip)) ip="unknown"
  return digest("ip",ip)
}

export function issueTicket(req:Request, now=Date.now()) {
  const stamp = now+"."+randomBytes(12).toString("hex")
  return stamp+"."+digest("ticket",clientKey(req)+stamp)
}

let ready:Promise<void>|undefined
async function init(){
  await prisma.$transaction([
    prisma.$executeRaw`CREATE TABLE IF NOT EXISTS FormHit(id INTEGER PRIMARY KEY AUTOINCREMENT, ip TEXT NOT NULL, at BIGINT NOT NULL)`,
    prisma.$executeRaw`CREATE INDEX IF NOT EXISTS FormHit_ip_at_idx ON FormHit(ip,at)`,
    prisma.$executeRaw`CREATE INDEX IF NOT EXISTS FormHit_at_idx ON FormHit(at)`,
    prisma.$executeRaw`CREATE TABLE IF NOT EXISTS FormSubmission(fingerprint TEXT PRIMARY KEY NOT NULL, code TEXT NOT NULL, at BIGINT NOT NULL)`,
    prisma.$executeRaw`CREATE INDEX IF NOT EXISTS FormSubmission_at_idx ON FormSubmission(at)`
  ])
}
const reject=(error:string,status=400)=>Response.json({error},{status})
export async function guardForm(req:Request,now=Date.now()){
  if(!req.headers.get("x-form-ticket"))return reject("Biểu mẫu chưa sẵn sàng. Vui lòng đợi 3 giây hoặc tải lại trang.")
  if(process.env.NEXT_PUBLIC_DEMO_READONLY==="1" || req.headers.get("sec-fetch-site")==="cross-site" || req.headers.get("x-form-trap")!=="empty")
    return reject("Không thể xác thực biểu mẫu. Hãy tải lại trang.",403)
  const ticket=req.headers.get("x-form-ticket")||""
  const ip=clientKey(req)
  const [stamp,nonce,signature]=ticket.split(".")
  if(!/^\d{13}\.[a-f0-9]{24}\.[a-f0-9]{64}$/.test(ticket) ||
     !timingSafeEqual(Buffer.from(signature), Buffer.from(digest("ticket",ip+stamp+"."+nonce))) ||
     now-Number(stamp)>day)
    return reject("Phiên gửi đã hết hạn hoặc không hợp lệ. Vui lòng tải lại trang.",403)
  if(now-Number(stamp)<3000)return reject("Vui lòng chờ 3 giây sau khi mở biểu mẫu rồi gửi lại.")
  await (ready??=init().catch(err=>{ready=undefined;throw err}))
  const cutoff=now-windowMs
  const [, ,count, oldest]=await prisma.$transaction([
    prisma.$executeRaw`DELETE FROM FormHit WHERE at<=${cutoff}`,
    prisma.$executeRaw`DELETE FROM FormSubmission WHERE at<=${now-day}`,
    prisma.$executeRaw`INSERT INTO FormHit(ip,at) SELECT ${ip},${now} WHERE (SELECT COUNT(*) FROM FormHit WHERE ip=${ip} AND at>${cutoff})<5`,
    prisma.$queryRaw<{at:string}[]>`SELECT CAST(at AS TEXT) AS at FROM FormHit WHERE ip=${ip} ORDER BY FormHit.at LIMIT 1`
  ])
  if(!count){
    const seconds=Math.max(1,Math.ceil((Number(oldest[0].at)-cutoff)/1000))
    return Response.json({error:"Đã đạt giới hạn 5 yêu cầu trong 10 phút. Thử lại sau "+seconds+" giây."},
      {status:429,headers:{"Retry-After":String(seconds)}})
  }
  return null
}

export function fingerprint(phone:string,content:unknown,bytes?:Buffer|null){
  const number=normalizePhone(phone)
  const file=bytes?createHash("sha256").update(bytes).digest("hex"):null
  return digest("submission",JSON.stringify([number,content,file]))
}
export function clean(value:string){return value.normalize("NFC").trim().replace(/\s+/g," ").toLowerCase()}

export async function alreadySubmitted(key:string){
  const rows=await prisma.$queryRaw<unknown[]>`SELECT 1 FROM FormSubmission WHERE fingerprint=${key} AND at>${Date.now()-day}`
  return rows.length>0
}
// The claim and business record commit together, including for simultaneous retries.
export async function claim(tx:Prisma.TransactionClient,key:string,code:string,now=Date.now()){
  return tx.$executeRaw`INSERT INTO FormSubmission(fingerprint,code,at) VALUES(${key},${code},${now})
    ON CONFLICT(fingerprint) DO UPDATE SET code=excluded.code,at=excluded.at WHERE FormSubmission.at<=${now-day}`
}
export function duplicate(){
  return Response.json({duplicate:true,error:"Nội dung này đã được tiếp nhận trong 24 giờ qua. Hệ thống giữ yêu cầu cũ, bạn không cần gửi lại."},{status:409})
}
