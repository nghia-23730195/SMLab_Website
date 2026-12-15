import {PhoneInput} from "@/components/PhoneInput"
import {redirect} from "next/navigation"
import {getSession} from "@/lib/auth"
import {prisma} from "@/lib/prisma"
import {topics} from "@/lib/project-store"
import {zaloNumber,telegramConfigured} from "@/lib/marketing"
import {type Booking,slotLabel,bookingLabels} from "@/lib/appointments"
import {Action} from "@/components/MarketingControls"

export default async function Page(){
 if((await getSession())?.roleCode!=="SUPER_ADMIN")redirect("/admin")
 const phone=await zaloNumber()
 const [appointments,projects,reviews,views,library]=await Promise.all([
  prisma.$queryRaw<(Booking&{contactName:string;phone:string})[]>`SELECT c.*,l.contactName,l.phone FROM Consultation c JOIN Lead l ON l.code=c.code ORDER BY c.state='PENDING' DESC,c.slot`,
  prisma.$queryRaw<{id:string;name:string;title:string|null;summary:string|null}[]>`SELECT p.id,p.name,s.title,s.summary FROM Project p LEFT JOIN ProjectStory s ON s.projectId=p.id WHERE (p.status='COMPLETED' AND p.progressPct=100) OR s.projectId IS NOT NULL`,
  prisma.$queryRaw<{orderId:string;code:string;stars:number;comment:string;created:string;state:string}[]>`SELECT r.*,o.code FROM OrderReview r JOIN SalesOrder o ON r.orderId=o.id AND r.customerId=o.customerId WHERE o.status='DELIVERED' ORDER BY r.created DESC`,
  prisma.auditLog.groupBy({by:["targetId"],where:{action:"FUNNEL_TOPIC_VIEW",createdAt:{gte:new Date(Date.now()-30*86400000)}},_count:{_all:true}}),
  topics()
 ])
 const ranking=library.map(t=>({...t,count:views.find(v=>v.targetId===t.code)?._count._all||0})).filter(t=>t.count).sort((a,b)=>b.count-a.count).slice(0,10)
 const panel="rounded-xl bg-surface border border-outline p-5 space-y-3 min-w-0 break-words"
 const heading="font-semibold text-title-lg"
 const input="block w-full border border-outline bg-surface rounded-lg p-2"
 return <main className="max-w-5xl mx-auto p-5 space-y-5">
  <h1 className="font-headline text-headline-md">Marketing và lịch tư vấn</h1>
  <section className={panel}><h2 className={heading}>Lịch tư vấn</h2>
   {!appointments.length&&<p>Chưa có lịch hẹn.</p>}
   {appointments.map(a=><article className="border-t py-3" key={a.code+a.state}>
    <strong>{slotLabel(a.slot)} · {a.channel} · {bookingLabels[a.state]}</strong>
    <p>{a.contactName} · {a.phone} · <a className="text-primary underline" href={"/admin/leads?highlight="+a.code}>{a.code}</a></p>
    {["PENDING","CONFIRMED"].includes(a.state)&&<div className="flex flex-wrap gap-3">
     <Action action="booking" id={a.code} state={a.state==="PENDING"?"CONFIRMED":"DONE"} label={a.state==="PENDING"?"Xác nhận":"Đã tư vấn"}/>
     <Action action="booking" id={a.code} state="CANCELLED" label="Hủy lịch"/>
    </div>}
   </article>)}
  </section>
  <div className="grid md:grid-cols-2 gap-5">
   <section className={panel}><h2 className={heading}>Kênh liên hệ</h2>
    <p>Telegram · {telegramConfigured()?"Đã cấu hình":"Chưa cấu hình"}</p>
    <Action action="zalo" id="zalo" label="Lưu số Zalo"><label>Số Zalo công khai (để trống để ẩn)<PhoneInput zalo className={input} defaultValue={phone}/></label></Action>
   </section>
   <section className={panel}><h2 className={heading}>Đề tài được xem nhiều trong 30 ngày</h2>
    <p>Mỗi đề tài tính một lần trong mỗi phiên của tab.</p>
    {!ranking.length&&<p>Chưa ghi nhận lượt xem.</p>}
    {ranking.map(t=><p key={t.code}><strong>{t.count} lượt</strong> · {t.title}</p>)}
   </section>
  </div>
  <section className={panel}><h2 className={heading}>Dự án bàn giao</h2>
   {!projects.length&&<p>Chưa có dự án hoàn thành 100%.</p>}
   {projects.map(p=><details key={p.id}><summary className="cursor-pointer">{p.name} · {p.title?"Đã có bài":"Chưa đăng"}</summary>
    <Action action="story" id={p.id} label="Công bố">
     <input required className={input} name="title" placeholder="Tiêu đề công khai" maxLength={150} defaultValue={p.title||""}/>
     <textarea required className={input} name="summary" placeholder="Mô tả kết quả bàn giao" maxLength={1500} defaultValue={p.summary||""}/>
     <label className="block"><input type="checkbox" required name="consent"/> Đã được phép công bố và đã loại bỏ thông tin riêng tư.</label>
    </Action>
    {p.title&&<Action action="unpublish" id={p.id} label="Gỡ bài"/>}
   </details>)}
  </section>
  <section className={panel}><h2 className={heading}>Duyệt đánh giá</h2>
   {!reviews.length&&<p>Chưa có đánh giá.</p>}
   {reviews.map(r=><article key={r.orderId+r.created+r.state} className="border-t py-3">
    <strong>{r.code} · {Number(r.stars)}/5 · {r.state==="PENDING"?"Chờ duyệt":r.state==="APPROVED"?"Đã duyệt":"Đã ẩn"}</strong>
    <p>{r.comment}</p>
    <div className="flex flex-wrap gap-3">{["APPROVED","HIDDEN"].filter(s=>s!==r.state).map(s=><Action key={s} action="moderate" id={r.orderId} created={r.created} state={s} label={s==="APPROVED"?"Duyệt đăng":"Ẩn"}/>)}</div>
   </article>)}
  </section>
 </main>
}
