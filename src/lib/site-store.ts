import {cache} from "react"
import {prisma} from "./prisma"
import {defaults,type SiteContent} from "./site-content"
import {z} from "zod"
import {getSession} from "./auth"

const text=z.string().trim().min(1).max(160)
const url=z.string().trim().max(1000).refine(s=>/^\/(?!\/)[^\\\s]*$/.test(s)||/^https:\/\/[^\s\\]+$/.test(s)&&URL.canParse(s))
const links=z.array(z.object({label:text.max(50),href:url})).max(16).refine(a=>new Set(a.map(l=>l.href)).size===a.length)
const block=z.object({title:text,description:z.string().trim().min(1).max(800)})
export const schema=z.object({
 blocks:z.object({hero:block,journeys:block,products:block,workshop:block,projects:block,contact:block}),
 order:z.array(z.string()).refine(a=>a.length===defaults.order.length&&defaults.order.every(k=>a.includes(k))),
 menu:links,explore:links,support:links,exploreTitle:text,supportTitle:text,tagline:text,
 eyebrow:text,cta:text,href:url,note:z.string().max(250),image:z.union([z.literal(""),url]),alt:z.string().max(200)
}).refine(s=>!s.image||!!s.alt.trim(),{path:["alt"]})
export async function editor(){
 const session=await getSession()
 return session?.roleCode==="SUPER_ADMIN"?session:null
}
export type Revision={id:string;author:string;created:string;publishAt:string|null;cancelled:number;content:string}
export async function ready(){
 await prisma.$executeRawUnsafe('CREATE TABLE IF NOT EXISTS SiteRevision (id TEXT PRIMARY KEY NOT NULL, author TEXT NOT NULL, created TEXT NOT NULL, publishAt TEXT, cancelled INTEGER NOT NULL DEFAULT 0, content TEXT NOT NULL)')
}
export const liveContent=cache(async():Promise<SiteContent>=>{
 await ready()
 const [row]=await prisma.$queryRaw<Revision[]>`SELECT content FROM SiteRevision WHERE cancelled=0 AND publishAt<=${new Date().toISOString()} ORDER BY publishAt DESC, rowid DESC LIMIT 1`
 return row?JSON.parse(row.content):defaults
})
export async function historyRows(){
 await ready()
 const rows=await prisma.$queryRaw<Revision[]>`SELECT * FROM SiteRevision ORDER BY rowid DESC`
 return rows.map(r=>({...r,cancelled:Number(r.cancelled)}))
}
