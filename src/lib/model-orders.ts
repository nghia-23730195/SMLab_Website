import {prisma} from "./prisma"
import {estimate,modelSchema,currency} from "./model-quote"

export async function prepareOrders(){
  await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS ModelOrder (code TEXT PRIMARY KEY NOT NULL, stage TEXT NOT NULL, updated TEXT NOT NULL, filename TEXT, data BLOB)`
}
export async function orderStage(code:string){
  await prepareOrders()
  const [item]=await prisma.$queryRaw<{stage:string;updated:string;filename:string|null}[]>`SELECT stage,updated,filename FROM ModelOrder WHERE code=${code}`
  return item
}
function validFile(b:Buffer,name:string){
  const ext=name.split(".").pop()?.toLowerCase()
  const sig=b.subarray(0,4).toString("hex")
  switch(ext){
    case "pdf":return b.subarray(0,5).toString()==="%PDF-"
    case "png":return sig==="89504e47"
    case "jpg":case "jpeg":return sig.startsWith("ffd8ff")
    case "webp":return b.subarray(8,12).toString()==="WEBP"
    case "doc":return sig==="d0cf11e0"
    case "docx":return sig==="504b0304"&&b.includes("word/document.xml")
    case "dxf":return b.subarray(0,4096).toString().includes("SECTION")
    case "dwg":return /^AC10\d\d/.test(b.subarray(0,6).toString())
    default:return false
  }
}
export async function parseOrder(req:Request){
  const length=Number(req.headers.get("content-length"))
  if(!length||length>26*1024*1024)throw Error("Tệp tối đa 25 MB.")
  const form=await req.formData()
  if(form.get("website_url"))throw Error("Không thể xác thực biểu mẫu.")
  const result=modelSchema.safeParse(JSON.parse(String(form.get("model"))))
  if(!result.success||form.get("consent")!=="on")throw Error("Kiểm tra cấu hình và xác nhận đồng ý liên hệ.")
  const model=result.data
  const file=form.get("file")
  let filename:string|null=null,data:Buffer|null=null
  if(file instanceof File&&file.name){
    if(!file.size||file.size>25*1024*1024)throw Error("Tệp trống hoặc vượt quá 25 MB.")
    data=Buffer.from(await file.arrayBuffer())
    filename=file.name.replace(/[^\p{L}\p{N}. _-]/gu,"_").slice(-120)
    if(!validFile(data,filename))throw Error("Tệp không hợp lệ. Chọn PDF, Word, JPG, PNG, WebP, DWG hoặc DXF.")
  }
  const quote=estimate(model)
  const body={contactName:form.get("contactName"),phone:form.get("phone"),email:form.get("email")||"",
    interestType:"CUSTOM_RD",sourceLabel:"Báo giá mô hình STEM",attribution:{source:"WEBSITE_RFQ"},
    contextSummary:model.title,budgetRange:"Dự toán mẫu "+currency(quote.total),
    message:[model.description,model.length+" × "+model.width+" × "+model.height+" cm · "+model.quantity+" mô hình",
      ...quote.rows.map(r=>r.label+" × "+r.qty+" · "+currency(r.sum)),
      "Tổng tham khảo "+currency(quote.total)].join("\n")}
  return {body,filename,data}
}
