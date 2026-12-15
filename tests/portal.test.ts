import {validFormHeaders} from "./form-helper"
import test from "node:test"
import assert from "node:assert/strict"
import {mkdtempSync,rmSync,writeFileSync} from "node:fs"
import {tmpdir} from "node:os"
import {join} from "node:path"
import {execFileSync} from "node:child_process"

test("Portal accounts, invitation, favorites, CRM isolation and private delivery",async t=>{
 const dir=mkdtempSync(join(tmpdir(),"portal-test-"))
 const db=join(dir,"test.db")
 writeFileSync(db,"")
 process.env.DATABASE_URL="file:"+db.replaceAll("\\","/")
 process.env.JWT_SECRET="portal-test-only"
 delete process.env.CONFIRMATION_WEBHOOK_URL
 const cookies=new Map<string,{value:string}>()
 t.mock.method(require("next/headers"),"cookies",async()=>cookies)
 execFileSync(process.execPath,[require.resolve("prisma"),"db","push","--skip-generate"])
 const {prisma}=await import("../src/lib/prisma")
 try{
  const {SESSION_COOKIE,signSessionToken}=await import("../src/lib/auth")
  const {POST}=await import("../src/app/api/portal/route")
  const {GET}=await import("../src/app/api/portal/files/[id]/route")
  const {account,portalData,portalCookie,favorites}=await import("../src/lib/portal")
  const send=(b:object)=>POST(new Request("http://localhost/api/portal",{method:"POST",headers:b instanceof FormData?{"content-length":"2048"}:{"content-type":"application/json"},body:b instanceof FormData?b:JSON.stringify(b)}))
  const customer=await prisma.customer.create({data:{code:"org",name:"Org",type:"SCHOOL",contactName:"Test",contactEmail:"a@example.test",contactPhone:"0900000000"}})
  const customerId=customer.id
  const now=new Date()
  const project=await prisma.project.create({data:{customerId,code:"demo",name:"prototype",startDate:now,dueDate:now,description:"",progressPct:65}})
  await prisma.quotation.create({data:{code:"quote1",customerId,title:"private draft",validUntil:now}})
  await prisma.quotation.create({data:{code:"quote2",customerId,title:"sent",status:"SENT",validUntil:now}})
  await prisma.salesOrder.create({data:{customerId,code:"order1",deliveryDate:now,shippingAddress:"Demo"}})
  await prisma.assetRecord.create({data:{customerId,serialNumber:"w1",name:"Demo",type:"WARRANTY",startDate:now,endDate:now}})
  const admin={value:await signSessionToken({roleCode:"SUPER_ADMIN",id:"admin",code:"adm",name:"adm",email:"",department:"",title:"",roleName:""})}
  const auth=async(action:string,email:string)=>{
    const res=await send({email,password:"test-password-100",name:"Test",action})
    assert.equal(res.status,200)
    const key=res.headers.get("set-cookie")!.split(";")[0].split("=")[1]
    cookies.set(portalCookie,{value:key})
  }
  await auth("register","a@example.test")
  assert.equal((await account())?.customerId,null)
  assert.equal((await send({action:"invite",id:customerId})).status,403)
  cookies.set(SESSION_COOKIE,admin)
  const {key}=await (await send({action:"invite",id:customerId})).json()
  const form=new FormData()
  form.set("file",new Blob(["%PDF-sample"]),"sample.pdf")
  form.set("projectId",project.id)
  assert.equal((await send(form)).status,200)
  cookies.delete(SESSION_COOKIE)
  assert.equal((await send({action:"link",key})).status,200)
  const first=(await account())!
  const leads=await import("../src/app/api/leads/route")
  const sendLead=(phone="0900000000")=>leads.POST(new Request("http://localhost/api/leads",{method:"POST",headers:{...validFormHeaders(),"Content-Type":"application/json"},body:JSON.stringify({contactName:"Demo",phone,interestType:"CUSTOM_RD",message:"Mẫu thử"})}))
  const invalid=await sendLead("0123456789")
  assert.equal(invalid.status,400)
  assert.equal((await invalid.json()).field,"phone")
  const response=await sendLead("+84 900.000.000")
  assert.equal((await response.clone().json()).receivedContent.phone,"0900000000")
  const retry=await sendLead()
  assert.equal(retry.status,409)
  const duplicate=await retry.json()
  assert.equal(duplicate.duplicate,true)
  assert.equal(duplicate.receiptUrl,undefined)
  assert.equal(response.status,201)
  const data=await portalData(first)
  assert.equal(data.requests.length,1)
  assert.ok(data.requests[0].receiptToken)
  assert.equal(data.quotes.length,1)
  assert.equal(data.orders.length,1)
  assert.equal(data.assets.length,1)
  assert.equal(data.projects[0].progressPct,65)
  const get=()=>GET(new Request("http://localhost"),{params:Promise.resolve({id:data.files[0].id})})
  assert.equal(await (await get()).text(),"%PDF-sample")
  assert.equal((await send({action:"favorite",kind:"topic",ref:"KHKT-01"})).status,200)
  assert.equal((await favorites(first.id)).length,1)
  await send({action:"logout"})
  assert.equal(await account(),null)
  await auth("register","b@example.test")
  assert.equal((await send({action:"link",key})).status,400)
  const other=(await account())!
  assert.equal((await portalData(other)).requests.length,0)
  assert.equal((await portalData(other)).orders.length,0)
  assert.equal((await favorites(other.id)).length,0)
  assert.equal((await get()).status,404)
  await send({action:"logout"})
  await auth("login","a@example.test")
  assert.equal((await get()).status,200)
  cookies.set(SESSION_COOKIE,admin)
  await send({action:"revoke",id:customerId})
  cookies.delete(SESSION_COOKIE)
  assert.equal((await get()).status,404)
  assert.equal((await account())?.customerId,null)
 }finally{
  await prisma.$disconnect()
  rmSync(dir,{recursive:true,force:true})
 }
})
