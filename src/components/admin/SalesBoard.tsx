"use client";
import {useEffect,useState,useTransition} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {actions,stages,summary,nextStep,vnDate,type Entry,type Line} from "@/lib/sales-flow";
import {LEAD_SOURCE_LABELS} from "@/lib/attribution";
import {needs,validProfile} from "@/lib/manual-lead";
import {ORDER_STATUS_LABELS} from "@/lib/shop";
import {formatVnd} from "@/lib/format";

type Row={id:string;code:string;status:string;name:string;phone:string;source:string;owner?:string;need:string;reminder?:string|null;order?:string;paid:number;balance:number};
type Detail=Pick<Row,"id"|"code"|"name"|"phone"|"source"|"status">&{
 version:string;account:string;profile:string|null;message:string;budget:string|null;events:Entry[];
 customers:{id:string;code:string;name:string}[];
 quotes:{code:string;total:number;date:string;status:string;notes:string|null;lines:Line[]}[];
 order:{issued:boolean;code:string;total:number;date:string;address:string;status:string}|null
};
const link="/admin/leads/board";
const field="block min-h-11 w-full min-w-0 rounded-lg border border-outline bg-white px-3 text-sm";
const btn="inline-flex items-center justify-center min-h-11 px-4 rounded-lg bg-primary text-on-primary font-semibold disabled:opacity-50";
const box="rounded-xl border border-outline bg-white p-4 space-y-3 min-w-0";
const interests:Record<string,string>=needs;
export function SalesBoard({rows,detail,initialTime}:{rows:Row[];detail:Detail|null;initialTime:number}){
 const router=useRouter();
 const [busy,start]=useTransition();
 const [msg,report]=useState("");
 const [query,search]=useState("");
 const [channel,filter]=useState("");
 const [mode,setMode]=useState("");
 const [now,tick]=useState(initialTime);
 useEffect(()=>{const t=setInterval(()=>tick(Date.now()),15000);return()=>clearInterval(t)},[]);
 const due=(r:Row)=>!!r.reminder && Date.parse(r.reminder)<=now;
 const matches=rows.filter(r=>(!channel||channel===r.source)&&(!mode||(mode==="due"?due(r):mode==="debt"?r.balance>0:r.reminder))&&
 [r.name,r.code,r.phone,r.owner,interests[r.need]].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 function move(id:string,status:string){
   const r=rows.find(x=>x.id===id);
   if(!r||r.status===status||busy)return;
   if(r.order||!["NEW","CONTACTED","QUALIFIED"].includes(status)||["WON","LOST","QUOTED"].includes(r.status)){
     report("Mở hồ sơ để xử lý báo giá và đơn hàng. Dùng danh sách khách hàng để ghi lý do dừng.");return;
   }
   start(async()=>{
     try{
       const res=await fetch("/api/leads",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,status})});
       if(!res.ok)throw Error((await res.json()).error);
       report(r.code+" · "+stages[status]);router.refresh();
     }catch(e){report(e instanceof Error?e.message:"Không thể cập nhật.")}
   });
 }
 return <div className="min-w-0 space-y-4 text-sm [overflow-wrap:anywhere]">
  <div className="flex items-center justify-between flex-wrap gap-3"><h1 className="text-2xl font-bold">Theo dõi bán hàng</h1>
    <Link href="/admin/leads" className={btn}>Tiếp nhận khách hàng</Link></div>
  <details className={box}>
    <summary className="cursor-pointer font-semibold">Kết quả theo nguồn khách · toàn bộ hồ sơ</summary>
    <p>Chỉ cộng tiền của đơn tạo trên bảng này. Số hồ sơ bao gồm cả dữ liệu thử nếu có.</p>
    <div className="overflow-x-auto"><table className="w-full text-right whitespace-nowrap">
    <thead><tr><th className="text-left">Nguồn</th><th>Yêu cầu</th><th>Đơn còn hiệu lực</th><th>Đã thu</th><th>Còn thu</th></tr></thead>
    <tbody>{Array.from(new Set(rows.map(r=>r.source))).map(k=>{
      const all=rows.filter(r=>r.source===k);
      const sold=all.filter(r=>r.order&&r.order!=="CANCELLED");
      return <tr key={k} className="border-t"><td className="text-left py-3">{LEAD_SOURCE_LABELS[k]||k}</td><td>{all.length}</td><td>{sold.length}</td><td className="px-3">{formatVnd(sold.reduce((n,r)=>n+r.paid,0))}</td><td>{formatVnd(sold.reduce((n,r)=>n+r.balance,0))}</td></tr>
    })}</tbody></table></div>
  </details>
  {detail && <Case key={detail.id} d={detail}/>}
  <div className="flex flex-wrap gap-2">
    {([["","Tất cả",rows.length],["due","Đến hẹn",rows.filter(due).length],["plan","Có lịch hẹn",rows.filter(r=>r.reminder).length],["debt","Còn phải thu",rows.filter(r=>r.balance>0).length]] as const).map(([key,label,total])=>
      <button key={key} aria-pressed={mode===key} className={mode===key?btn:"min-h-11 rounded-lg px-3 border bg-white"} onClick={()=>setMode(key)}>{label} · {total}</button>)}
  </div>
  <div className="grid sm:grid-cols-2 gap-2"><input className={field} placeholder="Tìm tên, điện thoại, mã, nhu cầu hoặc nhân viên" aria-label="Tìm hồ sơ" value={query} onChange={e=>search(e.target.value)}/>
    <select className={field} aria-label="Nguồn" value={channel} onChange={e=>filter(e.target.value)}><option value="">Mọi nguồn</option>{Array.from(new Set(rows.map(r=>r.source))).map(s=><option key={s} value={s}>{LEAD_SOURCE_LABELS[s]||s}</option>)}</select></div>
  <p role="status">{msg||"Kéo thẻ giữa ba bước đầu hoặc chọn trạng thái ngay trên thẻ. Bấm tên khách để mở hồ sơ."}</p>
  <div className="flex gap-3 overflow-x-auto pb-5 snap-x" aria-busy={busy}>
   {Object.entries(stages).map(([s,title])=>{
    const cards=matches.filter(r=>r.status===s).sort((a,b)=>Number(due(b))-Number(due(a)));
    return <section key={s} data-stage={s} className="snap-start w-64 shrink-0 rounded-xl bg-slate-100 p-2 space-y-2 min-h-56" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();move(e.dataTransfer.getData("text/plain"),s)}}>
      <h2 className="font-semibold p-2">{title} · {cards.length}</h2>
      {cards.map(r=><article key={r.id} draggable={!busy} onDragStart={e=>e.dataTransfer.setData("text/plain",r.id)} className="rounded-lg border border-outline bg-white p-3 space-y-2 shadow-sm">
        <Link href={link+"?code="+encodeURIComponent(r.code)} className="block min-h-11 text-primary font-bold">{r.name}<span className="block text-xs font-normal">{r.code} · {LEAD_SOURCE_LABELS[r.source]||r.source}</span></Link>
        <p>{interests[r.need]||r.need} · {r.owner||"Chưa phân công"}</p>
        {r.reminder&&<p className={due(r)?"text-red-700 font-semibold":"text-blue-800"}>{due(r)?"Đến hẹn":"Hẹn"} · {vnDate(r.reminder)}</p>}
        {r.order?<p>{ORDER_STATUS_LABELS[r.order]}{r.balance>0 && " · Còn "+formatVnd(r.balance)}</p>:["NEW","CONTACTED","QUALIFIED"].includes(s)&&
          <select className={field} aria-label={"Chuyển bước "+r.code} disabled={busy} value={s} onChange={e=>move(r.id,e.target.value)}>{Object.keys(stages).slice(0,3).map(k=><option key={k} value={k}>{stages[k]}</option>)}</select>}
      </article>)}
    </section>
   })}
  </div>
 </div>
}

