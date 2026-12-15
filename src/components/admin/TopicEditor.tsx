"use client"
import {useState,useTransition} from "react"
import {useRouter} from "next/navigation"
import Link from "next/link"
import {type Topic,type Asset,levels,difficulties,detailUrl,total,money} from "@/lib/project-types"
import {normalizeSearch} from "@/lib/search"
import {duration,uses,purposes} from "@/lib/project-types"

const empty:Topic={kind:"KHKT",code:"",title:"",level:"THCS",year:"2026–2027",difficulty:"Cơ bản",field:"",
  description:"",materials:"",measure:"",method:"",improvement:"",example:true,status:"DRAFT",figure:"",caption:"",
  parts:[{name:"",qty:1,price:0}]}
const box="rounded-xl bg-surface border border-outline p-4 space-y-4 min-w-0"
const field="mt-1 rounded border border-outline-strong p-2 bg-surface w-full min-w-0"
const btn="border border-outline-strong rounded px-3 py-2 text-primary"
const primary="bg-primary rounded px-4 py-2 text-on-primary"
const status={DRAFT:"Bản nháp",PUBLISHED:"Đã đăng",ARCHIVED:"Lưu trữ"}
type Props={rows:Topic[];files:Asset[];customers:{id:string;code:string;name:string}[];grants:{code:string;customer:string;expires:string}[]}

