import {notFound} from "next/navigation";
import {requireModule} from "@/lib/require-module";
import {prisma} from "@/lib/prisma";
import {formatVnd} from "@/lib/format";
import {getSiteSettings} from "@/lib/site-settings";
import type {Line} from "@/lib/sales-flow";
import PrintButton from "./PrintButton";

export default async function Print({searchParams}:{searchParams:Promise<{code?:string}>}){
  await requireModule("m04:read");
  await requireModule("m08:read");
  const {code}=await searchParams;
  if(!code?.startsWith("BG-LD-"))notFound();
  const q=await prisma.quotation.findUnique({where:{code},include:{customer:true}});
  if(!q)notFound();
  const s=await getSiteSettings();
  const date=(d:Date)=>d.toLocaleDateString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh"});
  return <article className="bg-white max-w-3xl mx-auto p-5 space-y-5 text-sm [overflow-wrap:anywhere]">
    <style>{'@media print{aside,header,button,nav{display:none!important}body,body *:has(main),main{display:block!important;margin:0!important;padding:0!important;overflow:visible!important;height:auto!important}tr{break-inside:avoid}}'}</style>
    <PrintButton/>
    <div className="border-b pb-4"><strong className="text-xl">{s.companyName}</strong><p>{s.hotline} · {s.email}</p></div>
    <h1 className="text-2xl font-bold">Báo giá {q.code}</h1>
    {(q.status==="EXPIRED"||q.validUntil<new Date())&&<strong>Bản hết hiệu lực</strong>}
    <p>Ngày lập {date(q.createdAt)} · Hiệu lực đến hết {date(q.validUntil)}</p>
    <p>Kính gửi {q.customer.name}</p>
    <table className="w-full text-right"><thead><tr><th className="text-left">Hạng mục</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead>
      <tbody>{(JSON.parse(q.itemsJson) as Line[]).map((l,i)=><tr className="border-b" key={i}><td className="text-left py-3">{l.name}</td><td>{l.qty}</td><td>{formatVnd(l.unitPriceVnd)}</td><td>{formatVnd(l.qty*l.unitPriceVnd)}</td></tr>)}</tbody>
    </table>
    <p className="text-right text-lg font-bold">Tổng cộng {formatVnd(Number(q.totalVnd))}</p>
    <p className="whitespace-pre-line">{q.notes}</p>
  </article>
}
