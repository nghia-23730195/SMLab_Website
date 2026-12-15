import { PageFrame, secondaryButton } from "@/components/PageFrame"
import {ReviewForm} from "@/components/MarketingControls"
import Link from "next/link"
import {account,favorites,portalData} from "@/lib/portal"
import {topics} from "@/lib/project-store"
import {detailUrl} from "@/lib/project-types"
import {prisma} from "@/lib/prisma"
import {AuthForm,AccountActions,FavoriteButton,WarrantyQR} from "@/components/PortalActions"

import { pageMetadata } from "@/lib/seo"

export const metadata = {
  ...pageMetadata(
    "Cổng khách hàng",
    "Đăng nhập cổng khách hàng SM-LAB để xem báo giá, theo dõi đơn hàng và tiến độ dự án, tra cứu thông tin bảo hành và tài liệu bàn giao.",
    "/khach-hang"
  ),
  robots: { index: false, follow: false },
}
export const dynamic="force-dynamic"
const box="bg-surface rounded-xl border border-outline p-5 space-y-4 min-w-0 scroll-mt-24"
const heading="font-semibold text-title-lg"
const date=(v:Date)=>v.toLocaleDateString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh"})
const labels:Record<string,string>={NEW:"Đã nhận",CONTACTED:"Đã liên hệ",QUALIFIED:"Đang tư vấn",QUOTED:"Đã báo giá",WON:"Đã xác nhận",LOST:"Đã đóng",SENT:"Đã gửi",APPROVED:"Đã duyệt",REJECTED:"Đã từ chối",EXPIRED:"Hết hạn",PENDING:"Chờ xác nhận",CONFIRMED:"Đã xác nhận",IN_PRODUCTION:"Đang sản xuất",READY_TO_SHIP:"Sẵn sàng giao",DELIVERED:"Đã giao",CANCELLED:"Đã hủy",INITIATION:"Khởi động",DESIGN:"Thiết kế",PROTOTYPE:"Làm mẫu",PRODUCTION:"Sản xuất",DEPLOYMENT:"Triển khai",COMPLETED:"Hoàn thành",ACTIVE:"Còn hạn",IN_SERVICE:"Đang bảo hành",EXPIRING_SOON:"Sắp hết hạn",RETURNED:"Đã trả"}
const sections=[["yeu-cau","Yêu cầu"],["bao-gia","Báo giá"],["don-hang","Đơn hàng"],["du-an","Dự án và bàn giao"],["bao-hanh","Bảo hành"],["yeu-thich","Yêu thích"]]
export default async function Page({searchParams}:{searchParams:Promise<{bh?:string;back?:string}>}){
  const {bh,back}=await searchParams
  const warranty=typeof bh==="string"?bh:""
  const demo=process.env.NEXT_PUBLIC_DEMO_READONLY==="1"
  const user=demo?null:await account()
  const base="/khach-hang"
  if(!user&&!demo){
    const target=typeof back==="string"&&/^\/(san-pham|tai-nguyen\/de-tai)\/[a-zA-Z0-9_-]+$/.test(back)?back:warranty?base+"?bh="+encodeURIComponent(warranty):base
    return <PageFrame title="Cổng khách hàng">
      <div className="grid gap-6 md:grid-cols-2 items-start">
      <div className="space-y-4">
        <p>{warranty?"Đăng nhập tài khoản liên kết với thiết bị để tra cứu bảo hành.":"Lưu đề tài, xem báo giá và theo dõi dự án từ khi tiếp nhận đến bàn giao."}</p>
        {target.startsWith("/san-pham/")||target.startsWith("/tai-nguyen/")?<p>Sau khi đăng nhập, bấm Lưu yêu thích trên trang vừa chọn.</p>:null}
      </div><AuthForm back={target}/>
      </div>
    </PageFrame>
  }
  const data=user?await portalData(user):{
    customer:{name:"Trường học minh họa"},requests:[],files:[],
    quotes:[{code:"BG-MẪU",title:"Bộ mô hình STEM",totalVnd:1580000n,status:"SENT",validUntil:new Date("2027-01-15")}],
    orders:[{id:"demo",code:"ĐH-MẪU",status:"IN_PRODUCTION",totalVnd:1580000n,deliveryDate:new Date("2027-01-10")}],
    projects:[{id:"demo",code:"DA-MẪU",name:"Vườn cây tự tưới",phase:"PROTOTYPE",progressPct:60,dueDate:new Date("2027-01-10")}],
    assets:[{id:"demo",serialNumber:"STEM-MẪU",name:"Bộ điều khiển",status:"ACTIVE",startDate:new Date("2026-12-01"),endDate:new Date("2027-12-01")}]
  }
  const refs=user?await favorites(user.id):[]
  const products=refs.length?await prisma.product.findMany({where:{status:"PUBLISHED",slug:{in:refs.filter(f=>f.kind==="product").map(f=>f.ref)}},select:{slug:true,name:true}}):[]
  const saved=refs.length?(await topics()).filter(p=>refs.some(f=>f.kind==="topic"&&f.ref===p.code)):[]
  const empty=data.customer?"Chưa có dữ liệu.":"Liên kết hồ sơ mua hàng để xem thông tin này."
  const assets=data.assets.filter(a=>!warranty||a.id===warranty)
  return <PageFrame title="Cổng khách hàng">
    {demo?<p className="rounded-lg p-4 bg-primary-container font-semibold">Bản xem thử · Toàn bộ hồ sơ dưới đây là dữ liệu minh họa. Đăng nhập và dữ liệu riêng tư chỉ có trên bản đầy đủ.</p>:<>
      <p>{user?.name} · {user?.email} {data.customer&&" · "+data.customer.name}</p>
      <AccountActions linked={!!user?.customerId}/>
    </>}
    <nav className="flex flex-wrap gap-2">{sections.map(([id,label])=><a key={id} href={"#"+id} className={secondaryButton}>{label}</a>)}</nav>
    <div className="grid md:grid-cols-2 gap-5">
      <section id="bao-hanh" className={box+(warranty?" md:col-span-2 order-first":"")}>
        <h2 className={heading}>Tra cứu bảo hành</h2>
        {warranty&&<Link className={secondaryButton} href={base+"#bao-hanh"}>Tất cả thiết bị</Link>}
        {!assets.length&&<p>{warranty?"Không tìm thấy thiết bị trong tài khoản này.":empty}</p>}
        {assets.map(a=><div className="flex flex-wrap gap-3 items-center justify-between" key={a.id}>
          <div><strong>{a.name}</strong><p>{a.serialNumber}</p>
            <p>{date(a.startDate)} – {date(a.endDate)}</p>
            <p>{a.endDate.getTime()<Date.now()?"Hết hạn":a.startDate.getTime()>Date.now()?"Chưa bắt đầu":labels[a.status]||a.status}</p></div>
          <WarrantyQR id={a.id}/>
        </div>)}
      </section>
      <section id="yeu-cau" className={box}>
        <h2 className={heading}>Yêu cầu đã gửi</h2>
        {!data.requests.length&&<p>Chưa gửi yêu cầu từ tài khoản này.</p>}
        {data.requests.map(r=><p key={r.code}><Link className={secondaryButton} href={"/xac-nhan-yeu-cau/"+r.code+"?token="+r.receiptToken}>{r.code}</Link> · {date(r.createdAt)} · {labels[r.status]||r.status}</p>)}
        <Link href="/bao-gia-mo-hinh" className={secondaryButton}>Tạo dự toán mô hình →</Link>
      </section>
      <section id="bao-gia" className={box}><h2 className={heading}>Lịch sử báo giá</h2>
        {!data.quotes.length&&<p>{empty}</p>}
        {data.quotes.map(q=><div key={q.code}><strong>{q.code} · {q.title}</strong><p>{q.totalVnd.toLocaleString("vi-VN")} đ · {labels[q.status]}</p><p>Hiệu lực đến {date(q.validUntil)}</p></div>)}
      </section>
      <section id="don-hang" className={box}><h2 className={heading}>Đơn hàng</h2>
        {!data.orders.length&&<p>{empty}</p>}
        {data.orders.map(o=><div key={o.code}><strong>{o.code} · {labels[o.status]||o.status}</strong><p>{o.totalVnd.toLocaleString("vi-VN")} đ · Ngày giao {date(o.deliveryDate)}</p>{!demo&&o.status==="DELIVERED"&&<ReviewForm id={o.id}/>}</div>)}
      </section>
      <section id="du-an" className={box+" md:col-span-2"}><h2 className={heading}>Tiến độ dự án và bàn giao</h2>
        {!data.projects.length&&<p>{empty}</p>}
        {data.projects.map(p=><div key={p.id} className="border-t border-outline pt-4 space-y-3">
          <strong>{p.code} · {p.name}</strong>
          <p>{labels[p.phase]||p.phase} · {p.progressPct}% · Dự kiến hoàn thành {date(p.dueDate)}</p>
          <progress className="w-full accent-primary" value={p.progressPct} max={100} aria-label={p.name}/>
          <div className="grid gap-4 sm:grid-cols-3">{data.files.filter(f=>f.projectId===p.id).map(f=>{
            const url="/api/portal/files/"+f.id
            return <div key={f.id} className="rounded-lg bg-surface-canvas p-3 space-y-2 break-words">
              {f.mime.startsWith("image/")&&<a href={url} target="_blank"><img src={url} alt={f.caption||f.name} loading="lazy" className="rounded w-full h-44 object-contain"/></a>}
              <p>{date(new Date(f.created))} · {f.caption}</p>
              <a href={url+"?download"} className={secondaryButton}>Tải {f.name}</a>
            </div>
          })}</div>
        </div>)}
      </section>
      <section id="yeu-thich" className={box+" md:col-span-2"}><h2 className={heading}>Sản phẩm và đề tài yêu thích</h2>
        {!saved.length&&!products.length&&<><p>Chọn “Lưu yêu thích” trên trang chi tiết sản phẩm hoặc đề tài.</p><div className="flex flex-wrap gap-2"><Link className={secondaryButton} href="/san-pham">Xem sản phẩm</Link><Link className={secondaryButton} href="/tai-nguyen">Xem đề tài</Link></div></>}
        {[...products.map(p=>({kind:"product" as const,item:p.slug,title:p.name,url:"/san-pham/"+p.slug})),...saved.map(p=>({kind:"topic" as const,item:p.code,title:p.title,url:detailUrl(p.code)}))].map(s=>
          <div key={s.url} className="flex justify-between items-center flex-wrap gap-3"><Link href={s.url} className={secondaryButton}>{s.title}</Link><FavoriteButton kind={s.kind} item={s.item} saved/></div>)}
      </section>
    </div>
  </PageFrame>
}
