import {account,portalReady} from "@/lib/portal"
import {prisma} from "@/lib/prisma"
import {getSession} from "@/lib/auth"

export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){
  const deny=()=>new Response(null,{status:404})
  if(process.env.NEXT_PUBLIC_DEMO_READONLY==="1")return deny()
  const {id}=await params
  await portalReady()
  const staff=await getSession()
  const user=await account()
  if(!staff&&!user?.customerId)return deny()
  const [file]=await prisma.$queryRaw<{name:string;mime:string;data:Buffer}[]>`
    SELECT f.name,f.mime,f.data FROM PortalDelivery f JOIN Project p ON f.projectId=p.id AND f.customerId=p.customerId
    JOIN Customer c ON c.id=p.customerId
    WHERE f.id=${id} AND ((c.status!='INACTIVE' AND c.id=${user?.customerId??null}) OR p.managerId=${staff?.id??null} OR ${staff?.roleCode==="SUPER_ADMIN"?1:0}=1)`
  if(!file)return deny()
  return new Response(new Uint8Array(file.data),{headers:{"Content-Type":file.mime,"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Content-Disposition":(new URL(req.url).searchParams.has("download")?"attachment":"inline")+"; filename*=UTF-8''"+encodeURIComponent(file.name)}})
}
