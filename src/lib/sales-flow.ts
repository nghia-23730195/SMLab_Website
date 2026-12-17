import {z} from "zod";

export const stages:Record<string,string>={NEW:"Mới nhận",CONTACTED:"Đang tư vấn",QUALIFIED:"Đã xác định nhu cầu",QUOTED:"Đã báo giá",WON:"Đã chốt",LOST:"Đã dừng"};
export const actions:Record<string,string>={note:"Trao đổi",remind:"Hẹn liên hệ",done:"Đã liên hệ",quote:"Lập báo giá",sent:"Đã gửi báo giá",order:"Khách đồng ý",pay:"Ghi nhận tiền",start:"Bắt đầu thực hiện",qc:"Đã kiểm tra đạt",deliver:"Đã bàn giao",cancel:"Hủy đơn"};
export const nextStep:Record<string,string>={CONFIRMED:"start",IN_PRODUCTION:"qc",READY_TO_SHIP:"deliver"};
export const orderStage:Record<string,string>={start:"IN_PRODUCTION",qc:"READY_TO_SHIP",deliver:"DELIVERED",cancel:"CANCELLED"};
const line=z.object({name:z.string().trim().min(1).max(180),qty:z.number().int().min(1).max(9999),unitPriceVnd:z.number().int().min(0).max(1e10)});
export const operation=z.object({
  id:z.string().min(1),version:z.string().datetime(),action:z.enum(["note","remind","done","quote","sent","order","pay","start","qc","deliver","cancel"]),
  text:z.string().trim().max(2000).default(""),date:z.string().date().optional(),
  time:z.string().datetime({offset:true}).optional(),amount:z.number().int().positive().safe().optional(),
  lines:z.array(line).min(1).max(30).optional(),customerId:z.string().max(100).optional()
});
export type Line=z.infer<typeof line>;
export function quoteLines(lines:Line[]){
  const items=lines.map((l,i)=>({...l,sku:"CRM-"+(i+1),lineTotalVnd:l.qty*l.unitPriceVnd}));
  const total=items.reduce((sum,l)=>sum+l.lineTotalVnd,0);
  if(!Number.isSafeInteger(total)||total<=0) throw new Error("Tổng báo giá phải lớn hơn 0 và nằm trong giới hạn cho phép.");
  return {items,total};
}
export type Entry={action:string;text:string;at:string;actor:string;time?:string;amount?:number};
export function summary(events:Entry[]){
  const last=events.find(e=>["remind","done","cancel"].includes(e.action));
  return {reminder:last?.action==="remind"?last.time:null,paid:events.reduce((s,e)=>s+(e.action==="pay"?e.amount||0:0),0)};
}
export function canAdvance(status:string,action:string,paid:number){
  return nextStep[status]===action || (action==="cancel" && !paid && ["CONFIRMED","IN_PRODUCTION","READY_TO_SHIP"].includes(status));
}
export function vnDate(d:string){
  return new Date(d).toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",dateStyle:"short",timeStyle:"short"});
}
