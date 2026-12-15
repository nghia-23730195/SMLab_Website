import {validFormHeaders} from "./form-helper"
import test from "node:test"
import assert from "node:assert/strict"
import {mkdtempSync,rmSync,writeFileSync} from "node:fs"
import {tmpdir} from "node:os"
import {join} from "node:path"
import {execFileSync} from "node:child_process"
import {estimate,modelSchema,type ModelInput} from "../src/lib/model-quote"

const sample:ModelInput={title:"Vườn cây",description:"Tưới theo độ ẩm",length:30,width:20,height:10,quantity:2,material:"Bìa mô hình",board:"ESP32",extras:["Cảm biến độ ẩm đất"],services:["Lắp ráp","Thiết kế","Lập trình"]}
test("Charges setup once, parts and assembly per unit",()=>{
  assert.equal(estimate(sample).total,1580000)
  assert.equal(estimate({...sample,quantity:1}).total,1190000)
  assert.ok(!modelSchema.safeParse({...sample,quantity:-1}).success)
  assert.ok(!modelSchema.safeParse({...sample,board:"unknown"}).success)
  assert.ok(!modelSchema.safeParse({...sample,extras:[...sample.extras,...sample.extras]}).success)
})

test("Model quote creates lead, private file, receipt and a staff-controlled stage",async t=>{
  const dir=mkdtempSync(join(tmpdir(),"stem-order-"))
  const db=join(dir,"test.db")
  writeFileSync(db,"")
  process.env.DATABASE_URL="file:"+db.replaceAll("\\","/")
  process.env.JWT_SECRET="test-session-only"
  delete process.env.CONFIRMATION_WEBHOOK_URL
  const cookies=new Map<string,{value:string}>()
  t.mock.method(require("next/headers"),"cookies",async()=>cookies)
  execFileSync(process.execPath,[require.resolve("prisma"),"db","push","--skip-generate"])
  const {prisma}=await import("../src/lib/prisma")
  try{
    const {POST}=await import("../src/app/api/leads/route")
    const {GET,PATCH}=await import("../src/app/api/model-orders/[code]/route")
    const {orderStage}=await import("../src/lib/model-orders")
    const {SESSION_COOKIE,signSessionToken}=await import("../src/lib/auth")
    const user=await prisma.user.create({data:{code:"u",email:"user@example.test",passwordHash:"test",name:"Test",department:"R&D",title:"Kỹ sư",role:{create:{name:"RND",code:"RND",permissions:"[]",description:"test"}}}})
    const form=new FormData()
    form.set("contactName","Kiểm thử")
    form.set("phone","0900000000")
    form.set("model",JSON.stringify({...sample,total:1}))
    form.set("consent","on")
    form.set("file",new Blob(["invalid"]),"bad.pdf")
    const send=()=>POST(new Request("http://localhost/api/leads",{method:"POST",body:form,headers:{...validFormHeaders(),"content-length":"2048"}}))
    assert.equal((await send()).status,400)
    form.set("file",new Blob(["%PDF-test"]),"demo.pdf")
    const res=await send()
    assert.equal(res.status,201)
    assert.equal((await send()).status,409)
    const {code,receiptUrl,receivedContent}=await res.json()
    assert.ok(receiptUrl.includes("token="))
    assert.ok(receivedContent.message.includes("1.580.000"))
    assert.equal((await orderStage(code)).stage,"Đã tiếp nhận")
    const ctx={params:Promise.resolve({code})}
    const update=()=>PATCH(new Request("http://localhost",{method:"PATCH",body:JSON.stringify({stage:"Đang chế tạo"})}),ctx)
    assert.equal((await update()).status,403)
    assert.equal((await GET(new Request("http://localhost"),ctx)).status,403)
    cookies.set(SESSION_COOKIE,{value:await signSessionToken({...user,roleCode:"RND",roleName:"RND"})})
    assert.equal((await update()).status,200)
    assert.equal((await orderStage(code)).stage,"Đang chế tạo")
    assert.equal(await (await GET(new Request("http://localhost"),ctx)).text(),"%PDF-test")
  }finally{
    await prisma.$disconnect()
    rmSync(dir,{recursive:true,force:true})
  }
})
