import {validFormHeaders} from "./form-helper"
import test from "node:test"
import assert from "node:assert/strict"
import {mkdtempSync,writeFileSync,rmSync} from "node:fs"
import {tmpdir} from "node:os"
import {join} from "node:path"
import {execFileSync} from "node:child_process"
import {slots,vietnamDate} from "../src/lib/appointments"

test("Consultation conflicts, verified reviews and publication",async t=>{
 const dir=mkdtempSync(join(tmpdir(),"marketing-test-"))
 const db=join(dir,"test.db")
 writeFileSync(db,"")
 process.env.DATABASE_URL="file:"+db.replaceAll("\\","/")
 process.env.JWT_SECRET="marketing-test-only"
 delete process.env.CONFIRMATION_WEBHOOK_URL
 delete process.env.TELEGRAM_BOT_TOKEN
 delete process.env.NEXT_PUBLIC_DEMO_READONLY
 const cookies=new Map<string,{value:string}>()
 t.mock.method(require("next/headers"),"cookies",async()=>cookies)
 execFileSync(process.execPath,[require.resolve("prisma"),"db","push","--skip-generate"])
 const {prisma}=await import("../src/lib/prisma")
 try{
  const {SESSION_COOKIE,signSessionToken}=await import("../src/lib/auth")
  const {POST:login}=await import("../src/app/api/auth/login/route")
  const {TOTP}=await import("otpauth")
  const bcrypt=await import("bcryptjs")
  const employee={code:"QA-01",email:"qa@example.test",name:"QA",title:"Tester",department:"Test",passwordHash:await bcrypt.default.hash("temporary-test",4)}
  await prisma.user.create({data:{...employee,role:{create:{name:"Test",code:"TEST",permissions:"[]",description:"Test"}}}})
  process.env.ADMIN_TOTP_QA_01="GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"
  const attempt=(mfaCode="")=>login(new Request("http://localhost/api/auth/login",{method:"POST",body:JSON.stringify({email:employee.email,password:"temporary-test",mfaCode})}))
  const challenge=await attempt()
  assert.equal(challenge.status,401)
  assert.equal((await challenge.json()).requiresMfa,true)
  const otp=new TOTP({secret:process.env.ADMIN_TOTP_QA_01}).generate()
  const loggedIn=await attempt(otp)
  assert.equal(loggedIn.status,200)
  assert.ok(loggedIn.headers.get("set-cookie")?.includes(SESSION_COOKIE))
  assert.equal((await attempt(otp)).status,401)
  const {portalReady,portalCookie,digest}=await import("../src/lib/portal")
  const {publicProof,booking}=await import("../src/lib/marketing")
  const {POST}=await import("../src/app/api/marketing/route")
  const leads=await import("../src/app/api/leads/route")
  const request=(b:object)=>new Request("http://localhost/api/test",{method:"POST",headers:{...validFormHeaders(),"content-type":"application/json"},body:JSON.stringify(b)})
  const send=async(b:object)=>(await POST(request(b))).status
  const slot=[1,2].flatMap(i=>slots(vietnamDate(new Date(Date.now()+86400000*i))))[0]
  const schedule=(message="Lần một")=>leads.POST(request({message,contactName:"Demo",phone:"0900000000",interestType:"CUSTOM_RD",appointment:{slot,channel:"Điện thoại",consent:true}}))
  const first=(await (await schedule()).json()).code
  const second=(await (await schedule("Lần hai")).json()).code
  assert.equal((await (await schedule()).json()).duplicate,true)
  assert.equal((await booking(first)).state,"PENDING")
  const confirm={action:"booking",id:first,state:"CONFIRMED"}
  assert.equal(await send(confirm),403)
  const admin={value:await signSessionToken({roleCode:"SUPER_ADMIN",id:"admin",code:"adm",name:"adm",email:"",department:"",title:"",roleName:""})}
  cookies.set(SESSION_COOKIE,admin)
  assert.equal(await send(confirm),200)
  assert.equal(await send({...confirm,id:second}),409)
  assert.equal((await schedule("Lần ba")).status,409)
  assert.equal(await send({...confirm,state:"CANCELLED"}),200)
  assert.equal(await send({...confirm,id:second}),200)
  const {id:customerId}=await prisma.customer.create({data:{code:"org",name:"Org",type:"SCHOOL",contactName:"Test",contactEmail:"a@example.test",contactPhone:"0900000000"}})
  const now=new Date()
  const project=await prisma.project.create({data:{customerId,code:"demo",name:"private",startDate:now,dueDate:now,description:"",progressPct:100,status:"COMPLETED"}})
  assert.equal((await publicProof()).stories.length,0)
  assert.equal(await send({action:"story",id:project.id,title:"Public",summary:"Example",consent:true}),200)
  assert.deepEqual((await publicProof()).stories,[{title:"Public",summary:"Example"}])
  cookies.delete(SESSION_COOKIE)
  const {id}=await prisma.salesOrder.create({data:{customerId,code:"order",deliveryDate:now,shippingAddress:"Demo",status:"DELIVERED"}})
  await portalReady()
  await prisma.$executeRaw`INSERT INTO PortalAccount(id,email,name,password,customerId) VALUES('a','a@example.test','a','x','other')`
  await prisma.$executeRaw`INSERT INTO PortalSession(hash,account,expires) VALUES(${digest("key")},'a','2099-01-01')`
  cookies.set(portalCookie,{value:"key"})
  const review={action:"review",id,comment:"Testing only",stars:4,consent:true}
  assert.equal(await send(review),403)
  await prisma.$executeRaw`UPDATE PortalAccount SET customerId=${customerId} WHERE id='a'`
  assert.equal(await send(review),200)
  assert.equal((await publicProof()).reviews.length,0)
  cookies.set(SESSION_COOKIE,admin)
  const [{created}]=await prisma.$queryRaw<{created:string}[]>`SELECT created FROM OrderReview`
  assert.equal(await send({action:"moderate",id,created,state:"APPROVED"}),200)
  assert.equal((await publicProof()).reviews[0].stars,4)
  assert.equal(await send({action:"withdraw",id}),200)
  assert.equal((await publicProof()).reviews.length,0)
 }finally{
  await prisma.$disconnect()
  rmSync(dir,{recursive:true,force:true})
 }
})