export default function TopicEditor({rows,files,customers,grants}:Props){
  const [p,set]=useState(rows[0]||empty)
  const [fresh,create]=useState(!rows.length)
  const [q,search]=useState("")
  const [dirty,mark]=useState(false)
  const [msg,notify]=useState("")
  const [busy,wait]=useState(false)
  const [pending,start]=useTransition()
  const [ppt,presentation]=useState(false)
  const [id,select]=useState("")
  const [key,show]=useState("")
  const router=useRouter()
  function edit(change:Partial<Topic>){mark(true);set({...p,...change})}
  function pick(t?:Topic){
    if(dirty&&!confirm("Bỏ thay đổi chưa lưu?"))return
    set(t||empty);create(!t);mark(false);notify("");show("");presentation(false);select("")
  }
  async function send(action:string,data?:object|FormData){
    wait(true);notify("");show("")
    try{
      const r=await fetch("/api/de-tai",{method:"POST",...(data instanceof FormData?{body:data}:{headers:{"Content-Type":"application/json"},body:JSON.stringify({action,code:p.code,...data})})})
      const result=await r.json()
      if(!r.ok)throw Error(result.error||"Không thể lưu.")
      if(action==="save"){create(false);mark(false)}
      if(result.key)show(result.key)
      notify("Đã cập nhật "+p.code)
      start(()=>router.refresh())
      return true
    }catch(e){notify(e instanceof Error?e.message:"Lỗi kết nối");return false}
    finally{wait(false)}
  }
  const grant=grants.find(g=>g.code===p.code&&g.customer===id)
  return <fieldset disabled={busy||pending} className="space-y-4 min-w-0 text-body-sm">
    <Link href="/admin/cms" className="text-primary">← Quản trị nội dung</Link>
    <h1 className="font-headline text-headline-md">Đề tài KHKT &amp; STTTND</h1>
    <div role="status" className="sticky top-0 z-10 bg-surface-canvas text-primary py-2 break-words">{busy||pending?"Đang cập nhật…":msg}</div>
    <div className="grid gap-5 xl:grid-cols-[280px_1fr] items-start">
      <aside className={box}>
        <button className={primary} onClick={()=>pick()}>+ Thêm đề tài</button>
        <input className={field} type="search" placeholder="Tìm tên hoặc mã" value={q} onChange={e=>search(e.target.value)}/>
        <div className="max-h-[55vh] overflow-auto">{rows.filter(t=>normalizeSearch(t.code+" "+t.title).includes(normalizeSearch(q))).map(t=>
          <button key={t.code} onClick={()=>pick(t)} aria-pressed={!fresh&&t.code===p.code} className="w-full block text-left border-b border-outline p-3 aria-pressed:bg-primary-container">
            <span className="block text-primary">{t.code} · {status[t.status]}</span>{t.title}
          </button>)}</div>
      </aside>
      <div className="space-y-5 min-w-0">
        <form className={box} onSubmit={e=>{e.preventDefault();void send("save",{topic:p,create:fresh})}}>
          <div className="flex justify-between flex-wrap gap-2"><h2 className="text-title-lg">{fresh?"Hồ sơ mới":p.code}</h2>
            {!fresh&&rows.some(t=>t.code===p.code&&t.status==="PUBLISHED")&&<Link target="_blank" className={btn} href={detailUrl(p.code)}>Xem trang đã đăng</Link>}</div>
          <label className="block">Tên đề tài<input required maxLength={140} className={field} value={p.title} onChange={e=>edit({title:e.target.value})}/></label>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <label>Mã cố định<input required disabled={!fresh} placeholder="KHKT-04" pattern="[A-Z0-9][A-Z0-9\x2d]{1,39}" className={field} value={p.code} onChange={e=>edit({code:e.target.value.toUpperCase()})}/></label>
            <label>Lĩnh vực<input required className={field} value={p.field} onChange={e=>edit({field:e.target.value})}/></label>
            <label>Năm học<input required className={field} placeholder="2026–2027" value={p.year} onChange={e=>edit({year:e.target.value.replace("-","–")})}/></label>
            {([["kind","Nhóm",["KHKT","STTTND"]],["level","Cấp học",levels],["difficulty","Độ khó",difficulties],["status","Xuất bản",Object.keys(status)]] as const).map(([k,label,opts])=>
              <label key={k}>{label}<select className={field} value={p[k]} onChange={e=>edit({[k]:e.target.value})}>{opts.map(v=><option key={v} value={v}>{k==="status"?status[v as Topic["status"]]:v}</option>)}</select></label>)}
          </div>
          <label className="block">Thời gian dự kiến (ngày)
            <input className={field} type="number" min="1" max="3650" required value={duration(p)??""} onChange={e=>edit({days:Number(e.target.value)})}/>
          </label>
          <div className="flex flex-wrap gap-3">Mục đích ngoài {p.kind}
            {purposes.slice(2).map(v=><label key={v}><input type="checkbox" checked={uses(p).includes(v)} onChange={e=>edit({purposes:purposes.slice(2).filter(x=>v===x?e.target.checked:uses(p).includes(x))})}/> {v}</label>)}
          </div>
          <label className="block"><input type="checkbox" checked={p.example} onChange={e=>edit({example:e.target.checked})}/> Đề tài mẫu chưa có kết quả thực nghiệm</label>
          {([["description","Mục tiêu / Câu hỏi"],["materials","Vật liệu"],["method","Phương pháp"],["measure","Đánh giá"],["improvement","Gợi ý cải tiến"]] as const).map(([k,label])=>
            <label key={k} className="block">{label}<textarea required rows={3} maxLength={3000} className={field} value={p[k]} onChange={e=>edit({[k]:e.target.value})}/></label>)}
          <h3 className="font-semibold">Linh kiện · {money(total(p))}</h3>
          {p.parts.map((row,i)=><div key={i} className="grid sm:grid-cols-[2fr_1fr_1fr_auto] gap-2 items-end">
            {(["name","qty","price"] as const).map(k=><label key={k}>{{name:"Tên",qty:"Số lượng",price:"Đơn giá (đ)"}[k]}
              <input className={field} required type={k==="name"?"text":"number"} min={k==="qty"?1:0} value={row[k]} onChange={e=>edit({parts:p.parts.map((r,j)=>i===j?{...r,[k]:k==="name"?e.target.value:Number(e.target.value)}:r)})}/></label>)}
            <button type="button" disabled={p.parts.length===1} className={btn} onClick={()=>edit({parts:p.parts.filter((_,j)=>i!==j)})}>Bỏ</button>
          </div>)}
          <div className="flex flex-wrap gap-3"><button type="button" className={btn} onClick={()=>edit({parts:[...p.parts,{name:"",qty:1,price:0}]})}>+ Linh kiện</button>
            <button className={primary}>Lưu · {status[p.status]}</button></div>
        </form>
        {!fresh&&<>
          <form key={p.code} className={box} onSubmit={async e=>{
            e.preventDefault();const form=e.currentTarget
            if(await send("upload",new FormData(form))){form.reset();presentation(false)}
          }}>
            <h2 className="font-semibold">Album, video, poster và tài liệu</h2>
            <p>Ảnh JPG, PNG, WebP, video MP4, WebM, poster, PDF hoặc PowerPoint. Tối đa 50 MB mỗi tệp. Dùng tệp đã được phép công bố.</p>
            <input type="hidden" name="code" value={p.code}/>
            <input className={field} type="file" required name="file" accept=".jpg,.jpeg,.png,.webp,.mp4,.webm,.pdf,.ppt,.pptx" onChange={e=>presentation(/\.pptx?$/i.test(e.target.files?.[0]?.name||""))}/>
            {ppt&&<label className="block">Bản xuất PDF của cùng bài trình chiếu<input required name="preview" className={field} type="file" accept=".pdf"/></label>}
            <label className="block"><input name="paid" type="checkbox"/> Trả phí · yêu cầu mã cho cả tệp gốc và bản xem trước</label>
            <button className={primary}>Tải lên</button>
            {files.filter(a=>a.code===p.code).map(a=><div key={a.id} className="flex items-center gap-2 flex-wrap">
              <a target="_blank" className="underline break-all" href={"/api/de-tai/"+a.id+"?preview"}>{a.name}</a>
              <span>{a.paid?"Trả phí":"Miễn phí"}</span>
              <button type="button" className={btn} onClick={()=>{if(!a.paid||confirm("Công khai tệp này miễn phí?"))void send("access",{id:a.id,paid:!a.paid})}}>{a.paid?"Mở miễn phí":"Khóa trả phí"}</button>
              <button type="button" className={btn} onClick={()=>{if(confirm("Xóa vĩnh viễn "+a.name+"?"))void send("remove",{id:a.id})}}>Xóa</button>
            </div>)}
          </form>
          <section className={box}>
            <h2 className="font-semibold">Quyền tài liệu trả phí · {p.code}</h2>
            <p>Sau khi xác nhận thanh toán, cấp mã cho khách trong 30 ngày. Cấp lại sẽ vô hiệu mã cũ của đề tài này.</p>
            <select aria-label="Khách hàng" className={field} value={id} onChange={e=>{select(e.target.value);show("")}}>
              <option value="">Chọn khách hàng</option>{customers.map(c=><option value={c.id} key={c.id}>{c.code} · {c.name}</option>)}
            </select>
            {grant&&<p>Hạn sử dụng · {new Date(grant.expires).toLocaleDateString("vi-VN")}</p>}
            <div className="flex gap-3"><button disabled={!id} className={primary} onClick={()=>{if(!grant||confirm("Thay mã cũ bằng mã mới?"))void send("issue",{id})}}>Cấp mã</button>
            <button disabled={!grant} className={btn} onClick={()=>void send("revoke",{id})}>Thu hồi</button></div>
            {key&&<p className="break-all">Mã chỉ hiện lần này · <code>{key}</code></p>}
          </section>
        </>}
      </div>
    </div>
  </fieldset>
}
