"use client"
import {useState} from "react"
export function StemAccess({customers}:{customers:{id:string;name:string;code:string}[]}){
 const [id,select]=useState("")
 const [msg,show]=useState("")
 const [busy,setBusy]=useState(false)
 async function update(action:string){
  setBusy(true)
  try{
   const res=await fetch("/api/stem",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,action})})
   if(!res.ok)throw Error()
   const data=await res.json()
   show(data.key?"Mã chỉ hiện lần này — "+data.key:"Đã thu hồi mã.")
  }catch{show("Không cập nhật được mã. Hãy thử lại.")}
  finally{setBusy(false)}
 }
 return <details className="bg-surface border border-outline rounded-lg p-5">
 <summary className="cursor-pointer font-semibold">Cấp mã thư viện STEM</summary>
 <p className="my-3">Mã có hiệu lực 30 ngày. Cấp lại sẽ vô hiệu hóa mã cũ của khách hàng.</p>
 <div className="flex flex-wrap gap-3"><select aria-label="Chọn khách hàng" disabled={busy} className="max-w-full rounded" value={id} onChange={e=>{select(e.target.value);show("")}}>
 <option value="">Chọn khách hàng</option>{customers.map(c=><option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}</select>
 <button disabled={!id||busy} onClick={()=>update("issue")} className="bg-primary text-on-primary rounded px-4 py-2 disabled:opacity-50">Cấp mã mới</button>
 <button disabled={!id||busy} onClick={()=>update("revoke")} className="text-error disabled:opacity-50">Thu hồi mã</button></div>
 <p className="break-all select-all mt-3" role="status">{msg}</p></details>
}
