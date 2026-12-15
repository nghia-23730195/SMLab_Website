"use client"
import { primaryButton as button, secondaryButton } from "@/components/PageFrame"
import {useState,useEffect} from "react"
import {useRouter} from "next/navigation"
import {QRCodeSVG} from "qrcode.react"

const field="block w-full rounded border border-outline-strong bg-surface p-3 mt-1"
const demo=process.env.NEXT_PUBLIC_DEMO_READONLY==="1"
async function send(action:string,values:object={}){
  const r=await fetch("/api/portal",{method:"POST",...(values instanceof FormData?{body:values}:{headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...values})})})
  const result=await r.json()
  if(!r.ok)throw Error(result.error||"Không thực hiện được yêu cầu.")
  return result
}
function useAction(){
  const [msg,notify]=useState("")
  const [busy,wait]=useState(false)
  async function run(job:()=>Promise<void>){
    if(busy)return
    wait(true);notify("")
    try{await job()}catch(e){notify(e instanceof Error?e.message:"Không thể kết nối.")}
    finally{wait(false)}
  }
  return {msg,notify,busy,run}
}
export function AuthForm({back}:{back:string}){
  const [register,toggle]=useState(false)
  const {msg,busy,run,notify}=useAction()
  return <form className="rounded-xl border border-outline bg-surface p-6 space-y-4" onSubmit={e=>{
    e.preventDefault()
    const data=Object.fromEntries(new FormData(e.currentTarget))
    void run(async()=>{await send(register?"register":"login",data);window.location.replace(back)})
  }}>
    <h2 className="text-title-lg font-semibold">{register?"Tạo tài khoản khách hàng":"Đăng nhập"}</h2>
    {register&&<label className="block">Họ và tên<input className={field} name="name" autoComplete="name" minLength={2} maxLength={100} required/></label>}
    <label className="block">Email<input className={field} name="email" type="email" autoComplete="email" required/></label>
    <label className="block">Mật khẩu<input className={field} name="password" type="password" autoComplete={register?"new-password":"current-password"} minLength={10} required/></label>
    {register&&<p className="text-body-sm">Tối thiểu 10 ký tự, tối đa 72 byte. Dùng mã liên kết do SM-LAB cấp để xem hồ sơ đã có.</p>}
    <p role="alert" className="text-error">{msg}</p>
    <button disabled={busy} className={button+" w-full"}>{register?"Đăng ký":"Đăng nhập"}</button>
    <button type="button" disabled={busy} className={secondaryButton+" w-full"} onClick={()=>{toggle(!register);notify("")}}>{register?"Đã có tài khoản? Đăng nhập":"Chưa có tài khoản? Đăng ký"}</button>
  </form>
}
export function AccountActions({linked}:{linked:boolean}){
  const {msg,busy,run}=useAction()
  return <div className="space-y-3">
    <button className={secondaryButton} disabled={busy} onClick={()=>run(async()=>{await send("logout");location.replace("/khach-hang")})}>Đăng xuất</button>
    {!linked&&<details className="rounded-lg border border-outline bg-surface p-4">
      <summary className="font-semibold cursor-pointer">Liên kết hồ sơ mua hàng</summary>
      <p className="mt-2">Liên hệ SM-LAB để xác nhận chủ hồ sơ và nhận mã dùng một lần. Mỗi hồ sơ liên kết với một tài khoản.</p>
      <form className="flex flex-wrap gap-2 mt-3" onSubmit={e=>{
        e.preventDefault()
        const key=new FormData(e.currentTarget).get("key")
        void run(async()=>{await send("link",{key});location.reload()})
      }}>
        <input type="password" className="rounded border p-2 min-w-0" name="key" placeholder="Mã liên kết" required autoComplete="off"/>
        <button disabled={busy} className={button}>Liên kết</button>
      </form>
    </details>}
    <p role="status">{msg}</p>
  </div>
}
export function FavoriteButton({kind,item,saved=false}:{kind:"product"|"topic";item:string;saved?:boolean}){
  const [active,toggle]=useState(saved)
  const {msg,run,busy}=useAction()
  const router=useRouter()
  if(demo)return null
  return <span className="inline-flex flex-wrap gap-2 items-center">
    <button disabled={busy} aria-pressed={active} className="rounded-lg px-3 py-2 text-primary border border-outline font-semibold text-body-sm" onClick={()=>run(async()=>{
      try{await send("favorite",{kind,ref:item,remove:active});toggle(!active);router.refresh()}
      catch(e){if(e instanceof Error&&e.message==="Vui lòng đăng nhập."){location.assign("/khach-hang?back="+encodeURIComponent(location.pathname));return}throw e}
    })}>{active?"♥ Bỏ yêu thích":"♡ Lưu yêu thích"}</button>
    <span role="status">{msg}</span>
  </span>
}
export function WarrantyQR({id}:{id:string}){
  const [url,set]=useState("")
  useEffect(()=>set(location.origin+"/khach-hang?bh="+encodeURIComponent(id)),[id])
  return url?<a href={url} aria-label="Tra cứu bảo hành thiết bị"><QRCodeSVG value={url} size={124} marginSize={4}/></a>:null
}
export function InviteControls({id,email}:{id:string;email?:string}){
  const {msg,run,busy,notify}=useAction()
  const router=useRouter()
  return <section className="rounded-lg border border-outline bg-surface p-5 space-y-3">
    <h2 className="font-semibold">Cổng khách hàng</h2>
    <p>{email?"Đang liên kết với "+email:"Chỉ cấp mã sau khi xác minh người nhận. Mã dùng một lần trong 24 giờ, cấp lại sẽ hủy mã trước."}</p>
    <div className="flex flex-wrap gap-3">
      {!email&&<button className={button} disabled={busy} onClick={()=>run(async()=>{
        const result=await send("invite",{id});notify("Mã liên kết · "+result.key)
      })}>Cấp mã liên kết</button>}
      <button className="text-error" disabled={busy} onClick={()=>{if(confirm("Thu hồi mã và ngắt liên kết hồ sơ này?"))void run(async()=>{
        await send("revoke",{id});notify("Đã thu hồi quyền truy cập hồ sơ.");router.refresh()
      })}}>Thu hồi quyền</button>
    </div><p className="break-all select-all" role="status">{msg}</p>
  </section>
}
export function DeliveryControls({projectId,files}:{projectId:string;files:{id:string;name:string}[]}){
  const {msg,run,busy,notify}=useAction()
  const router=useRouter()
  return <section className="rounded-xl border border-outline bg-surface p-5 space-y-3">
    <h2 className="font-semibold">Ảnh xưởng và tài liệu bàn giao cho khách</h2>
    <p>Khách đã liên kết với dự án này sẽ thấy tệp ngay khi tải lên. Chấp nhận JPG, PNG, WebP và PDF tối đa 25 MB.</p>
    <form className="flex flex-wrap items-center gap-3" onSubmit={e=>{
      e.preventDefault()
      const form=e.currentTarget
      const data=new FormData(form)
      data.set("projectId",projectId)
      void run(async()=>{await send("upload",data);form.reset();notify("Đã chia sẻ tệp với khách.");router.refresh()})
    }}>
      <input name="file" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" required className="max-w-full"/>
      <input name="caption" className="rounded border p-2" maxLength={250} placeholder="Chú thích tiến độ"/>
      <button disabled={busy} className={button}>Chia sẻ với khách</button>
    </form>
    {files.map(f=><div className="flex gap-3" key={f.id}><a target="_blank" href={"/api/portal/files/"+f.id} className={secondaryButton+" break-all"}>{f.name}</a>
      <button disabled={busy} onClick={()=>{if(confirm("Gỡ tệp khỏi cổng khách hàng?"))void run(async()=>{await send("remove",{id:f.id});router.refresh()})}}>Gỡ</button></div>)}
    <p role="status">{msg}</p>
  </section>
}
