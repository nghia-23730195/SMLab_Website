import {Schedule} from "@/components/MarketingControls"
import {vietnamDate} from "@/lib/appointments"
import {marketingReady} from "@/lib/marketing"
import {prisma} from "@/lib/prisma"
import {pageMetadata} from "@/lib/seo"
export const metadata=pageMetadata("Đặt lịch tư vấn kỹ thuật","Chọn giờ tư vấn mô hình STEM, đề tài KHKT và in 3D cùng SM-LAB.","/dat-lich")
export default async function Page(){
 await marketingReady()
 const today=vietnamDate()
 const rows=await prisma.$queryRaw<{reserved:string}[]>`SELECT reserved FROM Consultation WHERE reserved>=${today}`
 return <section className="mx-auto max-w-2xl px-4 py-12 space-y-5">
  <h1 className="font-headline text-headline-lg">Đặt lịch tư vấn kỹ thuật</h1>
  <p>Mỗi buổi kéo dài 30 phút, từ thứ Hai đến thứ Bảy. SM-LAB sẽ liên hệ xác nhận. Bạn có thể xem trạng thái trên phiếu yêu cầu.</p>
  <Schedule today={today} reserved={rows.map(r=>r.reserved)}/>
 </section>
}
