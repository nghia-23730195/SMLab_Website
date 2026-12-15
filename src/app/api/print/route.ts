import {vietnamPhone} from "@/lib/vietnam-phone"
import {guardForm,claim,fingerprint,alreadySubmitted,duplicate} from "@/lib/form-guard"
import {spawn} from "node:child_process"
import {randomBytes,createHash} from "node:crypto"
import {mkdir,readFile,writeFile,rm} from "node:fs/promises"
import path from "node:path"
import {z} from "zod"
import {getSession} from "@/lib/auth"
import {prisma} from "@/lib/prisma"
import {colors,estimate,layers,measure} from "@/lib/print"

const folder=path.resolve(".print-requests")
const fail=(error:string,status=400)=>Response.json({error},{status})
const codeFor=(token:string)=>"WEB-"+createHash("sha256").update(token).digest("hex").slice(0,24)
const config=z.object({
  name:z.string().trim().min(2).max(100), phone:vietnamPhone,
  material:z.enum(["PLA","PETG","ABS"]), color:z.string().refine(c=>Object.hasOwn(colors,c)),
  layer:z.coerce.number().refine(n=>layers.includes(n)),qty:z.coerce.number().int().min(1).max(500)
})
function mesh(bytes:Buffer,ext:string):Promise<Buffer>{
  return new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,["--max-old-space-size=768",path.resolve("scripts/print-mesh.mjs"),ext],{windowsHide:true,timeout:90000,stdio:["pipe","pipe","ignore"]})
    const chunks:Buffer[]=[]
    child.stdout.on("data",b=>chunks.push(b))
    child.on("error",reject)
    child.stdin.on("error",reject)
    child.on("close",code=>code===0?resolve(Buffer.concat(chunks)):reject(Error("mesh")))
    child.stdin.end(bytes)
  })
}
let busy=0
export async function POST(req:Request){
  const previewOnly=req.headers.get("x-print-preview")==="1"
  if(!previewOnly){
    const blocked=await guardForm(req)
    if(blocked)return blocked
  }
  const length=Number(req.headers.get("content-length"))
  if(!length || length>101*1024*1024) return fail("Tệp tối đa 100 MB.",413)
  if(busy>=2) return fail("Xưởng đang xử lý nhiều tệp. Vui lòng thử lại.",429)
  busy++
  try{
    const data=await req.formData()
    if(data.get("website_url") || (previewOnly && data.get("mode")!=="preview"))return fail("Không thể xác thực biểu mẫu.",403)
    const file=data.get("file")
    if(!(file instanceof File) || !file.size || file.size>100*1024*1024 || !/\.(stl|obj|step|stp)$/i.test(file.name)) return fail("Chọn tệp STL, OBJ hoặc STEP tối đa 100 MB.")
    const ext=file.name.split(".").pop()!.toLowerCase()
    const bytes=Buffer.from(await file.arrayBuffer())
    const input=data.get("mode")==="preview"?null:config.safeParse(Object.fromEntries(data))
    if(input&&!input.success)return fail(input.error.issues.find(issue=>issue.path[0]==="phone")?.message || "Kiểm tra họ tên và cấu hình in.")
    const key=input?fingerprint(input.data.phone,["print",ext,input.data.material,input.data.color,input.data.layer,input.data.qty],bytes):""
    if(input&&await alreadySubmitted(key))return duplicate()
    const parsed=await mesh(bytes,ext)
    const model=measure(new Float32Array(parsed.buffer,parsed.byteOffset,parsed.length/4))
    if(data.get("mode")==="preview") {
      const faces=parsed.length/36
      const limit=Math.min(faces,400000)
      const preview=new Uint8Array(limit*36)
      if(limit===faces) preview.set(parsed)
      else for(let i=0;i<limit;i++){
        const offset=Math.floor(i*faces/limit)*36
        preview.set(parsed.subarray(offset,offset+36),i*36)
      }
      return new Response(preview,{headers:{"Cache-Control":"no-store","Content-Type":"application/octet-stream","X-Print-Shape":JSON.stringify(model),"X-Print-Faces":String(faces)}})
    }
    if(!input?.success)return fail("Kiểm tra cấu hình in.")
    const options=input.data
    const result=estimate(model,options.material,options.layer,options.qty)
    const token=randomBytes(16).toString("hex")
    const code=codeFor(token)
    const dir=path.join(folder,code)
    await mkdir(dir,{recursive:true})
    try{
      await writeFile(path.join(dir,"model"),bytes)
      await writeFile(path.join(dir,"info.json"),JSON.stringify({...options,...result,ext}))
      const saved=await prisma.$transaction(async tx=>{
        if(!await claim(tx,key,code))return false
        await tx.printJob.create({data:{code,partName:file.name.slice(0,120),material:options.material,printerName:"Chờ xưởng kiểm tra",printerModel:"FDM",status:"QUEUED",progressPct:0,estMinutes:result.minutes,gramsUsed:result.grams,operatorName:"Chưa phân công"}})
        return true
      })
      if(!saved){
        await rm(dir,{recursive:true,force:true})
        return duplicate()
      }
    }catch{
      await rm(dir,{recursive:true,force:true})
      return fail("Chưa lưu được yêu cầu. Vui lòng thử lại.",503)
    }
    return Response.json({token},{status:201})
  }catch{return fail("Không đọc được khối 3D. Kiểm tra định dạng, đơn vị mm, bề mặt kín và giới hạn 2.100.000 tam giác.")}
  finally{busy--}
}
export async function GET(req:Request){
  const params=new URL(req.url).searchParams
  const token=params.get("token")
  if(token && /^[a-f0-9]{32}$/.test(token)){
    const job=await prisma.printJob.findUnique({where:{code:codeFor(token)},select:{status:true,progressPct:true,updatedAt:true}})
    return job?Response.json(job,{headers:{"Cache-Control":"no-store"}}):fail("Không tìm thấy mã tra cứu.",404)
  }
  const code=params.get("code")||""
  if(!/^WEB-[a-f0-9]{24}$/.test(code)) return fail("Mã không hợp lệ.")
  const session=await getSession()
  if(!session || !["SUPER_ADMIN","RND_ENGINEER"].includes(session.roleCode)) return fail("Chỉ nhân viên xưởng được xem hồ sơ.",403)
  try{
    const info=JSON.parse(await readFile(path.join(folder,code,"info.json"),"utf8"))
    if(!params.has("download")) return Response.json(info,{headers:{"Cache-Control":"no-store"}})
    return new Response(new Uint8Array(await readFile(path.join(folder,code,"model"))),{headers:{"Content-Disposition":'attachment; filename="'+code+'.'+info.ext+'"',"Content-Type":"application/octet-stream","Cache-Control":"no-store"}})
  }catch{return fail("Không tìm thấy hồ sơ.",404)}
}
