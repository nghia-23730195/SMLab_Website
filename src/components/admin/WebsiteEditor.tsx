"use client"
import {useState} from "react"
import {useRouter} from "next/navigation"
import {defaults,type BlockId,type SiteContent} from "@/lib/site-content"
import type {Revision} from "@/lib/site-store"

const labels:Record<BlockId,string>={hero:"Banner",journeys:"Nhóm khách hàng",products:"Sản phẩm",workshop:"Xưởng và đội ngũ",projects:"Dự án",contact:"Liên hệ"}
const field="rounded border border-outline-strong bg-surface w-full px-3 py-2 mt-1 min-w-0"
const btn="rounded border border-outline-strong bg-surface px-3 py-2 disabled:opacity-40 hover:bg-surface-subtle"
const box="rounded-lg border border-outline bg-surface p-5 space-y-4"
const dateLabel=(s:string)=>new Date(s).toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh"})
function move<T>(items:T[],from:number,to:number){
 const next=items.slice()
 next.splice(to,0,...next.splice(from,1))
 return next
}
export default function WebsiteEditor({initial,history,media}:{initial:SiteContent;history:Revision[];media:string[]}){
 const router=useRouter()
 const [data,set]=useState(initial)
 const [tab,select]=useState("Trang chủ")
 const [date,schedule]=useState("")
 const [msg,notify]=useState("")
 const [busy,wait]=useState(false)
 const [preview,show]=useState("")
 const [width,resize]=useState(1280)
 const [files,list]=useState(media)
 const [query,search]=useState("")
 const [type,filter]=useState("")
 const [dirty,mark]=useState(false)
 function edit(next:SiteContent){set(next);mark(true);notify("")}
 function restore(next:SiteContent){
  if(dirty&&!confirm("Thay các chỉnh sửa chưa lưu bằng phiên bản này?"))return
  edit(next);select("Trang chủ");notify("Đã đưa phiên bản vào trình sửa. Chưa đăng công khai.")
 }
 async function save(action:string,id?:string){
  wait(true);notify("")
  try{
   const res=await fetch("/api/site-editor",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:action==="preview"?"draft":action,content:data,date:date+"+07:00",id})})
   const result=await res.json().catch(()=>({}))
   if(!res.ok)throw Error(result.error||"Không thể lưu. Kiểm tra phiên đăng nhập hoặc lịch đăng.")
   if(action!=="cancel")mark(false)
   if(action==="preview")show(result.id)
   notify(action==="cancel"?"Đã hủy lịch.":action==="publish"?"Đã xuất bản.":action==="schedule"?"Đã hẹn đăng theo giờ Việt Nam.":"Đã lưu bản nháp.")
   router.refresh()
  }catch(e){notify(e instanceof Error?e.message:"Không thể lưu.")}
  finally{wait(false)}
 }
 function input(key:"eyebrow"|"cta"|"href"|"image"|"alt"|"note"|"tagline"|"exploreTitle"|"supportTitle",label:string){
  return <label className="block">{label}<input className={field} value={data[key]} onChange={e=>edit({...data,[key]:e.target.value})}/></label>
 }
 function arrows(index:number,length:number,change:(to:number)=>void){
  return <div className="flex gap-1"><button className={btn} disabled={!index} aria-label="Đưa lên" onClick={()=>change(index-1)}>↑</button><button className={btn} disabled={index===length-1} aria-label="Đưa xuống" onClick={()=>change(index+1)}>↓</button></div>
 }
 function links(key:"menu"|"explore"|"support",title:string){
  const rows=data[key]
  const update=(value:typeof rows)=>edit({...data,[key]:value})
  return <section className={box}><h2 className="font-semibold">{title}</h2>
  {rows.map((row,i)=><div key={i} className="flex flex-wrap items-center gap-2">
  {(["label","href"] as const).map(k=><input key={k} className={field+" flex-1 basis-44"} aria-label={(k==="label"?"Tên liên kết ":"Đường dẫn ")+(i+1)} placeholder={k==="label"?"Tên hiển thị":"/duong-dan hoặc https://…"} value={row[k]} onChange={e=>update(rows.map((r,n)=>n===i?{...r,[k]:e.target.value}:r))}/>)}
  {arrows(i,rows.length,to=>update(move(rows,i,to)))}
  <button className="text-error p-2" onClick={()=>update(rows.filter((_,n)=>n!==i))}>Bỏ</button></div>)}
  <button className={btn} disabled={rows.length>=16} onClick={()=>update([...rows,{label:"",href:""}])}>+ Thêm liên kết</button></section>
 }
 async function upload(file:File){
  wait(true)
  try{
   const body=new FormData();body.set("file",file)
   const res=await fetch("/api/upload",{method:"POST",body})
   const result=await res.json()
   if(!res.ok)throw Error(result.error)
   list([result.url,...files]);search("");filter("");notify("Đã tải tệp lên thư viện công khai.")
  }catch(e){notify(e instanceof Error?e.message:"Không tải được tệp.")}
  finally{wait(false)}
 }
 const matches=files.filter(f=>f.toLowerCase().includes(query.toLowerCase())&&(!type||new RegExp(type,"i").test(f)))
 return <div className="space-y-5 max-w-6xl text-body-sm">
 <a href="/admin/cms" className="text-primary">← Quản trị nội dung</a>
 <h1 className="font-headline text-headline-md">Biên tập website</h1>
 <section className={box}>
 <div className="flex gap-2 flex-wrap items-center">
 <button className={btn} disabled={busy} onClick={()=>save("draft")}>Lưu nháp</button>
 <button className={btn} disabled={busy} onClick={()=>save("preview")}>Lưu và xem trước</button>
 <button disabled={busy} className="bg-primary text-on-primary rounded px-4 py-2" onClick={()=>save("publish")}>Xuất bản ngay</button>
 <span>{dirty?"Có thay đổi chưa lưu":""}</span></div>
 <div className="flex flex-wrap gap-3 items-center"><label>Giờ Việt Nam <input className="rounded border-outline" type="datetime-local" value={date} onChange={e=>schedule(e.target.value)}/></label>
 <button className={btn} disabled={!date||busy} onClick={()=>save("schedule")}>Hẹn xuất bản</button></div>
 <p role="status" className="text-primary">{msg}</p>
 </section>
 <nav className="flex flex-wrap gap-2">{["Trang chủ","Menu và chân trang","Thư viện tệp","Lịch và phiên bản"].map(t=><button key={t} className={tab===t?"bg-primary text-on-primary rounded px-3 py-2":btn} onClick={()=>select(t)}>{t}</button>)}</nav>
 <fieldset disabled={busy} className="space-y-4 min-w-0">
 {tab==="Trang chủ"&&<>
 <p>Kéo thanh tiêu đề hoặc dùng mũi tên để sắp xếp. Mở từng khối để chỉnh nội dung.</p>
 {data.order.map((id,i)=>{
 const key=id as BlockId
 const block=data.blocks[key]
 return <section key={id} className={box} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const from=data.order.indexOf(e.dataTransfer.getData("application/x-smlab"));if(from>=0)edit({...data,order:move(data.order,from,i)})}}>
 <div draggable onDragStart={e=>e.dataTransfer.setData("application/x-smlab",id)} className="flex items-center justify-between cursor-grab"><strong>⠿　{i+1}. {labels[key]}</strong>{arrows(i,6,to=>edit({...data,order:move(data.order,i,to)}))}</div>
 <details open={key==="hero"} className="space-y-3"><summary className="cursor-pointer text-primary">Chỉnh nội dung</summary>
 {key==="hero"&&input("eyebrow","Dòng giới thiệu")}
 {(["title","description"] as const).map(k=><label key={k} className="block">{k==="title"?"Tiêu đề":"Mô tả"}<textarea rows={k==="title"?2:3} className={field} value={block[k]} onChange={e=>edit({...data,blocks:{...data.blocks,[key]:{...block,[k]:e.target.value}}})}/></label>)}
 {key==="hero"&&<><div className="grid md:grid-cols-2 gap-3">{input("cta","Tên nút")}{input("href","Đường dẫn nút")}</div>{input("note","Ghi chú dưới nút")}{input("image","Ảnh banner · để trống để dùng bảng thông tin ban đầu")}{input("alt","Mô tả ảnh")}<button className={btn} onClick={()=>select("Thư viện tệp")}>Chọn ảnh trong thư viện</button></>}
 </details></section>})}</>}
 {tab==="Menu và chân trang"&&<>{links("menu","Menu chính")}<div className={box}>{input("exploreTitle","Tiêu đề cột khám phá")}{input("supportTitle","Tiêu đề cột hỗ trợ")}{input("tagline","Dòng cuối trang")}</div>{links("explore","Liên kết khám phá")}{links("support","Liên kết hỗ trợ")}</>}
 {tab==="Thư viện tệp"&&<section className={box}>
 <label className="block">Tải tệp công khai · tối đa 25 MB<input type="file" accept=".jpg,.jpeg,.png,.webp,.mp4,.webm,.pdf" className={field} onChange={e=>{const f=e.target.files?.[0];if(f)void upload(f);e.target.value=""}}/></label>
 <div className="flex gap-2"><input className={field} aria-label="Tìm tệp" placeholder="Tìm theo tên tệp" value={query} onChange={e=>search(e.target.value)}/><select className={field} aria-label="Loại tệp" value={type} onChange={e=>filter(e.target.value)}><option value="">Tất cả ({files.length})</option><option value="(png|jpe?g|webp)$">Ảnh</option><option value="(mp4|webm)$">Video</option><option value="pdf$">PDF</option></select></div>
 {!matches.length&&<p>Không tìm thấy tệp.</p>}
 <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{matches.map(f=>{
 const image=/\.(png|jpe?g|webp)$/i.test(f)
 return <div className="border border-outline rounded p-3 space-y-2" key={f}>
 {image?<img loading="lazy" src={f} alt={f} className="w-full h-36 object-contain"/>:/pdf$/i.test(f)?<p>Tài liệu PDF</p>:<video src={f} controls preload="none" className="w-full h-36"/>}
 <a className="block break-all underline" target="_blank" rel="noreferrer" href={f}>{f}</a>
 <button className={btn} onClick={async()=>{try{await navigator.clipboard.writeText(f);notify("Đã sao chép đường dẫn.")}catch{notify(f)}}}>Sao chép</button>
 {image&&<button className={btn} onClick={()=>{edit({...data,image:f,alt:""});select("Trang chủ")}}>Dùng làm banner</button>}</div>
 })}</div></section>}
 {tab==="Lịch và phiên bản"&&<section className={box}>
 <p>Khôi phục đưa nội dung vào bản chỉnh sửa. Chọn xuất bản để áp dụng. Lịch chưa hủy vẫn có hiệu lực.</p>
 <button className={btn} onClick={()=>restore(defaults)}>Mở nội dung mặc định</button>
 {history.map(r=>{
 const future=r.publishAt&&new Date(r.publishAt).getTime()>Date.now()
 return <div key={r.id} className="border-t border-outline pt-3 space-y-2">
 <strong>{r.cancelled?"Đã hủy":!r.publishAt?"Bản nháp":future?"Hẹn đăng":"Đã đăng"} {r.publishAt&&dateLabel(r.publishAt)}</strong>
 <p>{JSON.parse(r.content).blocks.hero.title}</p><p>{r.author} · Lưu lúc {dateLabel(r.created)}</p>
 <div className="flex gap-2"><button className={btn} onClick={()=>show(r.id)}>Xem trước</button><button className={btn} onClick={()=>restore(JSON.parse(r.content))}>Khôi phục để sửa</button>{future&&!r.cancelled&&<button className={btn} onClick={()=>save("cancel",r.id)}>Hủy lịch</button>}</div></div>
 })}</section>}
 </fieldset>
 {preview&&<dialog ref={el=>{if(el&&!el.open)el.showModal()}} onCancel={()=>show("")} className="w-[96vw] max-w-none rounded-lg p-4 backdrop:bg-black/60">
 <div className="flex gap-2 flex-wrap mb-3">{[1280,390].map(w=><button key={w} className={btn} aria-pressed={width===w} onClick={()=>resize(w)}>{w===390?"Điện thoại":"Máy tính"} · {w}px</button>)}<button className={btn+" ml-auto"} onClick={()=>show("")}>Đóng</button></div>
 <div className="overflow-auto bg-surface-subtle"><iframe title="Xem trước trang chủ" className="mx-auto h-[75vh] border-0" style={{width}} src={"/site-preview/"+preview}/></div></dialog>}
 </div>
}
