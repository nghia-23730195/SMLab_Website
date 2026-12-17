"use client"
import { PageFrame, primaryButton, secondaryButton } from "@/components/PageFrame"
import {useMemo,useState} from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import {colors,materials,layers,estimate} from "@/lib/print"
import {buildModel,configUrl,scales,type Settings} from "@/lib/showroom"

const Viewer=dynamic(()=>import("@/components/ShowroomView"),{ssr:false,loading:()=> <div className="h-80 grid place-items-center">Đang dựng mô hình…</div>})
type Product={sku:string;name:string;slug:string;summary:string;imageUrl:string|null;videoUrl:string|null;videoCaption:string|null}
const money=(n:number)=>n.toLocaleString("vi-VN")+" đ"
const size=(a:number[])=>a.map(n=>Number(n.toFixed(2))).join(" × ")+" mm"
const box="rounded-xl border border-outline bg-surface p-4 md:p-5 space-y-4 min-w-0"
const field="block mt-1 rounded-lg border border-outline-strong p-2 w-full bg-surface"
const title="text-title-lg font-semibold"
function Video({product:p,slug}:{product:Product;slug:string}){
  const url=p.videoUrl?.trim()
  const youtube=url?.match(/^https:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]+)/)?.[1]
  const vimeo=url?.match(/^https:\/\/(?:player\.)?vimeo\.com\/(?:video\/)?(\d+)/)?.[1]
  const embed=youtube?"https://www.youtube-nocookie.com/embed/"+youtube:vimeo?"https://player.vimeo.com/video/"+vimeo:""
  const media=url&&/^(?:https:\/\/|\/(?!\/))/.test(url)?url:""
  return <section className={box}>
    <h2 className={title}>{media?"Video sản phẩm":"Video mô phỏng thí nghiệm"}</h2>
    {embed?<iframe className="w-full aspect-video rounded-lg" src={embed} loading="lazy" title={p.name} allowFullScreen/>:
    <video className="w-full rounded-lg aspect-video bg-surface-canvas" aria-label={p.name} src={media||"/stem/"+slug+"-demo.mp4"} controls playsInline preload="metadata"/>}
    <p className="text-body-sm">{media?p.videoCaption:"Mô phỏng minh họa nguyên lý học cụ. Kết quả thực tế phụ thuộc điều kiện thí nghiệm."}</p>
  </section>
}
export default function Showroom({products,initial,settings}:{products:Product[];initial:string;settings:Settings}){
  const [sku,pick]=useState(initial)
  const [value,set]=useState(settings)
  const [interactive,setInteractive]=useState(false)
  const [msg,notify]=useState("")
  const [quantity,enter]=useState(String(settings.qty))
  const [compare,select]=useState(products.filter(p=>p.sku!==initial)[0]?.sku)
  const p=products.find(v=>v.sku===sku)!
  const option=products.find(v=>v.sku===compare)
  const {scale,material,layer,color,qty}=value
  const main=useMemo(()=>buildModel(sku,scale),[sku,scale])
  const second=useMemo(()=>compare?buildModel(compare,scale):null,[compare,scale])
  const price=estimate(main.shape,material,layer,qty)
  const valid=Number.isInteger(+quantity)&&+quantity>=1&&+quantity<=500
  const model=main.model
  function update(next:Partial<Settings>){set({...value,...next});notify("")}
  function change(next:string){
    if(next===compare)select(sku)
    pick(next);notify("")
  }
  async function share(){
    const url=location.origin+configUrl("/showroom",sku,value)
    try{await navigator.clipboard.writeText(url);notify("Đã sao chép liên kết cấu hình.")}
    catch{notify(url)}
  }
  return <PageFrame title="Showroom mô hình STEM"
    description="Xoay mô hình, so sánh học cụ và chọn cấu hình để ước tính chi phí in 3D."
    actions={<Link className={secondaryButton} href="/san-pham?category=STEM_MODEL">Xem danh mục sản phẩm →</Link>}>
    <div className="grid sm:grid-cols-3 gap-3">{products.map(v=>
      <button key={v.sku} onClick={()=>change(v.sku)} aria-pressed={v.sku===sku} className="min-w-0 text-left rounded-xl p-2 border border-outline bg-surface flex items-center gap-3 aria-pressed:border-primary aria-pressed:ring-1 aria-pressed:ring-primary">
        {v.imageUrl&&<img src={v.imageUrl} className="w-20 rounded-lg aspect-[3/2] object-contain" alt=""/>}
        <span><small className="block text-primary">{v.sku}</small><strong>{v.name.replace(/^Mô hình STEM – /,"")}</strong></span>
      </button>)}</div>
    <div className="grid lg:grid-cols-[1.65fr_1fr] gap-5 items-start">
      <section className={box}>
        <h2 className={title}>{model.title} · {model.level}</h2>
        {interactive ? <Viewer key={sku} model={model} color={colors[color]}/> : (
          <button type="button" onClick={()=>setInteractive(true)}
            className="flex w-full flex-col items-center gap-3 rounded-xl border border-outline bg-surface-canvas p-4 hover:border-primary">
            {p.imageUrl && <img src={p.imageUrl} alt="" className="w-full h-64 object-contain"/>}
            <span className={primaryButton}>Xem mô hình 3D tương tác</span>
          </button>
        )}
        <p className="text-body-sm">{p.summary}</p>
        <Link className={secondaryButton} href={"/san-pham/"+p.slug}>Chi tiết và phụ kiện cần chuẩn bị</Link>
      </section>
      <section className={box}>
        <h2 className={title}>Cấu hình in 3D</h2>
        <p>Dài × rộng × cao · <strong>{size(main.dimensions)}</strong></p>
        <div className="grid grid-cols-2 gap-3">
          <label>Tỉ lệ<select className={field} value={scale} onChange={e=>update({scale:+e.target.value})}>{scales.map(s=><option key={s} value={s}>{s*100}%</option>)}</select></label>
          <label>Vật liệu<select className={field} value={material} onChange={e=>update({material:e.target.value as Settings["material"]})}>{Object.keys(materials).map(s=><option key={s}>{s}</option>)}</select></label>
          <label>Độ dày lớp<select className={field} value={layer} onChange={e=>update({layer:+e.target.value})}>{layers.map(s=><option key={s} value={s}>{s} mm</option>)}</select></label>
          <label>Số lượng<input className={field} type="number" min="1" max="500" value={quantity} onChange={e=>{const n=+e.target.value;enter(e.target.value);if(Number.isInteger(n)&&n>=1&&n<=500)update({qty:n})}}/></label>
        </div>
        <p>Màu nhựa · <strong>{color}</strong></p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(44px,1fr))] md:grid-cols-8 gap-2">{(Object.keys(colors) as Settings["color"][]).map(c=>
          <button key={c} aria-label={c} title={c} aria-pressed={color===c} onClick={()=>update({color:c})} className="h-9 rounded-lg border border-black/15 aria-pressed:ring-2 aria-pressed:ring-primary aria-pressed:ring-offset-2" style={{backgroundColor:colors[c]}}/>)}</div>
        {valid?<><div aria-live="polite" className="rounded-xl bg-primary-container text-on-primary-container p-4">
          Dự toán in {qty} mẫu<strong className="block text-headline-sm">{money(price.price)}</strong>
          <p>{price.grams} g · {Math.floor(price.minutes/60)} giờ {price.minutes%60} phút chạy máy</p>
        </div>
        <Link href={configUrl("/in-3d",sku,value)} className={primaryButton+" w-full"}>Tiếp tục với cấu hình này →</Link>
        <div className="flex items-center justify-between flex-wrap gap-2 text-primary font-semibold">
          <a className={secondaryButton} href={"data:text/plain;charset=utf-8,"+encodeURIComponent(main.obj)} download={main.filename}>Tải OBJ · {scale*100}%</a>
          <button className={secondaryButton} onClick={share}>Chia sẻ cấu hình</button>
        </div></>:<p role="alert">Chọn từ 1 đến 500 mẫu.</p>}
        {msg&&<p className="break-all text-body-sm" role="status">{msg}</p>}
        <p className="text-body-sm text-on-surface-subtle">Màu và chi phí chỉ để tham khảo. Xưởng xác nhận khả năng in, màu có sẵn và giá cuối cùng. Chưa gồm phụ kiện thí nghiệm.</p>
      </section>
    </div>
    {option&&second&&<section className={box}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={title}>So sánh cùng cấu hình</h2>
        <label>So sánh với<select className={field} value={compare} onChange={e=>select(e.target.value)}>{products.filter(v=>v.sku!==sku).map(v=><option key={v.sku} value={v.sku}>{v.name}</option>)}</select></label>
      </div>
      <div className="overflow-auto"><table className="text-left w-full text-body-sm">
        <thead><tr><th className="p-2">Tiêu chí</th><th className="p-2">{model.title}</th><th className="p-2">{second.model.title}</th></tr></thead>
        <tbody>{[["Cấp học",model.level,second.model.level],["Kích thước",size(main.dimensions),size(second.dimensions)],["Ứng dụng",p.summary,option.summary],["Nhựa cho cả lô",...[main,second].map(m=>valid?estimate(m.shape,material,layer,qty).grams+" g":"—")],["Phí in dự kiến",...[main,second].map(m=>valid?money(estimate(m.shape,material,layer,qty).price):"—")]].map(row=>
          <tr key={row[0]} className="border-t border-outline">{row.map((cell,j)=><td className="p-3 align-top" key={j}>{cell}</td>)}</tr>)}</tbody>
      </table></div>
    </section>}
    <div className="grid gap-5 md:grid-cols-2">
      <Video product={p} key={sku} slug={model.slug}/>
      <section className={box}><h2 className={title}>Thử nghiệm ở tỉ lệ gốc</h2><ol className="list-decimal pl-5 space-y-3">{model.steps.map(s=><li key={s}>{s}</li>)}</ol></section>
    </div>
    <section className={box}><h2 className={title}>Sản phẩm liên quan</h2>
      {products.filter(v=>v.sku!==p.sku).map(v=><Link key={v.sku} href={"/san-pham/"+v.slug} className={secondaryButton+" w-full"}>{v.name} →</Link>)}
      <Link className={secondaryButton} href={"/lien-he?interest=CUSTOM_RD&source="+encodeURIComponent("Tư vấn làm mô hình STEM · "+p.name+" · "+size(main.dimensions)+" · "+material+" "+color)}>Tư vấn tùy chỉnh theo yêu cầu</Link>
    </section>
  </PageFrame>
}
