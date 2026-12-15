"use client"
import {PhoneInput} from "@/components/PhoneInput"
import {useFormGuard} from "@/components/useFormGuard"
import {useState} from "react"
import Link from "next/link"
import {materials,boards,extras,services,currency,estimate,modelSchema,type ModelInput} from "@/lib/model-quote"
import {PrintDocButton} from "@/components/PrintDocButton"

const field="mt-1 w-full min-w-0 rounded-lg border border-outline-strong bg-surface px-3 py-2 text-body-sm"
const box="rounded-xl bg-surface border border-outline p-5 space-y-4 min-w-0"
const heading="text-title-lg font-semibold"
const demo=process.env.NEXT_PUBLIC_DEMO_READONLY==="1"
const defaults:ModelInput={title:"",description:"",length:40,width:30,height:20,quantity:1,material:"Bìa mô hình",board:"Không dùng",extras:[],services:[]}

export default function ModelQuote({initial}:{initial:string}){
  const guard=useFormGuard()
  const [m,set]=useState({...defaults,title:initial})
  const [msg,notify]=useState("")
  const [busy,wait]=useState(false)
  const [receipt,confirm]=useState("")
  const [filename,attach]=useState("")
  const valid=modelSchema.safeParse({...m,title:"Mẫu",description:"Cấu hình"}).success
  const quote=valid?estimate(m):null
  function update(v:Partial<ModelInput>){set({...m,...v});notify("")}
  function change(k:"extras"|"services",v:string,checked:boolean){
    update({[k]:checked?[...m[k],v]:m[k].filter(x=>x!==v)})
  }
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault()
    if(busy||demo||receipt)return
    const payload=new FormData(e.currentTarget)
    if(!modelSchema.safeParse(m).success){notify("Kiểm tra tên, mô tả và kích thước.");return}
    const file=payload.get("file")
    if(file instanceof File&&file.size>25*1024*1024){notify("Tệp đính kèm tối đa 25 MB.");return}
    payload.set("model",JSON.stringify(m))
    wait(true);notify("")
    try{
      const res=await fetch("/api/leads",{method:"POST",headers:guard.headers(),body:payload})
      const data=await res.json()
      if(!res.ok||!data.receiptUrl)throw Error(data.error||"Chưa nhận được phiếu xác nhận.")
      confirm(data.receiptUrl)
    }catch(err){notify(err instanceof Error?err.message:"Chưa gửi được hồ sơ.")}
    finally{wait(false)}
  }
  return <div className="mx-auto max-w-6xl px-4 py-9 space-y-5">
    <style>{'@media print{header,footer{display:none!important} #main-content,body{background:white} tr{break-inside:avoid}}'}</style>
    <div className="space-y-2">
      <p className="text-primary font-semibold">SM-LAB · DỰ TOÁN THAM KHẢO</p>
      <h1 className="font-headline text-headline-lg">Báo giá mô hình STEM</h1>
      <p>Đơn giá minh họa để lập ngân sách. Kỹ sư cần xem bản vẽ và yêu cầu kỹ thuật trước khi xác nhận giá.</p>
    </div>
    <form className="grid gap-5 lg:grid-cols-[1.2fr_1fr] items-start print:block" onSubmit={submit}>
      {guard.field}
      <fieldset disabled={busy||!!receipt} className="min-w-0 space-y-5 print:hidden">
        <section className={box}>
          <h2 className={heading}>1. Ý tưởng và bản vẽ</h2>
          <label className="block">Tên mô hình<input required minLength={2} maxLength={180} className={field} value={m.title} placeholder="Ví dụ: Bãi xe thông minh" onChange={e=>update({title:e.target.value})}/></label>
          <label className="block">Mô tả hoạt động<textarea required minLength={5} maxLength={3000} rows={4} className={field} placeholder="Mô hình cần làm gì? Bạn muốn nhận vào ngày nào?" value={m.description} onChange={e=>update({description:e.target.value})}/></label>
          <label className="block">Bản vẽ hoặc tài liệu (tùy chọn)
            <input name="file" type="file" accept=".doc,.docx,.pdf,.jpg,.jpeg,.png,.webp,.dwg,.dxf" className={field} onChange={e=>attach(e.target.files?.[0]?.name||"")}/>
          </label>
          <p className="text-body-sm">Một tệp Word, PDF, JPG, PNG, WebP, DWG hoặc DXF tối đa 25 MB. Tệp chỉ được tải lên khi gửi yêu cầu.</p>
        </section>
        <section className={box}>
          <h2 className={heading}>2. Kích thước và cấu hình</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {([["length","Dài (cm)"],["width","Rộng (cm)"],["height","Cao (cm)"],["quantity","Số lượng"]] as const).map(([k,label])=>
              <label key={k}>{label}<input required type="number" min="1" max={k==="quantity"?100:200} step={k==="quantity"?1:0.1} className={field} value={m[k]||""} onChange={e=>update({[k]:Number(e.target.value)})}/></label>)}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>Vật liệu<select className={field} value={m.material} onChange={e=>update({material:e.target.value as ModelInput["material"]})}>{Object.keys(materials).map(v=><option key={v}>{v}</option>)}</select></label>
            <label>Bo điều khiển<select className={field} value={m.board} onChange={e=>update({board:e.target.value as ModelInput["board"]})}>{Object.keys(boards).map(v=><option key={v}>{v}</option>)}</select></label>
          </div>
          {([["extras","Cảm biến và chuyển động",extras],["services","Dịch vụ",services]] as const).map(([k,label,options])=>
            <fieldset key={k} className="space-y-2"><legend className="font-semibold mb-2">{label}</legend>
              {Object.entries(options).map(([v,price])=><label key={v} className="flex gap-2 items-center text-body-sm">
                <input type="checkbox" checked={m[k].some(x=>x===v)} onChange={e=>change(k,v,e.target.checked)}/>{v}
                <span className="ml-auto text-right">{currency(price)}{k==="services"&&v!=="Lắp ráp"?" / lần":" / mẫu"}</span>
              </label>)}
            </fieldset>)}
          {m.board==="Không dùng"&&(m.extras.length>0||m.services.includes("Lập trình"))&&<p className="text-body-sm">Bạn chưa chọn bo điều khiển. Nếu đã có bo, hãy ghi tên bo trong mô tả.</p>}
        </section>
      </fieldset>
      <div className="space-y-5 lg:sticky lg:top-24 print:static min-w-0">
        <section className={box}>
          <h2 className={heading}>Chi tiết dự toán</h2>
          <p className="break-words">{m.title||"Mô hình tùy chỉnh"} · {m.length} × {m.width} × {m.height} cm · {m.quantity} mẫu</p>
          <p className="hidden print:block whitespace-pre-wrap break-words">{m.description}{filename?" · Tệp kèm theo: "+filename:""}</p>
          {quote?<><table className="w-full text-body-sm">
            <thead><tr className="text-left"><th>Hạng mục</th><th>SL</th><th className="text-right">Thành tiền</th></tr></thead>
            <tbody>{quote.rows.map(row=><tr key={row.label} className="border-b border-outline"><td className="py-2">{row.label}<small className="block">{currency(row.price)}</small></td><td>{row.qty}</td><td className="text-right">{currency(row.sum)}</td></tr>)}</tbody>
          </table>
          <div aria-live="polite" className="rounded-lg bg-primary-container text-on-primary-container p-4">Tổng dự kiến<strong className="block text-headline-sm">{currency(quote.total)}</strong></div>
          <p className="text-body-sm">Vật liệu tính theo diện tích 6 mặt hộp bao, tối thiểu 5.000 cm² mỗi mẫu, làm tròn lên 1.000 đ. Mỗi linh kiện chọn tính một lần mỗi mẫu. Thiết kế và lập trình tính một lần cho cả lô. Chưa gồm VAT và vận chuyển.</p>
          <PrintDocButton/></>:<p>Nhập kích thước 1–200 cm và số lượng 1–100 mẫu.</p>}
        </section>
        <section className={box+" print:hidden"}>
          {demo?<p>Bản demo chỉ cho phép tính và lưu dự toán. Tệp và thông tin liên hệ không được gửi đi.</p>:receipt?
            <div role="status" className="space-y-2"><strong>Đã tiếp nhận yêu cầu.</strong><p>Lưu đường dẫn riêng này để theo dõi tiến độ.</p><Link href={receipt} className="block underline text-primary">Xem phiếu và tiến độ mô hình →</Link></div>:
            <fieldset disabled={busy} className="space-y-3">
              <legend className={heading}>3. Nhận báo giá chính thức</legend>
              <label className="block">Họ tên<input name="contactName" autoComplete="name" required minLength={2} maxLength={100} className={field}/></label>
              <label className="block">Điện thoại<PhoneInput className={field}/></label>
              <label className="block">Email (tùy chọn)<input name="email" type="email" autoComplete="email" className={field}/></label>
              <label className="block text-body-sm"><input name="consent" type="checkbox" required/> Đồng ý để SM-LAB xử lý hồ sơ và liên hệ theo <Link href="/chinh-sach-du-lieu" target="_blank" className="underline">chính sách dữ liệu</Link>.</label>
              <button disabled={!quote} className="w-full p-3 rounded-lg bg-primary text-on-primary disabled:opacity-50">{busy?"Đang gửi…":"Gửi yêu cầu báo giá"}</button>
              <p role="alert">{msg}</p>
            </fieldset>}
        </section>
      </div>
    </form>
  </div>
}
