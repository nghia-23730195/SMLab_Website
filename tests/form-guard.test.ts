import test from "node:test"
import assert from "node:assert/strict"
import {mkdtempSync,rmSync,writeFileSync} from "node:fs"
import {tmpdir} from "node:os"
import {join} from "node:path"

test("Signed form age, trap, sliding IP quota, atomic deduplication and expiry",async()=>{
  const dir=mkdtempSync(join(tmpdir(),"guard-"))
  const db=join(dir,"test.db")
  writeFileSync(db,"")
  process.env.DATABASE_URL="file:"+db.replaceAll("\\","/")
  process.env.JWT_SECRET="test-guard"
  process.env.FORM_PROXY="forwarded"
  delete process.env.NEXT_PUBLIC_DEMO_READONLY
  const {prisma}=await import("../src/lib/prisma")
  const {guardForm,issueTicket,claim,clean,fingerprint}=await import("../src/lib/form-guard")
  const start=Date.now()
  function request(ip:string,time:number,trap="empty",path="leads"){
    const req=new Request("http://localhost/api/"+path,{method:"POST",headers:{"x-forwarded-for":ip,"x-form-trap":trap}})
    req.headers.set("x-form-ticket",issueTicket(req,time))
    return req
  }
  const a="192.0.2.10", b="192.0.2.11"
  try{
    assert.equal((await guardForm(request(a,start),start+2999))?.status,400)
    assert.equal((await guardForm(request(a,start,"filled"),start+3000))?.status,403)
    const edited=request(a,start)
    edited.headers.set("x-forwarded-for",b)
    assert.equal((await guardForm(edited,start+3000))?.status,403)
    const attempts=await Promise.all(Array.from({length:7},(_,i)=>guardForm(request(a,start,"empty",i%2?"print":"leads"),start+3000)))
    assert.equal(attempts.filter(r=>!r).length,5)
    for(const r of attempts.filter(Boolean)){
      assert.equal(r?.status,429)
      assert.equal(r?.headers.get("Retry-After"),"600")
    }
    assert.equal(await guardForm(request(b,start),start+3000),null)
    assert.equal((await guardForm(request(a,start),start+602999))?.status,429)
    assert.equal(await guardForm(request(a,start),start+603000),null)
    const key=fingerprint("+84 900 000 000",clean(" THỬ  nghiệm "))
    assert.equal(key,fingerprint("0900000000",clean("thử nghiệm")))
    assert.notEqual(key,fingerprint("0900000000","khác"))
    const save=(code:string,time:number)=>prisma.$transaction(tx=>claim(tx,key,code,time))
    const results=await Promise.all([save("a",start),save("b",start)])
    assert.equal(results[0]+results[1],1)
    assert.equal(await save("c",start+86399999),0)
    assert.equal(await save("d",start+86400000),1)
  }finally{
    await prisma.$disconnect()
    rmSync(dir,{recursive:true,force:true})
  }
})
