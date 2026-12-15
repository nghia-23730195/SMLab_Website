"use client"
import {useState} from "react"
import {useRouter} from "next/navigation"
import type {Asset} from "@/lib/project-types"

export function ProjectFiles({files,allow,code}:{files:Asset[];allow:boolean;code:string}){
  const [message,notice]=useState("")
  const [current,show]=useState<Asset|null>(null)
  const router=useRouter()
  const demo=process.env.NEXT_PUBLIC_DEMO_READONLY==="1"
  if(!files.length)return <p>Chưa có tệp bổ sung.</p>
  const button="rounded border border-outline-strong px-3 py-2 text-primary font-semibold"
  return <>
    {!allow&&files.some(a=>a.paid)&&(demo?<p>Bản demo chỉ mở tài liệu miễn phí.</p>:<form className="space-y-3" onSubmit={async e=>{
      e.preventDefault()
      const key=String(new FormData(e.currentTarget).get("key")).trim()
      try{
        const r=await fetch("/api/de-tai",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"unlock",key,code})})
        if(!r.ok){notice("Mã không đúng đề tài hoặc đã hết hạn.");return}
        router.refresh()
      }catch{notice("Chưa thể kiểm tra mã. Vui lòng thử lại.")}
    }}>
      <p>Nhập mã SM-LAB cấp sau khi xác nhận thanh toán cho đề tài {code}.</p>
      <input className="rounded border p-2 max-w-full" name="key" required type="password" autoComplete="off" placeholder="Mã truy cập đề tài" aria-label="Mã truy cập đề tài"/>
      <button className={button}>Mở tài liệu trả phí</button><p role="status">{message}</p>
    </form>)}
    <div className="grid gap-4 sm:grid-cols-2">{files.map(a=>{
      const url="/api/de-tai/"+a.id
      const ppt=a.type.startsWith("ppt")
      const pdf=ppt||a.type==="pdf"
      return <div key={a.id} className="space-y-3 min-w-0 rounded-lg border border-outline p-3">
        <p className="break-all"><strong>{a.paid?"Trả phí":"Miễn phí"}</strong> · {a.name}</p>
        {a.paid&&!allow?<p>Yêu cầu mã truy cập</p>:<>
          {pdf?<button className={button} onClick={()=>show(a)}>{ppt?"Xem PowerPoint qua bản PDF":"Xem PDF"}</button>:
          ["mp4","webm"].includes(a.type)?<video controls playsInline preload="metadata" className="w-full" src={url}/>:
          <button onClick={()=>show(a)}><img className="max-h-64 object-contain" loading="lazy" src={url} alt={a.name}/></button>}
          <div className="flex gap-3 flex-wrap"><a href={url+"?download"} className="text-primary underline">Tải {a.type.toUpperCase()}</a>
            {ppt&&<a href={url+"?preview&download"} className="text-primary underline">Tải PDF</a>}
          </div>
        </>}
      </div>
    })}</div>
    {current&&<dialog ref={d=>{if(d&&!d.open)d.showModal()}} onCancel={()=>show(null)} className="w-[94vw] max-w-5xl m-auto p-3 rounded-lg backdrop:bg-black/60">
      <div className="flex items-center justify-between gap-3 mb-3">
        <a target="_blank" rel="noopener" href={"/api/de-tai/"+current.id+"?preview"} className="text-primary underline">Mở trong tab mới</a>
        <button className={button} onClick={()=>show(null)}>Đóng</button>
      </div>
      {current.type==="pdf"||current.type.startsWith("ppt")?<iframe className="w-full h-[75vh]" title={current.name} src={"/api/de-tai/"+current.id+"?preview"}/>:<img src={"/api/de-tai/"+current.id} className="w-full max-h-[75vh] object-contain" alt={current.name}/>}
    </dialog>}
  </>
}