function Case({d}:{d:Detail}){
 const router=useRouter();
 const [busy,start]=useTransition();
 const [msg,report]=useState("");
 const q=d.quotes[0],o=d.order;
 const {reminder,paid}=summary(d.events);
 const blank={name:"",qty:1,unitPriceVnd:0};
 const [lines,setLines]=useState<Line[]>(q?.lines||[blank]);
 function run(action:string,extra:Record<string,unknown>={},form?:HTMLFormElement){
   if(busy)return;
   report("");
   start(async()=>{
     try{
       const res=await fetch("/api/leads/workflow",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:d.id,version:d.version,action,...extra})});
       if(!res.ok)throw Error((await res.json()).error);
       form?.reset();report("Đã lưu · "+actions[action]);router.refresh();
     }catch(e){report(e instanceof Error?e.message:"Không thể lưu.")}
   });
 }
 function submit(a:string){
  return (event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    const f=event.currentTarget;
    const data:Record<string,unknown>=Object.fromEntries(new FormData(f));
    if(a==="quote")data.lines=lines;
    if(data.time)data.time=String(data.time)+":00+07:00";
    if(data.amount)data.amount=Number(data.amount);
    run(a,data,a==="quote"?undefined:f);
  };
 }
 const task=(a:string,label:string)=><form className="space-y-2" onSubmit={submit(a)}>
  <label className="block">{label}<textarea className={field+" py-2"} name="text" required maxLength={2000}/></label>
  {a==="remind"&&<label className="block">Giờ Việt Nam<input className={field} name="time" type="datetime-local" required/></label>}
  {a==="pay"&&o&&<label className="block">Số tiền vừa nhận (đ)<input className={field} type="number" name="amount" min="1" max={o.total-paid} required/></label>}
  {a==="order"&&<label className="block">Ngày giao<input className={field} type="date" name="date" required/></label>}
  <button className={btn}>{a==="order"?"Xác nhận khách đồng ý và tạo đơn":a==="note"?"Lưu trao đổi":actions[a]}</button>
 </form>;
 return <fieldset disabled={busy} className="min-w-0 space-y-3">
  <div className="flex flex-wrap gap-3 items-center justify-between"><h2 className="text-lg font-bold">{d.name} · {d.code}</h2><Link className="py-3 text-primary" href={link}>Đóng hồ sơ ×</Link></div>
  {msg&&<p className="sticky top-16 z-10 bg-slate-900 text-white rounded-lg p-3" role="status">{msg}</p>}
  <div className="grid gap-3 lg:grid-cols-2 items-start">
   <section className={box}>
    <h3 className="font-bold">{LEAD_SOURCE_LABELS[d.source]} · {stages[d.status]}</h3>
    <p>{d.account} {d.phone&&<a className="text-primary" href={"tel:"+d.phone}>{d.phone}</a>}</p>
    {d.profile&&validProfile(d.source,d.profile)&&<a target="_blank" rel="noreferrer" className={btn} href={d.profile}>Mở cuộc trò chuyện</a>}
    <p className="whitespace-pre-line">{d.message}</p>{d.budget&&<p>Ngân sách · {d.budget}</p>}
    <Templates d={d}/>
    {task("note","Nội dung trao đổi")}
    {reminder?<><p className="font-semibold">Hẹn liên hệ · {vnDate(reminder)}</p>{task("done","Kết quả liên hệ")}</>:null}
    <details><summary className="cursor-pointer py-3 text-primary">{reminder?"Đổi lịch":"Đặt lịch chăm sóc"}</summary>{task("remind","Việc cần làm")}</details>
    <h3 className="font-bold">Lịch sử xử lý</h3>
    {d.events.map((e,i)=><div key={i} className="border-t pt-2"><p className="text-xs">{vnDate(e.at)} · {e.actor}</p><strong>{actions[e.action]}</strong> {e.amount&&formatVnd(e.amount)} {e.time&&vnDate(e.time)}<p className="whitespace-pre-line">{e.text}</p></div>)}
   </section>
   <section className={box}>
    {o&&<>
      <h3 className="text-lg font-bold">{o.code} · {ORDER_STATUS_LABELS[o.status]}</h3>
      <p>{o.address} · {new Date(o.date).toLocaleDateString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh"})}</p>
      <p className="text-xs">{o.issued?"Kho đã xuất vật tư.":"Chưa có phiếu xuất. Nếu cần vật tư, chuyển mã đơn cho bộ phận kho trước khi bàn giao."}</p>
      <p>Tổng {formatVnd(o.total)} · Đã thu {formatVnd(paid)}</p>
      {o.status!=="CANCELLED"&&<><strong className="block text-primary">Còn thu {formatVnd(o.total-paid)}</strong>
      {paid<o.total&&<details><summary className="cursor-pointer py-3">Ghi nhận đặt cọc hoặc thanh toán</summary>{task("pay","Phương thức và mã chứng từ")}</details>}
      {nextStep[o.status]&&task(nextStep[o.status],o.status==="CONFIRMED"?"Người thực hiện và kế hoạch soạn hàng hoặc gia công":o.status==="IN_PRODUCTION"?"Kết quả kiểm tra chất lượng và phụ kiện":"Người nhận và bằng chứng bàn giao")}
      {!paid&&nextStep[o.status]&&<details><summary className="cursor-pointer py-3 text-red-700">Hủy đơn chưa thu tiền</summary>{task("cancel","Lý do hủy")}</details>}</>}
    </>}
    <h3 className="font-bold">Báo giá</h3>
    {d.quotes.map(x=><div key={x.code} className="border rounded-lg p-3 space-y-2">
     <div>{x.code} · {({SENT:"Đã gửi",DRAFT:"Bản nháp",APPROVED:"Đã duyệt",EXPIRED:"Bản cũ"} as Record<string,string>)[x.status]}</div>
     <strong>{formatVnd(x.total)}</strong>
     <a className="block py-3 text-primary" target="_blank" href={link+"/print?code="+encodeURIComponent(x.code)}>Xem và in / lưu PDF ↗</a>
    </div>)}
    {!o&&!["LOST","WON"].includes(d.status)&&<>
      {q?.status==="DRAFT"&&<button className={btn} onClick={()=>run("sent")}>Xác nhận đã gửi cho khách</button>}
      {q?.status==="SENT"&&task("order","Địa chỉ hoặc điểm nhận hàng")}
      <details open={!q}><summary className="cursor-pointer text-primary py-3">{q?"Lập phiên bản mới":"Lập báo giá"}</summary>
       <form onSubmit={submit("quote")} className="space-y-3">
        {d.customers.length>0&&<label className="block">Hồ sơ trùng số điện thoại<select className={field} required name="customerId" defaultValue=""><option disabled value="">Chọn hồ sơ</option>{d.customers.map(c=><option key={c.id} value={c.id}>{c.name} · {c.code}</option>)}<option value="new">Tạo khách riêng</option></select></label>}
        {lines.map((l,i)=><div key={i} className="space-y-2 bg-slate-50 p-2 rounded-lg">
         {(["name","qty","unitPriceVnd"] as const).map(k=><label key={k} className="block">{k==="name"?"Hạng mục":k==="qty"?"Số lượng":"Đơn giá cuối cùng (đ)"}<input className={field} required type={k==="name"?"text":"number"} min={k==="qty"?1:0} value={l[k]||""} onChange={e=>setLines(lines.map((r,j)=>i===j?{...r,[k]:k==="name"?e.target.value:Number(e.target.value)}:r))}/></label>)}
         {lines.length>1&&<button type="button" className="py-3" onClick={()=>setLines(lines.filter((_,j)=>i!==j))}>Xóa dòng</button>}
        </div>)}
        <button type="button" disabled={lines.length>=30} className="py-3 text-primary" onClick={()=>setLines([...lines,blank])}>+ Thêm hạng mục</button>
        <p className="font-bold">Tổng {formatVnd(lines.reduce((s,l)=>s+l.qty*l.unitPriceVnd,0))}</p>
        <label className="block">Hiệu lực đến hết ngày<input className={field} type="date" name="date" required/></label>
        <label className="block">Thời gian, bảo hành và điều kiện thanh toán<textarea className={field} name="text" defaultValue={q?.notes||""}/></label>
        <button className={btn}>Lưu báo giá</button>
       </form>
      </details>
    </>}
   </section>
  </div>
 </fieldset>
}

