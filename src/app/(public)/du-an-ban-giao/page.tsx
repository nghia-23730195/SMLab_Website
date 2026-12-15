import {publicProof} from "@/lib/marketing"
import {pageMetadata} from "@/lib/seo"
export const metadata=pageMetadata("Dự án đã bàn giao","Các dự án hoàn thành tại SM-LAB và nhận xét từ khách hàng đã nhận sản phẩm.","/du-an-ban-giao")
export default async function Page(){
 const {stories,reviews}=await publicProof()
 const card="rounded-xl border border-outline bg-surface p-6 space-y-2 break-words"
 return <section className="mx-auto max-w-5xl px-5 py-12 space-y-6">
  <h1 className="font-headline text-headline-lg">Dự án đã bàn giao</h1>
  {!stories.length&&<p>Chưa có dự án được công bố.</p>}
  <div className="grid gap-5 md:grid-cols-2">{stories.map((s,i)=><article key={i} className={card}><h2 className="font-semibold text-title-lg">{s.title}</h2><p className="whitespace-pre-line">{s.summary}</p></article>)}</div>
  <h2 className="font-headline text-headline-md">Đánh giá từ khách đã nhận hàng</h2>
  {!reviews.length&&<p>Chưa có đánh giá được công bố.</p>}
  {reviews.map((r,i)=><blockquote className={card} key={i}><strong className="text-primary">{r.stars}/5 ★ · Đã xác thực đơn hàng</strong><p>{r.comment}</p></blockquote>)}
 </section>
}
