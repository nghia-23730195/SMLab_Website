"use client"
import {useState} from "react"
import Link from "next/link"
import {quoteUrl} from "@/lib/model-quote"
import {blank,suggest,type Preferences} from "@/lib/idea-finder"
import {levels,difficulties,purposes,duration,total,money,detailUrl,type Topic} from "@/lib/project-types"
import {stemTopic} from "./StemConsultation"

const field="mt-1 w-full rounded-lg border border-outline-strong bg-surface p-3 text-body-sm"
const box="min-w-0 space-y-4 rounded-xl border border-outline bg-surface p-5"
export default function IdeaFinder({rows,initial}:{rows:Topic[];initial:Preferences}){
  const [prefs,set]=useState(initial)
  const [message,notify]=useState("")
  const [limit,show]=useState(3)
  function change(next:Preferences){
    set(next);notify("");show(3)
    const url=new URL(location.href)
    for(const [k,v] of Object.entries(next))if(v)url.searchParams.set(k,v);else url.searchParams.delete(k)
    window.history.replaceState(null,"",url)
  }
  const fields=[...new Set(rows.map(p=>p.field))].sort((a,b)=>a.localeCompare(b,"vi"))
  const ranked=suggest(rows,prefs)
  const exact=ranked.filter(r=>!r.differences.length)
  const matches=exact.length?exact:ranked
  const chosen=Object.values(prefs).some(Boolean)
  const invalid=prefs.days!==""&&Number(prefs.days)<1
  return <div className="grid gap-6 lg:grid-cols-[320px_1fr] items-start">
    <aside className={box}>
      <div className="flex items-center justify-between">
        <h2 className="font-title text-title-lg">Nhu cầu của bạn</h2>
        <button className="text-primary underline" onClick={()=>change(blank)}>Đặt lại</button>
      </div>
      {([["level","Cấp học",levels],["purpose","Mục đích",purposes],["field","Lĩnh vực",fields],["difficulty","Độ khó",difficulties]] as const).map(([k,label,options])=>
        <label className="block font-semibold" key={k}>{label}
          <select className={field} value={prefs[k]} onChange={e=>change({...prefs,[k]:e.target.value})}>
            <option value="">Không giới hạn</option>{options.map(v=><option key={v}>{v}</option>)}
          </select>
        </label>)}
      {(["budget","days"] as const).map(k=><div key={k}>
        <label className="font-semibold">{k==="budget"?"Ngân sách tối đa (đ)":"Thời gian tối đa (ngày)"}
          <input className={field} inputMode="numeric" pattern="[0-9]*" placeholder="Không giới hạn" value={prefs[k]} onChange={e=>{const v=e.target.value.replace(/[.,\s]/g,"");if(/^\d{0,12}$/.test(v))change({...prefs,[k]:v})}}/>
        </label>
        <div className="mt-2 flex flex-wrap gap-2">{(k==="budget"?[100000,500000,1000000,3000000]:[7,30,90]).map(v=>
          <button key={v} className="rounded border border-outline px-2 py-1 text-label-md aria-pressed:bg-primary aria-pressed:text-on-primary" aria-pressed={prefs[k]===String(v)} onClick={()=>change({...prefs,[k]:prefs[k]===String(v)?"":String(v)})}>{k==="budget"?money(v):v+" ngày"}</button>)}
        </div>
      </div>)}
      <button className="w-full rounded-lg border border-primary p-2 text-primary font-semibold" onClick={async()=>{
        try{await navigator.clipboard.writeText(location.href);notify("Đã sao chép liên kết kèm tiêu chí.")}
        catch{notify("Bạn có thể sao chép địa chỉ trên thanh trình duyệt.")}
      }}>Sao chép link gợi ý</button>
      {message&&<p role="status">{message}</p>}
    </aside>
    <section className="min-w-0 space-y-4">
      <div className="bg-primary-container text-on-primary-container p-5 space-y-2 rounded-xl">
        <h2 aria-live="polite" aria-atomic="true" className="font-title text-title-lg">{invalid?"Thời gian cần ít nhất 1 ngày":!rows.length?"Thư viện chưa có đề tài":!ranked.length?"Chưa có đề tài trong giới hạn đã chọn":!exact.length?"Chưa khớp hoàn toàn · Gợi ý gần nhất":chosen?exact.length+" đề tài phù hợp":"Khám phá "+rows.length+" đề tài"}</h2>
        <p className="text-body-sm">Chỉ xét đề tài trong ngân sách và thời gian đã nhập. Ưu tiên số tiêu chí trùng khớp, sau đó đến chi phí thấp hơn. Chi phí và thời gian là ước tính.</p>
        {!ranked.length&&rows.length>0&&<button className="font-semibold underline" onClick={()=>change({...prefs,days:"",budget:""})}>Bỏ giới hạn chi phí và thời gian</button>}
      </div>
      {matches.slice(0,limit).map(({p,reasons,differences},i)=><article key={p.code} className={box}>
        <div className="flex flex-wrap items-center justify-between gap-2 text-primary font-semibold">
          <span>{chosen&&!differences.length&&i===0?"Gợi ý đầu tiên · ":""}{p.code} · {p.field}</span>
          <span>{p.level} · {p.difficulty}</span>
        </div>
        <h3 className="font-title text-title-lg"><Link className="inline-block py-2 hover:underline" href={detailUrl(p.code)}>{p.title}</Link></h3>
        <p>{p.description}</p>
        <div className="grid gap-2 sm:grid-cols-2 bg-surface-canvas rounded-lg p-3">
          <div>Chi phí linh kiện<strong className="block text-title-lg">{money(total(p))}</strong></div>
          <div>Thời gian dự kiến<strong className="block text-title-lg">{duration(p)?duration(p)+" ngày":"Chưa xác định"}</strong></div>
        </div>
        {!!reasons.length&&<p className="text-primary">Phù hợp · {reasons.join(" · ")}</p>}
        {!!differences.length&&<p className="font-semibold">Khác lựa chọn của bạn về {differences.join(", ")}.</p>}
        <details><summary className="cursor-pointer font-semibold">Thiết bị và cách thực hiện</summary>
          <p className="mt-3">{p.materials}</p><p className="mt-3">{p.method}</p>
        </details>
        <div className="flex gap-3 items-center flex-wrap">
          <Link className="inline-flex min-h-[44px] items-center bg-primary text-on-primary py-2 px-4 rounded-lg" href={detailUrl(p.code)}>Xem dự toán và tài liệu</Link>
          <Link className="text-primary font-semibold underline" href={quoteUrl(p.code+" · "+p.title)}>Tính phí chế tạo</Link>
          <Link className="text-primary font-semibold underline" href={"/tro-ly-stem?ma="+p.code}>Hỏi trợ lý STEM</Link>
          <Link className="text-primary font-semibold underline" href={"/lien-he?interest=CUSTOM_RD&source="+encodeURIComponent([stemTopic,p.code,p.title,prefs.budget&&"Ngân sách "+money(Number(prefs.budget)),prefs.days&&prefs.days+" ngày"].filter(Boolean).join(" · "))}>Đăng ký tư vấn</Link>
        </div>
      </article>)}
      {matches.length>limit&&<button className="w-full p-3 border border-outline rounded-lg text-primary" onClick={()=>show(limit+3)}>Xem thêm đề tài ({matches.length-limit} còn lại)</button>}
    </section>
  </div>
}
