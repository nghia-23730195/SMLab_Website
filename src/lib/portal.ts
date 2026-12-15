import {randomBytes,createHash} from "node:crypto"
import {cookies} from "next/headers"
import {prisma} from "./prisma"

export const portalCookie="smlab_customer"
export const token=()=>randomBytes(32).toString("hex")
export const digest=(s:string)=>createHash("sha256").update(s).digest("hex")
export type Account={id:string;name:string;email:string;customerId:string|null}
export type Delivery={id:string;projectId:string;customerId:string;name:string;mime:string;caption:string;created:string}
async function init(){
  await prisma.$transaction([
    prisma.$executeRaw`CREATE TABLE IF NOT EXISTS PortalAccount(id TEXT PRIMARY KEY NOT NULL,email TEXT NOT NULL,name TEXT NOT NULL,password TEXT NOT NULL,customerId TEXT,attempts INTEGER NOT NULL DEFAULT 0,retry TEXT)`,
    prisma.$executeRaw`CREATE UNIQUE INDEX IF NOT EXISTS PortalAccount_email_key ON PortalAccount(email)`,
    prisma.$executeRaw`CREATE UNIQUE INDEX IF NOT EXISTS PortalAccount_customerId_key ON PortalAccount(customerId)`,
    prisma.$executeRaw`CREATE TABLE IF NOT EXISTS PortalSession(hash TEXT PRIMARY KEY NOT NULL,account TEXT NOT NULL,expires TEXT NOT NULL)`,
    prisma.$executeRaw`CREATE TABLE IF NOT EXISTS PortalInvite(customerId TEXT PRIMARY KEY NOT NULL,hash TEXT NOT NULL,expires TEXT NOT NULL)`,
    prisma.$executeRaw`CREATE TABLE IF NOT EXISTS PortalFavorite(account TEXT NOT NULL,kind TEXT NOT NULL,ref TEXT NOT NULL,PRIMARY KEY(account,kind,ref))`,
    prisma.$executeRaw`CREATE TABLE IF NOT EXISTS PortalDelivery(id TEXT PRIMARY KEY NOT NULL,customerId TEXT NOT NULL,projectId TEXT NOT NULL,name TEXT NOT NULL,mime TEXT NOT NULL,caption TEXT NOT NULL,created TEXT NOT NULL,data BLOB NOT NULL)`,
    prisma.$executeRaw`CREATE TABLE IF NOT EXISTS PortalRequest(code TEXT PRIMARY KEY NOT NULL,account TEXT NOT NULL)`
  ])
}
let pending:Promise<void>|undefined
export function portalReady(){return pending??=init().catch(e=>{pending=undefined;throw e})}

export async function account(){
  const key=(await cookies()).get(portalCookie)?.value
  if(!key||process.env.NEXT_PUBLIC_DEMO_READONLY==="1")return null
  await portalReady()
  const [item]=await prisma.$queryRaw<Account[]>`SELECT a.id,a.name,a.email,a.customerId FROM PortalSession s JOIN PortalAccount a ON a.id=s.account WHERE s.hash=${digest(key)} AND s.expires>${new Date().toISOString()}`
  return item??null
}
export async function favorites(id:string){
  return prisma.$queryRaw<{kind:string;ref:string}[]>`SELECT kind,ref FROM PortalFavorite WHERE account=${id}`
}
export async function deliveryList(customerId:string,projectId=""){
  await portalReady()
  return prisma.$queryRaw<Delivery[]>`SELECT id,projectId,customerId,name,mime,caption,created FROM PortalDelivery WHERE customerId=${customerId} AND (${projectId}='' OR projectId=${projectId}) ORDER BY created DESC`
}
export async function portalData(user:Account){
  const id=user.customerId
  const codes=await prisma.$queryRaw<{code:string}[]>`SELECT code FROM PortalRequest WHERE account=${user.id}`
  const requests=await prisma.lead.findMany({where:{code:{in:codes.map(r=>r.code)}},select:{code:true,receiptToken:true,status:true,createdAt:true},orderBy:{createdAt:"desc"}})
  const customer=id?await prisma.customer.findFirst({where:{id,status:{not:"INACTIVE"}},select:{id:true,name:true}}):null
  if(!customer)return {requests,customer:null,quotes:[],orders:[],projects:[],assets:[],files:[]}
  const where={customerId:customer.id}
  const [quotes,orders,projects,assets,files]=await Promise.all([
    prisma.quotation.findMany({where:{...where,status:{in:["SENT","APPROVED","REJECTED","EXPIRED"]}},select:{code:true,title:true,status:true,totalVnd:true,validUntil:true},orderBy:{createdAt:"desc"}}),
    prisma.salesOrder.findMany({where,select:{id:true,code:true,status:true,totalVnd:true,deliveryDate:true},orderBy:{createdAt:"desc"}}),
    prisma.project.findMany({where,select:{id:true,code:true,name:true,phase:true,progressPct:true,dueDate:true},orderBy:{updatedAt:"desc"}}),
    prisma.assetRecord.findMany({where:{...where,type:"WARRANTY"},select:{id:true,name:true,serialNumber:true,status:true,startDate:true,endDate:true},orderBy:{endDate:"desc"}}),
    deliveryList(customer.id)
  ])
  return {requests,customer,quotes,orders,projects,assets,files}
}
