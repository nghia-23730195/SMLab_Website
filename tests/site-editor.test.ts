import test from "node:test"
import assert from "node:assert/strict"
import {mkdtempSync,rmSync} from "node:fs"
import {tmpdir} from "node:os"
import {join} from "node:path"
import {defaults} from "../src/lib/site-content"

test("Website revisions isolate drafts, select scheduled content and preserve history",async()=>{
 const dir=mkdtempSync(join(tmpdir(),"site-editor-"))
 process.env.DATABASE_URL="file:"+join(dir,"site.db").replaceAll("\\","/")
 const {liveContent,historyRows,schema}=await import("../src/lib/site-store")
 const {prisma}=await import("../src/lib/prisma")
 try{
  assert.deepEqual(await liveContent(),defaults)
  assert.ok(schema.safeParse(defaults).success)
  assert.ok(!schema.safeParse({...defaults,href:"javascript:void(0)"}).success)
  assert.ok(!schema.safeParse({...defaults,order:defaults.order.map(()=>"hero")}).success)
  async function add(id:string,at:string|null){
   const content=JSON.stringify({...defaults,tagline:id})
   await prisma.$executeRaw`INSERT INTO SiteRevision(id,author,created,publishAt,content) VALUES(${id},'test','2020',${at},${content})`
  }
  await add("live","2021-01-01T00:00:00.000Z")
  await add("draft",null)
  await add("future","2099-01-01T00:00:00.000Z")
  assert.equal((await liveContent()).tagline,"live")
  await prisma.$executeRaw`UPDATE SiteRevision SET publishAt='2022-01-01T00:00:00.000Z' WHERE id='future'`
  assert.equal((await liveContent()).tagline,"future")
  const old=(await historyRows()).find(r=>r.id==="live")!
  await prisma.$executeRaw`INSERT INTO SiteRevision(id,author,created,publishAt,content) VALUES ('restored','test','2023','2023',${old.content})`
  assert.equal((await liveContent()).tagline,"live")
  assert.equal((await historyRows()).length,4)
 }finally{await prisma.$disconnect();rmSync(dir,{recursive:true,force:true})}
})
