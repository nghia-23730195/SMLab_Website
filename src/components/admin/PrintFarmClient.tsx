"use client";
import React,{useState,useTransition} from "react";
import {useRouter} from "next/navigation";
import {PrintDetails} from "./PrintDetails";
import {formatVnd} from "@/lib/format";
import {queue,freeGrams,machineKey,materials,expense,type Job,type Run,type Spool} from "@/lib/farm";

const field="block w-full min-w-0 mt-1 bg-white rounded-lg px-3 border border-outline min-h-11";
const card="min-w-0 bg-white border border-outline rounded-xl p-4 space-y-3";
const button="min-h-11 bg-primary text-on-primary px-4 rounded-lg font-semibold disabled:opacity-50";
const grid="grid sm:grid-cols-2 gap-3 items-end";
function num(name:string,label:string,value?:number,min=1,max=1000000){
 return <label>{label}<input className={field} type="number" name={name} required min={min} max={max} defaultValue={value}/></label>
}
const money=(key:string,label:string,value?:number)=>num(key,label,value,0,1000000000);
const labels:Record<string,string>={PRINTING:"Đang in",QUEUED:"Hàng đợi",COMPLETED:"Hoàn thành",FAILED:"In lỗi",MAINTENANCE:"Bảo trì"};
export function PrintFarmClient({jobs,spools,runs}:{jobs:Job[];spools:Spool[];runs:Run[]}){
 const router=useRouter();
 const [busy,start]=useTransition();
 const [msg,report]=useState("");
 const [filter,select]=useState("");
 const [query,search]=useState("");
 const waiting=queue(jobs,runs);
 const history=jobs.filter(j=>["COMPLETED","FAILED"].includes(j.status)).reverse();
 const ordered=[...jobs.filter(j=>j.status==="PRINTING"),...waiting,...jobs.filter(j=>j.status==="MAINTENANCE"),...history];
 const machines=Array.from(new Set(jobs.map(j=>j.printerName).filter(n=>!n.startsWith("Chờ "))));
 const types=Array.from(new Set([...materials,...jobs.map(j=>j.material)]));
 const material=<label>Vật liệu<select name="material" className={field}>{types.map(m=><option key={m}>{m}</option>)}</select></label>;
 const closed=runs.filter(r=>r.minutes>0);
 function submit(action:string,j?:Job){
  return (e:React.FormEvent<HTMLFormElement>)=>{
   e.preventDefault();
   const f=e.currentTarget;
   const data:Record<string,unknown>={action,id:j?.id,version:j?.updatedAt};
   for(const [k,v] of new FormData(f))data[k]=["grams","perKg","minutes","rate","extra","revenue","progress","priority"].includes(k)?Number(v):v;
   if(action==="close")data.failed=data.result==="failed";
   report("Đang lưu…");
   start(async()=>{
    try{
     const response=await fetch("/api/print-farm",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
     if(!response.ok)throw Error((await response.json()).error);
     f.reset();report("Đã lưu "+(j?.code||data.code||data.partName));
     select("");router.refresh();
    }catch(err){report(err instanceof Error?err.message:"Không thể lưu.")}
   });
  }
 }
 return <fieldset disabled={busy} className="min-w-0 space-y-4 text-sm [overflow-wrap:anywhere]">
  <p>Nhân viên cập nhật tiến độ tại xưởng. Ưu tiên cao xếp trước, cùng mức ưu tiên theo thứ tự tạo.</p>
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
   {["QUEUED","PRINTING","COMPLETED","FAILED"].map(k=><button key={k} className={card+" text-left "+(filter===k?"ring-2 ring-primary":"")} onClick={()=>select(filter===k?"":k)}>{labels[k]}<strong className="block text-2xl">{jobs.filter(j=>j.status===k).length}</strong></button>)}
  </div>
  <p className="text-slate-600">Đã chốt {closed.length} lệnh · Chi phí {formatVnd(closed.reduce((n,r)=>n+r.cost,0))} · Lãi gộp {formatVnd(closed.reduce((n,r)=>n+r.revenue-r.cost,0))}</p>
  {msg&&<p role="status" className="sticky top-16 z-10 bg-slate-900 text-white p-3 rounded-lg">{msg}</p>}
  <div className="grid lg:grid-cols-2 items-start gap-3">
   <details className={card}><summary className="font-bold cursor-pointer py-2">+ Tạo lệnh in</summary>
    <form className={grid} onSubmit={submit("create")}><label>Tên chi tiết<input className={field} required name="partName" maxLength={120}/></label>{material}
     {num("grams","Dự kiến (g)")}{num("minutes","Thời gian (phút)")}<button className={button}>Tạo lệnh</button></form>
   </details>
   <details className={card}><summary className="font-bold cursor-pointer py-2">Cuộn nhựa ({spools.length}) · Nhập cuộn</summary>
    {spools.map(s=><div key={s.code} className="border-b pb-2"><strong>{s.code} · {s.material} · {s.color}</strong><p>Còn {s.grams} g · Khả dụng {freeGrams(s,runs)} g · {formatVnd(s.perKg)}/kg</p></div>)}
    <form className={grid} onSubmit={submit("spool")}>
     <label>Mã cuộn<input required name="code" className={field}/></label>{material}
     <label>Màu sắc<input required name="color" className={field}/></label>
     {num("grams","Khối lượng còn lại (g)")}{money("perKg","Giá nhập (đ/kg)")}<button className={button}>Nhập cuộn</button>
    </form>
   </details>
  </div>
  <datalist id="machines">{machines.map(m=><option key={m} value={m}/>)}</datalist>
  <input className={field} aria-label="Tìm lệnh" placeholder="Tìm mã, tên chi tiết, máy, vật liệu hoặc kỹ thuật viên" value={query} onChange={e=>search(e.target.value)}/>
  {!jobs.length&&<p>Chưa có lệnh in.</p>}
  {ordered.filter(j=>(!filter||j.status===filter)&&[j.code,j.partName,j.material,j.printerName,j.operatorName].join(" ").toLowerCase().includes(query.toLowerCase())).map(j=>{
   const r=runs.find(x=>x.job===j.id);
   const spool=spools.find(s=>s.code===r?.spool);
   const active=j.status==="PRINTING";
   const pos=waiting.filter(x=>machineKey(x.printerName)===machineKey(j.printerName)).findIndex(x=>x.id===j.id)+1;
   const available=spools.filter(s=>s.material===j.material);
   return <article key={j.id+j.updatedAt} className={card}>
    <div className="flex flex-wrap gap-2 justify-between"><h2 className="text-base font-semibold">{j.code} · {j.partName}</h2><b className="text-primary">{labels[j.status]} {pos&&r?"· Vị trí "+pos:""}</b></div>
    <p>{j.printerName} · {j.operatorName} · {j.material} {spool&&"· "+spool.code+" · "+spool.color} · {j.gramsUsed} g · {r?.minutes||j.estMinutes} phút</p>
    {j.code.startsWith("WEB-")&&<PrintDetails code={j.code}/>}
    {active&&<div><progress className="w-full accent-blue-600" max="100" value={j.progressPct}/>{j.progressPct}%</div>}
    {(j.status==="QUEUED"||(active&&!r))&&<details open={!r}><summary className="py-2 text-primary cursor-pointer">{r?"Sửa phân công":"Phân máy và giữ nhựa"}</summary>
     {!available.length?<p>Nhập cuộn {j.material} trước khi phân công.</p>:
     <form onSubmit={submit("assign",j)} className={grid}>
      <label>Tên máy<input name="machine" list="machines" className={field} required readOnly={active} defaultValue={j.printerName.startsWith("Chờ ")?"":j.printerName}/></label>
      <label>Kỹ thuật viên<input className={field} name="operator" required defaultValue={j.operatorName==="Chưa phân công"?"":j.operatorName}/></label>
      <label>Cuộn nhựa<select name="spool" className={field} defaultValue={r?.spool||""} required><option value="">Chọn cuộn</option>{available.map(s=><option key={s.code} value={s.code}>{s.code} · {s.color} · {freeGrams(s,runs,j.id)} g</option>)}</select></label>
      <label>Ưu tiên<select className={field} name="priority" defaultValue={r?.priority||0}><option value="0">Thường</option><option value="1">Cao</option><option value="2">Gấp</option></select></label>
      {num("grams","Giữ nhựa (g)",j.gramsUsed)}{num("minutes","Dự kiến (phút)",j.estMinutes)}{money("rate","Chi phí máy gồm điện (đ/giờ)",r?.rate)}
      <button className={button}>Lưu phân công</button>
     </form>}
    </details>}
    {pos>0&&r&&spool&&<><p>Chi phí dự kiến {formatVnd(expense(j.gramsUsed,spool.perKg,j.estMinutes,r.rate,0))}</p>
     <div className="flex gap-3"><form onSubmit={submit("start",j)}><button className={button} disabled={pos!==1}>Bắt đầu in</button></form>
     <form onSubmit={submit("release",j)}><button className="min-h-11 px-3 border rounded-lg">Bỏ phân công</button></form></div></>}
    {active&&r&&<>
      <form className={grid} onSubmit={submit("progress",j)}>{num("progress","Tiến độ (%)",j.progressPct,0,99)}<button className={button}>Cập nhật tiến độ</button></form>
      <details><summary className="text-primary py-3 cursor-pointer">Chốt lệnh hoặc ghi nhận in lỗi</summary>
       <form onSubmit={submit("close",j)} className={grid}>
        <label>Kết quả<select className={field} name="result"><option value="ok">Hoàn thành</option><option value="failed">In lỗi · doanh thu 0 đ</option></select></label>
        {num("grams","Nhựa thực dùng (g)",undefined,0)}{num("minutes","Thời gian thực tế (phút)")}{money("extra","Nhân công, hậu xử lý và phí khác (đ)",0)}{money("revenue","Giá bán của lệnh (đ)",0)}
        <label>Ghi chú hoặc lý do lỗi<input name="reason" className={field} maxLength={500}/></label>
        <button className={button}>Xác nhận chốt và trừ nhựa</button>
       </form>
      </details>
    </>}
    {r&&r.minutes>0&&<p>Chi phí {formatVnd(r.cost)} · Doanh thu {formatVnd(r.revenue)} · <strong>Lãi gộp {formatVnd(r.revenue-r.cost)}</strong> {r.reason}</p>}
   </article>
  })}
 </fieldset>
}
