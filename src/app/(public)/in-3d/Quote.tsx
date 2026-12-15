"use client"
import { PageFrame, primaryButton as button, secondaryButton } from "@/components/PageFrame"
import {PhoneInput} from "@/components/PhoneInput"
import {useFormGuard} from "@/components/useFormGuard"
import {useEffect,useRef,useState} from "react"
import dynamic from "next/dynamic"
import {colors,materials,estimate,measure,layers} from "@/lib/print"
const Viewer=dynamic(()=>import("@/components/PrintViewer"),{ssr:false})
const field="block w-full mt-1 rounded border border-outline-strong p-2 bg-surface"
const statuses:Record<string,string>={QUEUED:"Chờ xưởng xử lý",PRINTING:"Đang in",COMPLETED:"Đã hoàn thành",FAILED:"In lỗi",PAUSED:"Tạm dừng"}
import {buildModel,type Settings} from "@/lib/showroom"
const demo=process.env.NEXT_PUBLIC_DEMO_READONLY==="1"
export default function Quote({preset}:{preset?:Settings & {sku:string}}){
 const guard=useFormGuard()
  const [model,setModel]=useState<{file:File;points:Float32Array;shape:ReturnType<typeof measure>}>()
 const [material,setMaterial]=useState<keyof typeof materials>(preset?.material??"PLA")
 const [color,setColor]=useState<keyof typeof colors>(preset?.color??"Xanh dương")
 const [layer,setLayer]=useState(preset?.layer??0.2)
 const [qty,setQty]=useState(String(preset?.qty??1))
 const [busy,setBusy]=useState("")
 const [error,setError]=useState("")
 const [code,setCode]=useState("")
 const [sent,setSent]=useState("")
 const [status,setStatus]=useState("")
 const result=model && Number.isInteger(+qty) && +qty>=1 && +qty<=500 ? estimate(model.shape,material,layer,+qty):null
 const worker=useRef<Worker|null>(null)
 const request=useRef<XMLHttpRequest|null>(null)
 const [progress,setProgress]=useState<number>()
 useEffect(()=>{
   if(!preset)return
   const {filename,points,shape,obj}=buildModel(preset.sku,preset.scale)
   setModel({file:new File([obj],filename,{type:"text/plain"}),points,shape})
 },[preset?.sku,preset?.scale])
 const [drag,setDrag]=useState(false)
 useEffect(()=>()=>{worker.current?.terminate();request.current?.abort()},[])
 function stopPreview(){
  worker.current?.terminate()
  worker.current=null
  setBusy("")
 }
 function preview(file:File){
  if(request.current)return
  stopPreview()
  setModel(undefined)
  setError("")
  setSent("")
  if(!file.size||file.size>100*1024*1024||!/[.](stl|obj|step|stp)$/i.test(file.name)){
    setError("Chọn tệp STL, OBJ hoặc STEP từ 1 byte đến 100 MB.")
    return
  }
  setBusy("Đang đọc "+file.name+" · "+(file.size/1048576).toFixed(1)+" MB")
  try{
    const task=new Worker("/print-worker/model.js?v=full-mesh")
    worker.current=task
    task.onmessage=({data})=>{
      if(worker.current!==task)return
      if(data.message){setBusy(data.message);return}
      if(data.error){setError(data.error);stopPreview();return}
      setModel({file,points:data.points,shape:data.shape})
      stopPreview()
    }
    task.onerror=()=>{
      if(worker.current!==task)return
      stopPreview()
      setError("Không thể dựng mô hình trên thiết bị này. Thử tải lại trang hoặc chọn tệp nhẹ hơn.")
    }
    task.postMessage({file})
  }catch{stopPreview();setError("Trình duyệt không khởi động được bộ đọc mô hình.")}
 }
 function upload(file:File,form:FormData){
  if(request.current)return
  const xhr=new XMLHttpRequest()
  request.current=xhr
  form.set("file",file)
  setError("")
  setBusy("Đang gửi tệp…")
  setProgress(0)
  xhr.open("POST","/api/print")
  for(const [key,value] of Object.entries(guard.headers()))xhr.setRequestHeader(key,value)
  xhr.responseType="json"
  const start=performance.now()
  xhr.upload.onprogress=e=>{
    if(!e.lengthComputable)return
    const speed=e.loaded/Math.max(0.1,(performance.now()-start)/1000)
    setProgress(Math.floor(e.loaded*100/e.total))
    setBusy("Đang gửi · "+(speed/1048576).toFixed(1)+" MB/s · còn khoảng "+Math.ceil((e.total-e.loaded)/Math.max(speed,1))+" giây")
  }
  xhr.upload.onload=()=>{setProgress(100);setBusy("Xưởng đang kiểm tra mô hình…")}
  xhr.onload=()=>{
    if(xhr.status!==201||!xhr.response?.token){setError(xhr.response?.error||"Chưa gửi được yêu cầu. Vui lòng thử lại.");return}
    setCode(xhr.response.token)
    setSent(xhr.response.token)
    setStatus("Chờ xưởng xử lý")
  }
  xhr.onerror=()=>setError("Mất kết nối. Mô hình vẫn được giữ để bạn gửi lại.")
  xhr.onloadend=()=>{request.current=null;setBusy("");setProgress(undefined)}
  xhr.send(form)
 }
 return <PageFrame title="Báo giá in 3D"
   description="Chọn mô hình để xem dự toán in FDM. Xưởng sẽ kiểm tra bản vẽ và xác nhận giá trước khi in."
   actions={<>
     <a href="/showroom" className={secondaryButton}>Chọn mẫu từ showroom 3D</a>
     {!demo&&<a href="#tra-cuu" className={secondaryButton}>Tra cứu tiến độ</a>}
   </>}>
 <div className="grid lg:grid-cols-2 gap-6 items-start">
 <section className="bg-surface border border-outline rounded-lg p-5 space-y-4 min-w-0">
 <label
   onDragOver={e=>{e.preventDefault();if(!busy)setDrag(true)}}
   onDragLeave={()=>setDrag(false)}
   onDrop={e=>{
     e.preventDefault()
     setDrag(false)
     const file=e.dataTransfer.files[0]
     if(file&&!busy)preview(file)
   }}
   className={"flex flex-col items-center gap-2 rounded-lg border-2 border-dashed px-3 py-6 text-center focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 "+
     (busy?"cursor-wait border-outline":drag?"cursor-copy bg-primary-container border-primary":"cursor-pointer border-outline hover:border-primary hover:bg-surface-canvas")}
 >
   <input className="sr-only" type="file" accept=".stl,.obj,.step,.stp" disabled={!!busy}
     aria-label="Chọn tệp STL/OBJ/STEP" aria-describedby="model-file-status"
     onChange={e=>{
       const file=e.target.files?.[0]
       e.target.value=""
       if(file)preview(file)
     }}
   />
   <span className={secondaryButton+" pointer-events-none"}>Chọn tệp STL/OBJ/STEP</span>
   <span className="pointer-events-none text-body-sm text-on-surface-subtle">{drag?"Thả tệp tại đây":"hoặc kéo thả tệp vào đây"}</span>
   <span id="model-file-status" aria-live="polite" className="pointer-events-none max-w-full break-all font-medium">
     {model?.file.name ?? (busy?"Đang đọc tệp…":"Chưa có tệp")}
   </span>
 </label>
 <p className="text-body-sm">Tối đa 100 MB và 2.100.000 tam giác. STL và OBJ dùng đơn vị mm. Tệp được xem trước trên thiết bị của bạn và chỉ tải lên khi bạn gửi yêu cầu.</p>
 {busy&&<div role="status" className="space-y-2 break-words"><p>{busy}</p>
 {progress!==undefined?<><progress aria-label="Tiến trình gửi" className="w-full" max={100} value={progress}/><span>{progress}%</span>{progress<100&&<button className={secondaryButton+" ml-4"} onClick={()=>request.current?.abort()}>Hủy tải lên</button>}</>:<button onClick={stopPreview} className={secondaryButton}>Hủy xem trước</button>}</div>}
 {model?<><Viewer points={model.points} color={colors[color]}/><p>Kéo để xoay · Cuộn hoặc chụm để thu phóng · Nhấp đúp để đặt lại</p><strong>{model.shape.size.map(n=>n.toFixed(1)).join(" × ")} mm</strong></>:<div className="rounded-lg bg-surface-canvas h-64 flex items-center justify-center text-on-surface-subtle">{busy?"Đang dựng hình…":"Mô hình sẽ hiển thị tại đây"}</div>}
 </section>
 <form className="bg-surface border border-outline rounded-lg p-5 space-y-4" onSubmit={e=>{e.preventDefault();if(!demo&&model&&result&&!sent&&!busy)void upload(model.file,new FormData(e.currentTarget))}}>
  {guard.field}
 <fieldset disabled={progress!==undefined||!!sent} className="grid grid-cols-2 gap-4">
 <label>Vật liệu<select name="material" className={field} value={material} onChange={e=>setMaterial(e.target.value as typeof material)}>{Object.keys(materials).map(m=><option key={m}>{m}</option>)}</select></label>
 <label className="col-span-2 sm:col-span-1">Màu nhựa<select name="color" className={field} value={color} onChange={e=>setColor(e.target.value as typeof color)}>{Object.keys(colors).map(c=><option key={c}>{c}</option>)}</select></label>
 <div className="col-span-2">
   <div role="group" aria-label="Bảng màu nhựa" className="grid grid-cols-[repeat(auto-fit,minmax(44px,1fr))] md:grid-cols-8 gap-2">
     {(Object.keys(colors) as (keyof typeof colors)[]).map(name=>(
       <button key={name} type="button" title={name} aria-label={name} aria-pressed={name===color}
         onClick={()=>setColor(name)} style={{backgroundColor:colors[name]}}
         className="h-10 rounded-md border border-black/15 flex items-center justify-center focus-visible:outline-offset-4 aria-pressed:ring-2 aria-pressed:ring-primary aria-pressed:ring-offset-2">
         {name===color&&<span aria-hidden="true" className="rounded-full bg-white text-black text-sm w-5 h-5 leading-5">✓</span>}
       </button>
     ))}
   </div>
   <p className="mt-3 text-body-sm text-on-surface-subtle">Màu hiển thị chỉ để tham khảo. Xưởng sẽ xác nhận màu có sẵn cho từng loại nhựa.</p>
 </div>
 <label>Độ mịn<select name="layer" className={field} value={layer} onChange={e=>setLayer(+e.target.value)}>{layers.map((l,i)=><option key={l} value={l}>{["Mịn","Tiêu chuẩn","Nhanh"][i]} · {l} mm</option>)}</select></label>
 <label>Số lượng<input name="qty" required type="number" min={1} max={500} value={qty} onChange={e=>setQty(e.target.value)} className={field}/></label>
 </fieldset>
 <div className="rounded-lg bg-primary-container text-on-primary-container p-4 space-y-2" aria-live="polite"><h2 className="font-medium">Dự toán cho cả lô</h2>{result?<><strong className="text-headline-md">{result.price.toLocaleString("vi-VN")} ₫</strong><p>{result.grams} g · {Math.floor(result.minutes/60)} giờ {result.minutes%60} phút chạy máy</p></>:<p>{model?"Nhập số lượng từ 1 đến 500.":"Chọn tệp để tính chi phí."}</p>}</div>
 <details className="text-body-sm"><summary className="cursor-pointer">Cách tính giá tham khảo</summary>Giả định khối kín, ruột 20%, vỏ 0,8 mm, hao hụt 10%. Phí chuẩn bị 20.000 ₫, vật liệu {materials[material][1]} ₫/g và 400 ₫/phút. Chưa tính giá đỡ, hoàn thiện và vận chuyển. Mô hình hở hoặc chồng lấn có thể làm sai dự toán.</details>
 {demo?<p>Bản demo chỉ tính dự toán. Không gửi tệp đến xưởng.</p>:sent?<div role="status" className="break-all space-y-3"><strong>Đã chuyển yêu cầu đến xưởng. Hãy lưu mã tra cứu riêng của bạn.</strong><p className="font-mono">{sent}</p><a href="/in-3d" className={secondaryButton}>Tạo yêu cầu khác</a></div>:<><label className="block">Họ tên<input required name="name" minLength={2} maxLength={100} className={field}/></label><label className="block">Điện thoại<PhoneInput placeholder="Ví dụ 0901234567" className={field}/></label><button disabled={!result||!!busy} className={button}>{progress!==undefined?"Đang gửi yêu cầu…":"Gửi yêu cầu đến xưởng"}</button></>}
 {error&&<p role="alert" className="text-error">{error}</p>}
 </form></div>
 {!demo&&<form id="tra-cuu" className="scroll-mt-24 border border-outline bg-surface p-5 rounded-lg space-y-3" onSubmit={async e=>{e.preventDefault();setStatus("Đang kiểm tra…");try{const r=await fetch("/api/print?token="+encodeURIComponent(code.trim()),{cache:"no-store"});const j=await r.json();setStatus(r.ok?(statuses[j.status]||j.status)+" · Cập nhật "+new Date(j.updatedAt).toLocaleString("vi-VN"):j.error)}catch{setStatus("Không thể kết nối. Hãy thử lại.")}}}>
 <h2 className="font-headline text-headline-sm">Theo dõi tiến độ gia công</h2><label className="block">Mã tra cứu<input className={field} required pattern="[a-f0-9]{32}" value={code} onChange={e=>{setCode(e.target.value);setStatus("")}}/></label><button className={button}>Kiểm tra tiến độ</button><p role="status">{status}</p></form>}
 </PageFrame>
}
