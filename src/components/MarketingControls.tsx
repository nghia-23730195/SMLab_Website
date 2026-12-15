"use client"
import {PhoneInput} from "@/components/PhoneInput"
import {useFormGuard} from "@/components/useFormGuard"
import {useState,type ReactNode} from "react"
import {useRouter} from "next/navigation"
import {channels,slots} from "@/lib/appointments"

const button="rounded-lg bg-primary text-on-primary px-4 py-2 disabled:opacity-50"
const field="block w-full rounded-lg border border-outline bg-surface p-3 mt-1"
export function Action({action,id,children,label,state,created}:{action:string;id:string;label:string;state?:string;created?:string;children?:ReactNode}){
 const router=useRouter()
 const [status,setStatus]=useState("")
 const [busy,setBusy]=useState(false)
 return <form className="space-y-3 my-2" onSubmit={async e=>{
  e.preventDefault()
  const form=new FormData(e.currentTarget)
  const body={action,id,state,created,...Object.fromEntries(form),stars:Number(form.get("stars")),consent:form.has("consent")}
  setBusy(true)
  setStatus("")
  try{
    const res=await fetch("/api/marketing",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})
    if(!res.ok)return setStatus((await res.json()).error)
    setStatus(action==="review"?"Đã gửi, chờ duyệt.":action==="withdraw"?"Đã gỡ nhận xét.":"Đã lưu.")
    router.refresh()
  }catch{setStatus("Không lưu được. Vui lòng thử lại.")}
  finally{setBusy(false)}
 }}>
  {children}
  <button disabled={busy} className={button}>{label}</button>
  <span role="status" className="ml-2">{status}</span>
 </form>
}
export function ReviewForm({id}:{id:string}){
 return <details><summary className="cursor-pointer text-primary">Đánh giá đơn đã giao</summary>
  <Action action="review" id={id} label="Gửi đánh giá">
   <label>Mức hài lòng<select className={field} name="stars">{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} sao</option>)}</select></label>
   <textarea className={field} name="comment" required minLength={10} maxLength={1000} aria-label="Nhận xét" placeholder="Chia sẻ trải nghiệm, tránh ghi thông tin cá nhân"/>
   <label className="block"><input type="checkbox" required name="consent"/> Tôi đồng ý công khai nhận xét ẩn danh sau khi duyệt. Gửi lại sẽ thay thế nhận xét cũ.</label>
  </Action>
  <Action action="withdraw" id={id} label="Gỡ nhận xét của tôi"/>
 </details>
}
export function Schedule({today,reserved}:{today:string;reserved:string[]}){
 const guard=useFormGuard()
  const [day,setDay]=useState("")
 const [unavailable,setUnavailable]=useState<string[]>([])
 const [error,setError]=useState("")
 const [busy,setBusy]=useState(false)
 const available=slots(day).filter(s=>!reserved.includes(s)&&!unavailable.includes(s))
 const demo=process.env.NEXT_PUBLIC_DEMO_READONLY==="1"
 return <form className="grid gap-5 rounded-xl bg-surface border border-outline p-6" onSubmit={async e=>{
  e.preventDefault()
  if(demo||busy)return
  const {slot,channel,...fields}=Object.fromEntries(new FormData(e.currentTarget))
  setBusy(true)
  try{
   const res=await fetch("/api/leads",{method:"POST",headers:{...guard.headers(),"Content-Type":"application/json"},body:JSON.stringify({...fields,appointment:{slot,channel,consent:true},interestType:"CUSTOM_RD",sourceLabel:"Đặt lịch tư vấn kỹ thuật"})})
   const data=await res.json()
   if(res.status===409&&!data.duplicate)setUnavailable(previous=>[...previous,String(slot)])
   if(res.ok&&data.receiptUrl)location.assign(data.receiptUrl)
   else setError(data.error||"Vui lòng kiểm tra lại thông tin.")
  }catch{setError("Không thể kết nối. Vui lòng thử lại.")}
  finally{setBusy(false)}
 }}>
  {guard.field}
              <label>Ngày tư vấn<input className={field} type="date" value={day} min={today} max={new Date(Date.parse(today)+90*86400000).toISOString().slice(0,10)} required onChange={e=>{setDay(e.target.value);setError("")}}/></label>
  {day&&<fieldset><legend>Giờ bắt đầu (Việt Nam)</legend>
   <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-2">{available.map(s=><label key={s} className="max-md:flex max-md:items-center max-md:justify-center cursor-pointer text-center rounded-lg border border-outline py-2 has-[:checked]:bg-primary has-[:checked]:text-on-primary focus-within:ring-2"><input type="radio" className="sr-only" name="slot" required value={s}/>{s.slice(11)}</label>)}</div>
   {!available.length&&<p>Không còn giờ phù hợp. Hãy chọn ngày khác.</p>}
  </fieldset>}
  <label>Hình thức<select name="channel" className={field}>{channels.map(c=><option key={c}>{c}</option>)}</select></label>
  {demo?<p>Bản demo chỉ cho phép xem và chọn lịch.</p>:<>
   <label>Họ tên<input name="contactName" required minLength={2} className={field}/></label>
   <label>Điện thoại<PhoneInput className={field}/></label>
   <label>Email (tùy chọn)<input type="email" name="email" className={field}/></label>
   <label>Nội dung cần tư vấn<textarea name="message" className={field}/></label>
   <label><input type="checkbox" required/> Tôi đồng ý để SM-LAB liên hệ xác nhận lịch theo <a className="underline" href="/chinh-sach-du-lieu">chính sách dữ liệu</a>.</label>
   <button className={button} disabled={busy||!available.length}>Gửi yêu cầu đặt lịch</button>
   {error&&<p role="alert">{error}</p>}
  </>}
 </form>
}
