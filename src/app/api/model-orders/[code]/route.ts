import {getSession} from "@/lib/auth"
import {prisma} from "@/lib/prisma"
import {orderStage} from "@/lib/model-orders"
import {stages} from "@/lib/model-quote"

type Context={params:Promise<{code:string}>}
async function staff(code:string){
  const session=await getSession()
  if(!session)return null
  const owner=await prisma.lead.findUnique({where:{code},select:{assignedToId:true}})
  return owner&&(session.roleCode==="SUPER_ADMIN"||session.id===owner.assignedToId)?session:null
}
export async function GET(_:Request,{params}:Context){
  const {code}=await params
  if(!await staff(code))return new Response(null,{status:403})
  const info=await orderStage(code)
  if(!info?.filename)return new Response(null,{status:404})
  const [file]=await prisma.$queryRaw<{data:Buffer}[]>`SELECT data FROM ModelOrder WHERE code=${code}`
  return new Response(new Uint8Array(file.data),{headers:{"Cache-Control":"private, no-store","Content-Type":"application/octet-stream","X-Content-Type-Options":"nosniff","Content-Disposition":"attachment; filename*=UTF-8''"+encodeURIComponent(info.filename)}})
}
export async function PATCH(req:Request,{params}:Context){
  const {code}=await params
  const user=await staff(code)
  if(!user)return new Response(null,{status:403})
  const {stage}=await req.json().catch(()=>({}))
  if(!stages.includes(stage)||!await orderStage(code))return new Response(null,{status:400})
  await prisma.$transaction([
    prisma.$executeRaw`UPDATE ModelOrder SET stage=${stage},updated=${new Date().toISOString()} WHERE code=${code}`,
    prisma.auditLog.create({data:{userId:user.id,actorName:user.name,action:"MODEL_STAGE",module:"STEM",targetId:code,detail:stage}})
  ])
  return Response.json({stage})
}
