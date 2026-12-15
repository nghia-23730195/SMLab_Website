import Link from "next/link"
import {topics} from "@/lib/project-store"
import {blank,type Preferences} from "@/lib/idea-finder"
import {levels,difficulties,purposes} from "@/lib/project-types"
import IdeaFinder from "@/components/IdeaFinder"

import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata(
  "Tìm ý tưởng STEM theo cấp học và ngân sách",
  "Lọc đề tài STEM theo cấp học, lĩnh vực, độ khó, ngân sách và thời gian thực hiện. Tìm ý tưởng phù hợp cho lớp học hoặc cuộc thi khoa học kỹ thuật.",
  "/tai-nguyen/tim-y-tuong"
)
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
  const params=await searchParams
  const rows=await topics()
  const initial={...blank}
  const options={level:levels,field:rows.map(p=>p.field),difficulty:difficulties,purpose:purposes}
  for(const k of Object.keys(blank) as (keyof Preferences)[]){
    const v=params[k]
    if(typeof v==="string"&&(k==="days"||k==="budget"?/^\d{1,12}$/.test(v)&&Number(v)>=(k==="days"?1:0):options[k].includes(v)))initial[k]=v
  }
  return <div className="mx-auto max-w-[1280px] px-5 py-8 md:py-12 space-y-5">
    <Link href="/tai-nguyen" className="inline-flex min-h-[44px] items-center text-primary font-semibold">← Thư viện tài nguyên</Link>
    <h1 className="font-headline text-headline-lg">Tìm ý tưởng STEM</h1>
    <p>Chọn những tiêu chí bạn đã biết. Hệ thống so sánh các đề tài trong thư viện và cập nhật gợi ý ngay khi bạn thay đổi lựa chọn.</p>
    <IdeaFinder key={JSON.stringify(initial)} rows={rows} initial={initial}/>
  </div>
}
