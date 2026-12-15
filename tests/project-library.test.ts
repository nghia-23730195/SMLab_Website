import test from "node:test"
import assert from "node:assert/strict"
import {mkdtempSync,rmSync,writeFileSync,readFileSync} from "node:fs"
import {tmpdir} from "node:os"
import {join} from "node:path"
import {execFileSync} from "node:child_process"
import {NextRequest} from "next/server"
import {matches,related,total} from "../src/lib/project-types"

test("Topic publishing, file permissions and revocation",async t=>{
  const dir=mkdtempSync(join(tmpdir(),"stem-topics-"))
  const db=join(dir,"test.db")
  writeFileSync(db,"")
  process.env.DATABASE_URL="file:"+db.replaceAll("\\","/")
  process.env.JWT_SECRET="test-session-only"
  const cookies=new Map<string,{value:string}>()
  t.mock.method(require("next/headers"),"cookies",async()=>cookies)
  execFileSync(process.execPath,[require.resolve("prisma"),"db","push","--skip-generate"])
  const {prisma}=await import("../src/lib/prisma")
  try{
    const {SESSION_COOKIE,signSessionToken}=await import("../src/lib/auth")
    const {topics,assets}=await import("../src/lib/project-store")
    const {POST}=await import("../src/app/api/de-tai/route")
    const {GET}=await import("../src/app/api/de-tai/[id]/route")
    const post=(data:object)=>POST(new Request("http://localhost/api/de-tai",{method:"POST",body:data instanceof FormData?data:JSON.stringify(data)}))
    const all=await topics()
    assert.equal(all.length,6)
    const p=all.find(v=>v.code==="KHKT-01")!
    assert.equal(total(p),16000)
    assert.ok(matches(p,p.field,p.year,p.difficulty,"16000"))
    assert.ok(!matches(p,"","","","15999"))
    assert.ok(related(p,all).every(v=>v.code!==p.code))
    const code="TEST-01"
    const topic={...p,code,figure:"<script>",status:"DRAFT"}
    const create={action:"save",create:true,topic}
    assert.equal((await post(create)).status,403)
    const admin={value:await signSessionToken({roleCode:"SUPER_ADMIN",id:"test",code:"test",name:"test",email:"",department:"",title:"",roleName:""})}
    cookies.set(SESSION_COOKIE,admin)
    assert.equal((await post(create)).status,200)
    assert.equal((await topics()).length,6)
    assert.equal((await topics(true)).find(v=>v.code===code)?.figure,"")
    assert.equal((await post({...create,create:false,topic:{...topic,status:"PUBLISHED"}})).status,200)
    const customer=await prisma.customer.create({data:{code:"demo",name:"demo",type:"SCHOOL",contactName:"test",contactEmail:"",contactPhone:""}})
    const form=new FormData()
    form.set("file",new Blob([new Uint8Array(readFileSync("prisma/project-samples/KHKT-01.pptx"))]),"demo.pptx")
    form.set("preview",new Blob([new Uint8Array(readFileSync("prisma/project-samples/KHKT-01.pdf"))]),"demo.pdf")
    form.set("code",code)
    form.set("paid","on")
    assert.equal((await post(form)).status,200)
    const [{id}]=await assets(code)
    const get=(key="",query="")=>GET(new NextRequest("http://localhost/api/de-tai/"+id+query,{headers:{cookie:"topic_"+code+"="+key}}),{params:Promise.resolve({id})})
    const {key}=await (await post({action:"issue",code,id:customer.id})).json()
    cookies.clear()
    assert.equal((await get()).status,404)
    assert.equal((await get("","?preview")).status,404)
    assert.equal((await post({action:"unlock",code:p.code,key})).status,403)
    assert.equal((await post({action:"unlock",code,key})).status,200)
    assert.equal((await get(key,"?preview")).headers.get("content-type"),"application/pdf")
    assert.equal((await get(key)).status,200)
    cookies.set(SESSION_COOKIE,admin)
    await post({action:"revoke",code,id:customer.id})
    cookies.clear()
    assert.equal((await get(key)).status,404)
    cookies.set(SESSION_COOKIE,admin)
    await post({action:"access",code,id,paid:false})
    cookies.clear()
    assert.equal((await get()).status,200)
    cookies.set(SESSION_COOKIE,admin)
    await post({action:"save",topic:{...topic,status:"ARCHIVED"}})
    cookies.clear()
    assert.equal((await get()).status,404)
  }finally{
    await prisma.$disconnect()
    rmSync(dir,{recursive:true,force:true})
  }
})
