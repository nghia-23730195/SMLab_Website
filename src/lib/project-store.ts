import {createHash,randomBytes} from "node:crypto"
import {z} from "zod"
import {prisma} from "./prisma"
import {samples} from "./project-seed"
import {levels,difficulties,type Topic,type Asset} from "./project-types"

const short=z.string().trim().min(1).max(140)
const text=z.string().trim().min(1).max(3000)
export const topicSchema=z.object({
  days:z.number().int().min(1).max(3650).optional(),
  purposes:z.array(z.enum(["Thực hành STEM","Đồ án"])).max(2).optional(),
  code:z.string().regex(/^[A-Z0-9][A-Z0-9-]{1,39}$/),kind:z.enum(["KHKT","STTTND"]),
  level:short.refine(s=>levels.includes(s)),field:short,title:short,
  year:z.string().regex(/^\d{4}–\d{4}$/).refine(s=>Number(s.slice(5))===Number(s.slice(0,4))+1),
  difficulty:short.refine(s=>difficulties.includes(s)),example:z.boolean(),
  description:text,materials:text,method:text,measure:text,improvement:text,
  status:z.enum(["PUBLISHED","ARCHIVED","DRAFT"]),
  parts:z.array(z.object({name:short,qty:z.number().int().positive().max(9999),price:z.number().int().min(0).max(1000000000)})).min(1).max(100)
})
async function init(){
  await prisma.$transaction([
    prisma.$executeRaw`CREATE TABLE IF NOT EXISTS LibraryTopic(code TEXT NOT NULL PRIMARY KEY,content TEXT NOT NULL)`,
    prisma.$executeRaw`CREATE TABLE IF NOT EXISTS LibraryFile(id TEXT NOT NULL PRIMARY KEY,code TEXT NOT NULL,name TEXT NOT NULL,type TEXT NOT NULL,paid INTEGER NOT NULL,data BLOB NOT NULL,preview BLOB)`,
    prisma.$executeRaw`CREATE TABLE IF NOT EXISTS LibraryGrant(hash TEXT NOT NULL PRIMARY KEY,code TEXT NOT NULL,customer TEXT NOT NULL,expires TEXT NOT NULL)`,
    prisma.$executeRaw`CREATE UNIQUE INDEX IF NOT EXISTS LibraryGrant_code_customer_key ON LibraryGrant(code,customer)`,
    ...samples.map(p=>prisma.$executeRaw`INSERT OR IGNORE INTO LibraryTopic(code,content) VALUES(${p.code},${JSON.stringify(p)})`)
  ])
}
let pending:Promise<void>|undefined
export function ready(){
  return pending??=init().catch(e=>{pending=undefined;throw e})
}
export async function topics(admin=false):Promise<Topic[]>{
  await ready()
  const rows=await prisma.$queryRaw<{content:string}[]>`SELECT content FROM LibraryTopic ORDER BY rowid DESC`
  return rows.map(r=>JSON.parse(r.content) as Topic).filter(p=>admin||p.status==="PUBLISHED")
}
export async function assets(code?:string){
  await ready()
  const rows=await prisma.$queryRaw<Asset[]>`SELECT id,code,name,type,paid,length(data) AS size FROM LibraryFile WHERE (${code??""}='' OR code=${code??""}) ORDER BY rowid DESC`
  return rows.map(a=>({...a,size:Number(a.size),paid:Number(a.paid)}))
}
export async function saveTopic(input:unknown,create:boolean){
  await ready()
  const result=topicSchema.safeParse(input)
  if(!result.success)return false
  const {code}=result.data
  const original=samples.find(p=>p.code===code)
  const content=JSON.stringify({...result.data,figure:original?.figure??"",caption:original?.caption??""})
  return create?prisma.$executeRaw`INSERT OR IGNORE INTO LibraryTopic(code,content) VALUES(${code},${content})`
    :prisma.$executeRaw`UPDATE LibraryTopic SET content=${content} WHERE code=${code}`
}
const hash=(key:string)=>createHash("sha256").update(key).digest("hex")
export async function issue(code:string,customer:string){
  const key=randomBytes(24).toString("hex")
  const expires=new Date(Date.now()+30*86400000).toISOString()
  await prisma.$executeRaw`INSERT OR REPLACE INTO LibraryGrant(hash,code,customer,expires) VALUES(${hash(key)},${code},${customer},${expires})`
  return key
}
export async function unlocked(code:string,key?:string){
  if(!key||!/^[a-f0-9]{48}$/.test(key))return false
  await ready()
  const rows=await prisma.$queryRaw<unknown[]>`SELECT 1 FROM LibraryGrant g JOIN Customer c ON c.id=g.customer WHERE g.code=${code} AND g.hash=${hash(key)} AND g.expires>${new Date().toISOString()}`
  return rows.length>0
}
