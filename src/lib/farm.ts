export type Spool={code:string;material:string;color:string;grams:number;perKg:number};
export type Run={job:string;spool:string;reserved:number;rate:number;minutes:number;extra:number;revenue:number;cost:number;reason:string;priority:number};
export type Job={id:string;code:string;partName:string;material:string;printerName:string;operatorName:string;status:string;progressPct:number;estMinutes:number;gramsUsed:number;updatedAt:string};
export const materials=["PLA","PLA+","PETG","ABS","TPU","PA-CF","RESIN_TOUGH"];
export function expense(grams:number,perKg:number,minutes:number,rate:number,extra:number){
 return Math.round(grams*perKg/1000+minutes*rate/60)+extra;
}
export function freeGrams(s:Spool,runs:Run[],except=""){
 return s.grams-runs.reduce((n,r)=>n+(r.spool===s.code&&r.job!==except?r.reserved:0),0);
}
export function machineKey(name:string){return name.trim().replace(/\s+/g," ").toLowerCase()}
export function queue<T extends Pick<Job,'status'|'id'>>(jobs:T[],runs:Run[]){
 const rank=new Map(runs.map(r=>[r.job,r.priority]));
 return jobs.filter(j=>j.status==="QUEUED").sort((a,b)=>(rank.get(b.id)||0)-(rank.get(a.id)||0));
}
