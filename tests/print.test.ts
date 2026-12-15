import {validFormHeaders} from "./form-helper"
import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync,mkdtempSync,rmSync} from "node:fs"
import {tmpdir} from "node:os"
import {join} from "node:path"
import {DatabaseSync} from "node:sqlite"
import {estimate,measure} from "../src/lib/print"

test("Read STL, OBJ, STEP and track a test print",async()=>{
 const dir=mkdtempSync(join(tmpdir(),"smlab-test-"))
 process.env.JWT_SECRET="test-print-only"
 process.env.DATABASE_URL="file:"+join(dir,"test.db").replaceAll("\\","/")
 const db=new DatabaseSync(join(dir,"test.db"))
 db.exec("CREATE TABLE PrintJob (id TEXT PRIMARY KEY,code TEXT UNIQUE,printerName TEXT,printerModel TEXT,material TEXT,projectId TEXT,partName TEXT,status TEXT,progressPct INTEGER,estMinutes INTEGER,gramsUsed INTEGER,operatorName TEXT,createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,updatedAt DATETIME)")
 db.close()
 const {POST,GET}=await import("../src/app/api/print/route")
 const {prisma}=await import("../src/lib/prisma")
 const verts=["0 0 0","10 0 0","0 10 0","0 0 10"]
 const faces=[[1,3,2],[1,2,4],[1,4,3],[2,3,4]]
 const obj=verts.map(v=>"v "+v).concat(faces.map(f=>"f "+f.join(" "))).join("\n")
 const stl="solid tetra\n"+faces.map(f=>"facet normal 0 0 0\nouter loop\n"+f.map(i=>"vertex "+verts[i-1]).join("\n")+"\nendloop\nendfacet").join("\n")+"\nendsolid tetra"
 async function send(file:File,mode="preview"){
  const data=new FormData()
  data.set("file",file)
  for(const [key,value] of Object.entries({mode,name:"Test",phone:"+84 912.345.678",color:"Xanh bạc hà",material:"PLA",layer:"0.2",qty:"2"}))data.set(key,value)
  const req=new Request("http://localhost/api/print",{method:"POST",headers:mode==="preview"?{"x-print-preview":"1"}:validFormHeaders(),body:data})
  req.headers.set("content-length",String(file.size+2000))
  return POST(req)
 }
 try{
  for(const file of [new File([obj],"test.obj"),new File([stl],"test.stl"),new File([readFileSync("node_modules/occt-import-js/test/testfiles/simple-basic-cube/cube.stp")],"test.step")]){
   const r=await send(file)
   assert.equal(r.status,200,file.name)
   const shape=measure(new Float32Array(await r.arrayBuffer()))
   if(!file.name.endsWith("step"))assert.ok(Math.abs(shape.volume-1000/6)<0.001)
   assert.ok(estimate(shape,"PLA",0.12,2).minutes>estimate(shape,"PLA",0.28,1).minutes)
  }
  const binary=new ArrayBuffer(84+400004*50)
  const view=new DataView(binary)
  view.setUint32(80,400004,true)
  faces.forEach((face,i)=>face.forEach((v,j)=>verts[v-1].split(" ").forEach((n,k)=>
    view.setFloat32(96+i*50+j*12+k*4,Number(n),true))))
  const large=await send(new File([binary],"large.stl"))
  assert.equal(large.status,200)
  assert.equal(large.headers.get("X-Print-Faces"),"400004")
  assert.ok(Math.abs(JSON.parse(large.headers.get("X-Print-Shape")!).volume-1000/6)<0.001)
  assert.equal((await large.arrayBuffer()).byteLength,400000*36)
  assert.equal((await send(new File(["bad"],"bad.obj"))).status,400)
  const response=await send(new File([obj],"test.obj"),"submit")
  assert.equal(response.status,201)
  const repeated=await send(new File([obj],"renamed.obj"),"submit")
  assert.equal(repeated.status,409)
  assert.equal((await repeated.json()).duplicate,true)
  const {token}=await response.json()
  const lookup=async()=> (await GET(new Request("http://localhost/api/print?token="+token))).json()
  assert.equal((await lookup()).status,"QUEUED")
  await prisma.printJob.updateMany({data:{status:"COMPLETED",progressPct:100}})
  assert.equal((await lookup()).status,"COMPLETED")
 }finally{
  const jobs=await prisma.printJob.findMany()
  for(const job of jobs)if(/^WEB-[a-f0-9]{24}$/.test(job.code))rmSync(join(".print-requests",job.code),{recursive:true,force:true})
  await prisma.$disconnect()
  rmSync(dir,{recursive:true,force:true})
 }
})
