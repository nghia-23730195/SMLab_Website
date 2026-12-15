"use client"
import { PageFrame, primaryButton, secondaryButton } from "@/components/PageFrame"
import {useState,useRef} from "react"
import Link from "next/link"
import {answer,lessons,start,type ProductHint,type Reply} from "@/lib/stem-assistant"
import {detailUrl,duration,money,total,type Topic} from "@/lib/project-types"
import {quoteUrl} from "@/lib/model-quote"

const prompts=["Gợi ý đề tài THCS dưới 300k trong 2 tuần","Hướng dẫn Arduino nháy LED","Tìm sản phẩm ESP32","Đề tài tương tự chậu cây tự tưới"]
const follow=["Cần linh kiện gì?","Giải thích nguyên lý","Cách thí nghiệm","Có khả thi không?","Gợi ý cải tiến","Đề tài tương tự"]
const chip="rounded-full px-3 py-2 bg-surface text-body-sm border border-outline text-primary hover:border-primary"
export default function StemChat({rows,initial,products,code}:{rows:Topic[];initial:string;products:ProductHint[];code:string[]}){
  const [messages,set]=useState<{question:string;reply:Reply}[]>([])
  const [input,edit]=useState("")
  const last=messages.at(-1)?.reply
  const context=last?.context||{...start,code:initial}
  const active=rows.find(p=>p.code===context.code)
  const anchor=useRef<HTMLDivElement>(null)
  function ask(question:string){
    const value=question.trim()
    if(!value)return
    const reply=answer(value,context,rows,products)
    set(prev=>[...prev.slice(-19),{question:value,reply}])
    edit("")
    requestAnimationFrame(()=>anchor.current?.scrollIntoView({block:"start"}))
  }
  const {level,purpose,difficulty,budget,days}=context.prefs
  return <PageFrame title="Trợ lý STEM"
    description={<>Tra cứu {rows.length} đề tài, {products.length} sản phẩm và {lessons.length} bài Arduino. Trợ lý phân loại câu hỏi trên trình duyệt và dùng nội dung đã xuất bản. Giá và thời gian chỉ là ước tính.</>}
    actions={<>
      <Link className={secondaryButton} href="/tai-nguyen">← Thư viện tài nguyên</Link>
      <button className={secondaryButton} onClick={()=>{set([]);edit("")}}>Bắt đầu lại</button>
    </>}>
    {!messages.length&&<div className="bg-primary-container text-on-primary-container rounded-xl p-6 space-y-4">
      <h2 className="text-title-lg font-semibold">{active?active.title:"Bạn muốn thực hiện ý tưởng nào?"}</h2>
      <p>{active?"Chọn một câu hỏi bên dưới để bắt đầu với đề tài này.":"Hãy thử nhập cấp học, chủ đề, thời gian và ngân sách hoặc chọn một câu hỏi mẫu."}</p>
      {!active&&<div className="grid sm:grid-cols-2 gap-3">{prompts.map(v=><button className={secondaryButton} key={v} onClick={()=>ask(v)}>{v} →</button>)}</div>}
    </div>}
    <div aria-live="polite" className="space-y-6">
      {messages.map(({question,reply:r},i)=><div className="space-y-3 scroll-mt-24" ref={i===messages.length-1?anchor:null} key={i}>
        <p className="ml-auto max-w-[90%] w-fit p-4 rounded-xl bg-primary text-on-primary break-words">{question}</p>
        <article className="space-y-4 rounded-xl bg-surface border border-outline p-5">
          <strong className="text-primary">SM-LAB · Trợ lý STEM</strong>
          <p className="whitespace-pre-line">{r.text}</p>
          {r.topics.map(p=><div key={p.code} className="p-4 rounded-lg bg-surface-canvas space-y-2">
            <p className="text-body-sm">{p.code} · {p.level} · {p.difficulty}</p>
            <Link className={secondaryButton} href={detailUrl(p.code)}>{p.title}</Link>
            <p>{money(total(p))} {duration(p)?" · Khoảng "+duration(p)+" ngày":""}</p>
            <div className="flex gap-4 flex-wrap text-primary font-semibold">
              <button className={secondaryButton} onClick={()=>ask("Phân tích tính khả thi "+p.code)}>Hỏi về mẫu này</button>
              <Link className={secondaryButton} href={detailUrl(p.code)}>Hồ sơ và poster</Link>
              <Link className={secondaryButton} href={quoteUrl(p.title)}>Tính phí chế tạo</Link>
            </div>
          </div>)}
          {r.products.map(v=><Link className="block rounded-lg bg-surface-canvas p-4" href={"/san-pham/"+v.slug} key={v.sku}>
            <strong className="block text-primary">{v.sku} · {v.name} →</strong>{v.summary}
          </Link>)}
          {r.lesson!==undefined&&<>
            <h3 className="font-semibold">{lessons[r.lesson].title}</h3>
            <pre className="overflow-auto p-4 rounded-lg bg-slate-900 text-white text-body-sm"><code>{code[r.lesson]}</code></pre>
            <a className={secondaryButton} download href={"/stem/"+lessons[r.lesson].file}>Tải {lessons[r.lesson].file}</a>
          </>}
          {r.choices&&<div className="flex gap-2 flex-wrap">{r.choices.map(v=><button key={v} className={chip} onClick={()=>ask(v)}>{v}</button>)}</div>}
        </article>
      </div>)}
    </div>
    <section className="space-y-3">
      <p className="text-body-sm font-semibold">{[active?.code,level,purpose,difficulty,budget&&"Tối đa "+money(Number(budget)),days&&days+" ngày"].filter(Boolean).join(" · ")}</p>
      {active&&<div className="flex flex-wrap gap-2">{follow.map(v=><button className={chip} key={v} onClick={()=>ask(v)}>{v}</button>)}</div>}
      <form className="rounded-xl border border-outline-strong bg-surface p-3 flex gap-3 items-end" onSubmit={e=>{e.preventDefault();ask(input)}}>
        <textarea className="flex-1 min-w-0 p-2 resize-y bg-surface" rows={2} value={input} onChange={e=>edit(e.target.value)} aria-label="Câu hỏi STEM" placeholder="Nhập câu hỏi STEM…" maxLength={700} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();ask(input)}}}/>
        <button className={primaryButton} disabled={!input.trim()}>Gửi</button>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-body-sm text-on-surface-subtle">Chỉ giữ tối đa 20 lượt trên trang này.</p><Link className={secondaryButton} href="/lien-he?interest=CUSTOM_RD">Trao đổi với kỹ sư</Link></div>
    </section>
  </PageFrame>
}
