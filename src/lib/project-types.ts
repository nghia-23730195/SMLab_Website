import type { StemProject } from "./stem-projects"

export const levels=["Tiểu học","THCS","THPT","Cao đẳng / Đại học"]
export const difficulties=["Cơ bản","Trung bình","Nâng cao"]
export type Part={name:string;qty:number;price:number}
export type Topic=StemProject & {
  days?:number; purposes?:string[];
  year:string; difficulty:string; parts:Part[]; improvement:string;
  status:"DRAFT"|"PUBLISHED"|"ARCHIVED"; example:boolean
}
export const purposes=["KHKT","STTTND","Thực hành STEM","Đồ án"]
const sampleDays:Record<string,number>={"KHKT-01":2,"KHKT-02":7,"KHKT-03":10,"STTTND-01":4,"STTTND-02":14,"STTTND-03":21}
export const duration=(p:Topic)=>p.days??sampleDays[p.code]
export const uses=(p:Topic)=>[p.kind,...(p.purposes??(sampleDays[p.code]?["Thực hành STEM",...(["KHKT-02","STTTND-02","STTTND-03"].includes(p.code)?["Đồ án"]:[])]:[]))]
export type Asset={id:string;code:string;name:string;type:string;paid:number;size:number}
export const total=(p:Topic)=>p.parts.reduce((sum,row)=>sum+row.qty*row.price,0)
export const money=(v:number)=>v.toLocaleString("vi-VN")+" đ"
export const detailUrl=(code:string)=>"/tai-nguyen/de-tai/"+code
export function matches(p:Topic,field:string,year:string,difficulty:string,budget:string){
  return (!field||p.field===field)&&(!year||p.year===year)&&(!difficulty||p.difficulty===difficulty)
    &&(!budget||total(p)<=Number(budget))
}
export function related(p:Topic,all:Topic[]){
  const score=(q:Topic)=>Number(p.field===q.field)*4+Number(p.level===q.level)*2+Number(p.kind===q.kind)+Number(p.difficulty===q.difficulty)
  return all.filter(q=>q.code!==p.code&&q.status==="PUBLISHED").sort((a,b)=>score(b)-score(a)).slice(0,3)
}
