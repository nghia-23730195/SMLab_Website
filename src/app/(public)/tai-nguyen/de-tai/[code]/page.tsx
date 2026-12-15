import {ShareQR} from "@/components/ShareQR"
import Link from "next/link"
import {quoteUrl} from "@/lib/model-quote"
import {notFound} from "next/navigation"
import {cookies} from "next/headers"
import {topics,assets,unlocked} from "@/lib/project-store"
import {related,detailUrl,money,total,duration} from "@/lib/project-types"
import {ProjectResources} from "@/components/ProjectResources"
import {ProjectFiles} from "@/components/ProjectFiles"
import {stemTopic} from "@/components/StemConsultation"
import {getSession} from "@/lib/auth"
import {FavoriteButton} from "@/components/PortalActions"
import {account,favorites} from "@/lib/portal"

import {pageMetadata} from "@/lib/seo"
export async function generateMetadata({params}:{params:Promise<{code:string}>}){
  const {code}=await params
  const p=(await topics()).find(t=>t.code===code)
  return p?pageMetadata(p.title,[p.kind,p.field,p.level,p.year,p.difficulty,p.title].join(" · "),detailUrl(code)):{robots:{index:false}}
}
export default async function TopicDetail({params}:{params:Promise<{code:string}>}){
  const {code}=await params
  const all=await topics()
  const p=all.find(item=>item.code===code)
  if(!p)notFound()
  const viewer=await account()
  const favorite=viewer?(await favorites(viewer.id)).some(f=>f.kind==="topic"&&f.ref===code):false
  const files=await assets(code)
  const allow=(await getSession())?.roleCode==="SUPER_ADMIN"||await unlocked(code,(await cookies()).get("topic_"+code)?.value)
  const box="rounded-xl border border-outline bg-surface p-5 space-y-4 min-w-0"
  const heading="font-title text-title-lg font-semibold"
  return <article className="mx-auto max-w-6xl p-5 md:p-10 space-y-6">
    <Link className="text-primary" href={"/tai-nguyen?nhom="+p.kind}>← Thư viện {p.kind}</Link>
    <header className="space-y-3">
      <p className="text-primary font-semibold">{p.code} · {p.field} · {p.level} · {p.year} · {p.difficulty}</p>
      <h1 className="font-headline text-headline-lg">{p.title}</h1>
      <Link className="block text-primary font-semibold underline" href={"/tro-ly-stem?ma="+code}>Hỏi trợ lý về đề tài này</Link>
      <FavoriteButton key={code} kind="topic" item={code} saved={favorite}/><ShareQR path={detailUrl(code)} topic={code}/>
      {duration(p)&&<p>Thời gian thực hiện dự kiến · {duration(p)} ngày</p>}
      {p.example&&<p className="text-body-sm">Đề tài tham khảo. Năm học gợi ý và chi phí minh họa. Chưa có kết quả thực nghiệm.</p>}
      <p>{p.description}</p>
      <Link className="inline-flex rounded-lg bg-primary px-5 py-3 text-on-primary" href={"/lien-he?interest=CUSTOM_RD&source="+encodeURIComponent(stemTopic+" · "+code+" · "+p.title)}>Đăng ký tư vấn đề tài này</Link>
    </header>
    <div className="grid gap-5 md:grid-cols-2">
      <section className={box}>
        <h2 className={heading}>Hồ sơ và poster</h2>
        <ProjectResources project={p}/>
        <h3 className="font-semibold">Cách thực hiện</h3><p className="whitespace-pre-line">{p.method}</p>
        <h3 className="font-semibold">Đánh giá</h3><p>{p.measure}</p>
      </section>
      <section className={box}>
        <h2 className={heading}>Linh kiện và dự toán</h2>
        <p>{p.materials}</p>
        <div className="overflow-auto"><table className="w-full text-left text-body-sm">
          <thead><tr>{["Hạng mục","SL","Đơn giá","Thành tiền"].map(s=><th className="p-2" key={s}>{s}</th>)}</tr></thead>
          <tbody>{p.parts.map((v,i)=><tr key={i} className="border-t border-outline">{[v.name,v.qty,money(v.price),money(v.price*v.qty)].map((s,j)=><td key={j} className="p-2">{s}</td>)}</tr>)}</tbody>
        </table></div>
        <p className="rounded-lg p-4 bg-primary-container font-bold">Tổng dự kiến · {money(total(p))}</p>
        <h3 className={heading}>Gợi ý cải tiến</h3><p>{p.improvement}</p>
        <Link href={quoteUrl(p.code+" · "+p.title)} className="inline-block text-primary font-semibold underline">Tính chi phí chế tạo theo yêu cầu →</Link>
      </section>
    </div>
    <section className={box}><h2 className={heading}>Hình ảnh, video và tài liệu</h2>
      <ProjectFiles files={files} allow={allow} code={code}/>
    </section>
    <section className={box}><h2 className={heading}>Đề tài tương tự</h2>
      <div className="grid sm:grid-cols-3 gap-3">{related(p,all).map(q=><Link key={q.code} className="p-4 rounded-lg bg-surface-canvas hover:underline" href={detailUrl(q.code)}>
        <span className="text-body-sm block text-primary">{q.code} · {q.level}</span><strong>{q.title}</strong><p>{money(total(q))}</p>
      </Link>)}</div>
    </section>
  </article>
}