function Templates({d}:{d:Detail}){
 const q=d.quotes[0],o=d.order;
 const texts:Record<string,string>={
  "Mô hình STEM":"Anh/chị cần mô hình cho cấp học nào, muốn tự lắp hay nhận sản phẩm hoàn thiện và cần nhận ngày nào ạ?",
  "In 3D":"Anh/chị gửi giúp SM-LAB file STL, OBJ hoặc STEP, số lượng, màu nhựa và ngày cần nhận để bên em kiểm tra nhé.",
  "Tư vấn mô hình":"Anh/chị chia sẻ giúp em ý tưởng, chức năng cần có, ngân sách và thời gian dự kiến để SM-LAB đề xuất phương án phù hợp nhé.",
  "Linh kiện":"Anh/chị gửi giúp em mã linh kiện, thông số và số lượng để SM-LAB kiểm tra tồn kho nhé.",
  "Chăm sóc sau giao hàng":"Anh/chị đã nhận đủ sản phẩm và phụ kiện chưa ạ? Nếu cần hỗ trợ sử dụng, anh/chị nhắn SM-LAB giúp em nhé."
 };
 if(q)texts["Báo giá"]="SM-LAB gửi anh/chị báo giá "+q.code+" với tổng chi phí "+formatVnd(q.total)+". Anh/chị xem file đính kèm và phản hồi giúp em nếu cần điều chỉnh nhé.";
 if(o&&o.status!=="CANCELLED")texts["Đơn hàng"]="Đơn "+o.code+" · "+ORDER_STATUS_LABELS[o.status]+". Đã ghi nhận thanh toán "+formatVnd(summary(d.events).paid)+".";
 const [key,select]=useState("Mô hình STEM");
 const [notice,report]=useState("");
 return <details><summary className="py-3 cursor-pointer text-primary">Mẫu tin nhắn Zalo và Facebook</summary>
 <select aria-label="Mẫu tin nhắn" className={field} value={key} onChange={e=>{select(e.target.value);report("")}}>{Object.keys(texts).map(k=><option key={k}>{k}</option>)}</select>
 <p className="py-2 select-all">{texts[key]}</p>
 <button type="button" className={btn} onClick={async()=>{try{await navigator.clipboard.writeText(texts[key]);report("Đã sao chép")}catch{report("Chọn nội dung ở trên để sao chép thủ công.")}}}>Sao chép</button> {notice}
 </details>
}
