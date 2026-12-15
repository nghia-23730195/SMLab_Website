import {NextRequest} from "next/server"
import {prisma} from "@/lib/prisma"
import {getSession} from "@/lib/auth"
import {assets,topics,unlocked} from "@/lib/project-store"

const mime:Record<string,string>={pdf:"application/pdf",mp4:"video/mp4",webm:"video/webm",jpeg:"image/jpeg",png:"image/png",webp:"image/webp"}
export async function GET(req:NextRequest,{params}:{params:Promise<{id:string}>}){
  const {id}=await params
  const file=(await assets()).find(a=>a.id===id)
  const deny=()=>new Response(null,{status:404,headers:{"Cache-Control":"private, no-store"}})
  if(!file)return deny()
  const admin=process.env.NEXT_PUBLIC_DEMO_READONLY!=="1"&&(await getSession())?.roleCode==="SUPER_ADMIN"
  const code=file.code
  const access=admin||(process.env.NEXT_PUBLIC_DEMO_READONLY!=="1"&&await unlocked(code,req.cookies.get("topic_"+code)?.value))
  if(!admin&&!(await topics()).some(p=>p.code===code))return deny()
  if(file.paid&&!access)return deny()
  const preview=file.type.startsWith("ppt")&&req.nextUrl.searchParams.has("preview")
  const type=preview?"pdf":file.type
  const range=req.headers.get("range")?.match(/^bytes=(\d+)-(\d*)$/)
  const partial=!!range&&!preview
  const start=partial?Number(range[1]):0
  const end=partial&&range[2]?Math.min(file.size-1,Number(range[2])):file.size-1
  if(start>end)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+file.size}})
  const [row]=await prisma.$queryRaw<{bytes:Buffer}[]>`SELECT CASE WHEN ${preview?1:0}=1 THEN preview ELSE substr(data,${start+1},${end-start+1}) END AS bytes FROM LibraryFile WHERE id=${id} AND (paid=0 OR ${access?1:0}=1)`
  if(!row?.bytes)return deny()
  const headers=new Headers({"Content-Type":mime[type]||"application/octet-stream","Cache-Control":"private, no-store",
    "Content-Length":String(row.bytes.length),"X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex",
    "Content-Disposition":(mime[type]&&!req.nextUrl.searchParams.has("download")?"inline":"attachment")+
      "; filename*=UTF-8''"+encodeURIComponent(preview?code+".pdf":file.name)})
  if(!preview)headers.set("Accept-Ranges","bytes")
  if(partial)headers.set("Content-Range",`bytes ${start}-${end}/${file.size}`)
  return new Response(new Uint8Array(row.bytes),{headers,status:partial?206:200})
}
