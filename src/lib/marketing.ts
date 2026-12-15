import {prisma} from "./prisma"
import {absoluteUrl,sendTelegram,telegramConfigured} from "./outbound"
import type {Booking} from "./appointments"

async function init(){
 await prisma.$transaction([
  prisma.$executeRaw`CREATE TABLE IF NOT EXISTS Consultation(code TEXT PRIMARY KEY NOT NULL,slot TEXT NOT NULL,channel TEXT NOT NULL,state TEXT NOT NULL,reserved TEXT)`,
  prisma.$executeRaw`CREATE UNIQUE INDEX IF NOT EXISTS Consultation_reserved_key ON Consultation(reserved)`,
  prisma.$executeRaw`CREATE TABLE IF NOT EXISTS OrderReview(orderId TEXT PRIMARY KEY NOT NULL,customerId TEXT NOT NULL,stars INTEGER NOT NULL,comment TEXT NOT NULL,state TEXT NOT NULL,created TEXT NOT NULL)`,
  prisma.$executeRaw`CREATE TABLE IF NOT EXISTS ProjectStory(projectId TEXT PRIMARY KEY NOT NULL,title TEXT NOT NULL,summary TEXT NOT NULL,published TEXT NOT NULL)`,
  prisma.$executeRaw`CREATE TABLE IF NOT EXISTS MarketingChannel(id TEXT PRIMARY KEY NOT NULL,phone TEXT NOT NULL)`
 ])
}
let pending:Promise<void>|undefined
export function marketingReady(){return pending??=init().catch(e=>{pending=undefined;throw e})}
export async function zaloNumber(){
 await marketingReady()
 const [record]=await prisma.$queryRaw<{phone:string}[]>`SELECT phone FROM MarketingChannel WHERE id='zalo'`
 return record?.phone||""
}
export async function booking(code:string){
 await marketingReady()
 const [record]=await prisma.$queryRaw<Booking[]>`SELECT code,slot,state,channel FROM Consultation WHERE code=${code}`
 return record
}
export async function publicProof(){
 await marketingReady()
 const [stories,reviews]=await Promise.all([
   prisma.$queryRaw<{title:string;summary:string}[]>`SELECT s.title,s.summary FROM ProjectStory s JOIN Project p ON p.id=s.projectId WHERE p.status='COMPLETED' AND p.progressPct=100 ORDER BY s.published DESC LIMIT 24`,
   prisma.$queryRaw<{comment:string;stars:number;created:string}[]>`SELECT r.comment,r.stars,r.created FROM OrderReview r JOIN SalesOrder o ON o.id=r.orderId AND r.customerId=o.customerId WHERE o.status='DELIVERED' AND r.state='APPROVED' ORDER BY r.created DESC LIMIT 24`
 ])
 return {stories,reviews:reviews.map(r=>({...r,stars:Number(r.stars)}))}
}
export {telegramConfigured} from "./outbound"
export async function notifySales(code:string,appointment:boolean){
 const link=absoluteUrl("/admin/leads?highlight="+encodeURIComponent(code))
 const ok=await sendTelegram("SM-LAB · "+(appointment?"Yêu cầu đặt lịch":"Yêu cầu tư vấn")+" mới "+code+". Mở Admin để xử lý:\n"+link)
 if(!ok&&telegramConfigured()&&process.env.NEXT_PUBLIC_DEMO_READONLY!=="1"){
  await prisma.auditLog.create({data:{actorName:"Website",module:"Marketing",action:"TELEGRAM_FAILED",targetId:code,detail:"Không gửi được thông báo Telegram",severity:"WARNING"}}).catch(()=>{})
 }
}
