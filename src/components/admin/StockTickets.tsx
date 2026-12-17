"use client";
import {useState} from "react";
import {planStock,type Need,type Material,type Ticket} from "@/lib/stock-ticket";
import {formatVnd} from "@/lib/format";
import {vnDate} from "@/lib/sales-flow";

type Data={stock:Material[];parts:{bomCode:string;componentSku:string;unit:string;qtyPerUnit:number}[];
 orders:{code:string;version:string;issued:boolean;label:string}[];logs:Ticket[]};
const field="block w-full min-w-0 min-h-11 bg-white border border-outline rounded-lg px-3";
const panel="min-w-0 rounded-xl border border-outline bg-white p-4 space-y-4";
export default function StockTickets({stock,parts,orders,logs}:Data){
 const [code,choose]=useState("");
 const [bom,select]=useState("");
 const [count,setCount]=useState(1);
 const [lines,edit]=useState<Need[]>([]);
 const [busy,wait]=useState(false);
 const [message,report]=useState("");
 const order=orders.find(o=>o.code===code);
 const needs=bom?parts.filter(p=>p.bomCode===bom).map(p=>({sku:p.componentSku,unit:p.unit,qty:p.qtyPerUnit*count})):lines;
 const previous=logs.find(l=>l.code===code&&l.issued);
 const rows=order?.issued?previous?.rows||[]:planStock(needs,stock);
 const valid=rows.length>0 && !rows.some(r=>r.error);
 async function save(e:React.FormEvent<HTMLFormElement>){
   e.preventDefault();
   if(!order||busy||!valid)return;
   const note=new FormData(e.currentTarget).get("note");
   wait(true);
   try{
     const res=await fetch("/api/inventory/issue",{method:"POST",headers:{"Content-Type":"application/json"},
       body:JSON.stringify({code,version:order.version,issued:!order.issued,needs,bom,count,note})});
     if(!res.ok)throw Error((await res.json()).error);
     location.reload();
   }catch(err){report(err instanceof Error?err.message:"Chưa lưu phiếu.");wait(false);}
 }
 return <div className="space-y-4 text-sm [overflow-wrap:anywhere]">
  <a className="text-primary" href="/admin/inventory">← Tồn kho</a>
  <h1 className="text-2xl font-bold">Xuất vật tư theo đơn tư vấn</h1>
  <form onSubmit={save} className={panel}>
    <label className="block">Đơn đang thực hiện<select className={field} value={code} onChange={e=>{choose(e.target.value);select("");edit([]);report("");setCount(1)}}>
      <option value="">{orders.length?"Chọn mã đơn":"Chưa có đơn cần xử lý"}</option>
      {orders.map(o=><option key={o.code} value={o.code}>{o.code} · {o.issued?"Đã xuất":"Chưa xuất"} · {o.label}</option>)}
    </select></label>
    {order&&<div key={order.code} className="space-y-4">
      <p className="font-semibold">{order.label}</p>
      {order.issued?<p>Chỉ hoàn toàn bộ phiếu sau khi đã nhận lại đủ vật tư nguyên vẹn. Không hoàn các vật tư đã tiêu hao.</p>:<>
      <label className="block">Cách lấy vật tư<select className={field} value={bom} onChange={e=>{select(e.target.value);setCount(1)}}>
       <option value="">Chọn từng mã trong kho</option>{Array.from(new Set(parts.map(p=>p.bomCode))).map(b=><option key={b} value={b}>Định mức · {b}</option>)}
      </select></label>
      {bom?<label className="block">Số bộ sản xuất<input type="number" className={field} min={1} max={9999} required value={count||""} onChange={e=>setCount(Number(e.target.value))}/></label>:
      <><select aria-label="Thêm vật tư" value="" className={field} onChange={e=>{
       const m=stock.find(r=>r.sku===e.target.value);
       if(m)edit([...lines,{sku:m.sku,unit:m.unit,qty:1}]);
      }}><option value="">+ Thêm vật tư</option>{stock.map(m=><option key={m.sku} value={m.sku} disabled={lines.some(r=>r.sku===m.sku)}>{m.sku} · {m.name}</option>)}</select>
      {lines.map((l,i)=><div key={l.sku} className="flex gap-2 items-center"><label className="flex-1 min-w-0">{l.sku} · {l.unit}<input className={field} type="number" min="1" required value={l.qty||""} onChange={e=>edit(lines.map((r,j)=>i===j?{...r,qty:Number(e.target.value)}:r))}/></label>
       <button type="button" className="text-red-700 p-3" onClick={()=>edit(lines.filter((_,n)=>n!==i))}>Bỏ</button></div>)}</>}
      </>}
      {rows.map(r=><div key={r.sku+r.unit} className="border-t pt-2"><b>{r.name} · {r.qty} {r.unit}</b>
       {!order.issued&&<p>Tồn {r.available} · {r.error?<strong className="text-red-700">{r.error}</strong>:"Còn sau xuất "+(r.available-r.qty)}</p>}</div>)}
      {valid&&<strong className="block">Giá vốn vật tư · {formatVnd(rows.reduce((s,r)=>s+r.cost,0))}</strong>}
      <label className="block">{order.issued?"Lý do hoàn và người giao lại":"Người nhận và mục đích sử dụng"}<input name="note" className={field} required maxLength={500}/></label>
      <p role="alert" className="text-red-700">{message}</p>
      <button disabled={!valid||busy} className="min-h-11 bg-primary rounded-lg text-white px-4 disabled:opacity-40">{order.issued?"Xác nhận hoàn toàn bộ":"Xác nhận xuất kho"}</button>
    </div>}
  </form>
  <section className={panel}><h2 className="font-bold text-lg">Nhật ký xuất và hoàn</h2>
   {!logs.length&&<p>Chưa có phiếu.</p>}
   {logs.map((l,i)=><details key={i}><summary className="cursor-pointer py-3">{l.issued?"Xuất":"Hoàn"} · {l.code} · {vnDate(l.at)} · {l.actor}</summary>
   <p>{l.note} · {l.bom}</p>{l.rows.map(r=><p key={r.sku}>{r.sku} · {r.qty} {r.unit} · {formatVnd(r.cost)}</p>)}</details>)}
  </section>
 </div>
}
