import {redirect} from "next/navigation";
import {prisma} from "@/lib/prisma";
import {requireModule} from "@/lib/require-module";
import {businessRows,flaggedCodes} from "@/lib/business-review-store";
import {reviewState} from "@/lib/business-review";

const path="/admin/doi-chieu";
const action="BUSINESS_REVIEW";
const labels={missing:"Thiếu dữ liệu",pending:"Chờ duyệt",changed:"Đã thay đổi",confirmed:"Đã xác nhận"};

async function reviewer(){
  const session=await requireModule("m32:write");
  if(session.roleCode!=="SUPER_ADMIN") redirect("/admin");
  return session;
}

async function save(form:FormData){
  "use server";
  const user=await reviewer();
  if(process.env.NEXT_PUBLIC_DEMO_READONLY==="1") redirect(path);
  const source=String(form.get("source")??"").trim();
  const row=(await businessRows()).find(r=>r.key===form.get("key"));
  if(!row || row.missing || row.fingerprint!==form.get("fingerprint") || source.length<3 || source.length>160)
    redirect(path+"?result=invalid");
  const confirmed=form.get("decision")==="confirm";
  await prisma.auditLog.create({data:{
    userId:user.id,actorName:user.name,action,module:"M32",targetId:row.key,
    detail:JSON.stringify({confirmed,source,fingerprint:row.fingerprint})
  }});
  redirect(path+"?result=saved#"+row.key);
}

export default async function ReviewPage({searchParams}:{searchParams:Promise<{state?:string;result?:string}>}){
  await reviewer();
  const [query,rows,flags,logs]=await Promise.all([
    searchParams,businessRows(),flaggedCodes(),
    prisma.auditLog.findMany({where:{action},orderBy:[{createdAt:"desc"},{id:"desc"}],distinct:["targetId"],
      select:{targetId:true,actorName:true,createdAt:true,detail:true}})
  ]);
  const byKey=new Map(logs.map(log=>[log.targetId,log]));
  const items=rows.map(row=>{
    const log=byKey.get(row.key);
    const state=reviewState(row,log?.detail);
    return {row,log,state};
  });
  const filter=Object.keys(labels).includes(query.state??"") ? query.state : "";
  return <main className="space-y-5 min-w-0 text-sm [overflow-wrap:anywhere]">
    <h1 className="font-bold text-2xl">Đối chiếu kinh doanh</h1>
    <p>Kiểm tra với chứng từ hoặc người phụ trách. Xác nhận chỉ ghi vào nhật ký nội bộ. Khi nội dung thay đổi, hãy duyệt lại.</p>
    {query.result && <p role="status">{query.result==="saved"?"Đã ghi nhật ký.":"Chưa lưu. Kiểm tra lại nội dung hiện tại và nguồn xác nhận."}</p>}
    <aside className="rounded-xl bg-amber-50 p-4 space-y-2 text-amber-950">
      <p>Trùng mã dữ liệu mẫu, cần kiểm tra trước khi tổng hợp doanh thu hoặc liên hệ khách hàng · {flags.samples.join(", ")||"Không có"}</p>
      <p>Linh kiện kho chưa có mã tương ứng trong danh mục đã xuất bản · {flags.parts.join(", ")||"Không có"}</p>
    </aside>
    <nav className="flex flex-wrap gap-2">
      <a className="p-3 border rounded-lg" href={path}>Tất cả ({items.length})</a>
      {Object.entries(labels).map(([key,label])=><a key={key} className={"p-3 border rounded-lg "+(filter===key?"bg-blue-100":"bg-white")} href={path+"?state="+key}>{label} ({items.filter(x=>x.state===key).length})</a>)}
    </nav>
    {items.filter(x=>!filter||x.state===filter).map(({row,log,state})=>
      <section key={row.key} id={row.key} className="bg-white border rounded-xl p-4 space-y-3 scroll-mt-24">
        <div className="flex flex-wrap justify-between gap-2">
          <h2 className="font-bold text-base">{row.title}</h2>
          <strong className={state==="confirmed"?"text-green-800":"text-amber-800"}>{labels[state]}</strong>
        </div>
        {row.image && <a href={row.image} target="_blank" rel="noreferrer"><img loading="lazy" className="h-28 w-44 object-contain" alt={row.title} src={row.image}/></a>}
        {row.fields.map((v,i)=><p key={i}>{v || (row.key.startsWith("product:")?["","Thiếu mô tả","Thiếu ảnh chính hoặc không đọc được tệp","Thiếu thời gian giao hàng","Thiếu phạm vi bảo hành"][i]:row.key==="legal"?"Chưa có hồ sơ đăng ký hợp lệ":"Thiếu thông tin hoặc ảnh")}</p>)}
        {log && <p className="text-slate-600">Lần ghi gần nhất · {log.actorName} · {log.createdAt.toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh"})} · {sourceOf(log.detail)}</p>}
        <a className="inline-block py-3 text-blue-800" href={row.href}>Mở {row.href.endsWith("pim")?"quản lý sản phẩm":"quản trị website"} →</a>
        {!row.missing && process.env.NEXT_PUBLIC_DEMO_READONLY!=="1" &&
          <form action={save} className="flex flex-wrap gap-2">
            <input type="hidden" name="key" value={row.key}/>
            <input type="hidden" name="fingerprint" value={row.fingerprint}/>
            <input required minLength={3} maxLength={160} name="source" aria-label="Nguồn xác nhận hoặc lý do thu hồi" placeholder={state==="confirmed"?"Lý do thu hồi":"Nguồn xác nhận, ngày đối chiếu"} className="min-w-0 flex-auto border rounded-lg px-3 h-11"/>
            <button name="decision" value={state==="confirmed"?"revoke":"confirm"} className="bg-blue-800 text-white rounded-lg px-4 h-11">{state==="confirmed"?"Thu hồi xác nhận":"Xác nhận"}</button>
          </form>}
      </section>)}
  </main>;
}

function sourceOf(detail:string){
  try { return String(JSON.parse(detail).source??""); } catch { return ""; }
}
