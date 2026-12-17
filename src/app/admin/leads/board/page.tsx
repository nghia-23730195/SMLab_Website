import {redirect} from "next/navigation";
import {requireModule} from "@/lib/require-module";
import {prisma} from "@/lib/prisma";
import {history} from "@/lib/sales-history";
import {summary} from "@/lib/sales-flow";
import {SalesBoard} from "@/components/admin/SalesBoard";

export const dynamic="force-dynamic";
export default async function Board({searchParams}:{searchParams:Promise<{code?:string}>}){
  const user=await requireModule("m04:write");
  if(!["SALES","SUPER_ADMIN"].includes(user.roleCode))redirect("/admin");
  await requireModule("m08:read");
  await requireModule("m10:read");
  const {code}=await searchParams;
  const [leads,logs,orders]=await Promise.all([
    prisma.lead.findMany({orderBy:{updatedAt:"desc"},select:{id:true,code:true,status:true,contactName:true,source:true,phone:true,
      interestType:true,assignedTo:{select:{name:true}},updatedAt:true,sourceDetail:true,landingPath:true,customerId:true,message:true,budgetRange:true}}),
    prisma.auditLog.findMany({where:{action:"SALES_FLOW"},orderBy:[{createdAt:"desc"},{id:"desc"}],select:{detail:true,createdAt:true,actorName:true,targetId:true}}),
    prisma.salesOrder.findMany({where:{channel:"CRM"},select:{stockApplied:true,code:true,totalVnd:true,status:true,deliveryDate:true,shippingAddress:true}})
  ]);
  const groups=new Map<string,typeof logs>();
  for(const log of logs){
    if(!log.targetId)continue;
    if(!groups.has(log.targetId))groups.set(log.targetId,[]);
    groups.get(log.targetId)!.push(log);
  }
  const byOrder=new Map(orders.map(o=>[o.code.slice(3),o]));
  const rows=leads.map(l=>{
    const o=byOrder.get(l.code);
    const {reminder,paid}=summary(history(groups.get(l.code)||[]));
    return {id:l.id,code:l.code,status:l.status,name:l.contactName,owner:l.assignedTo?.name,source:l.source,need:l.interestType,
      reminder,paid,order:o?.status,balance:o && o.status!=="CANCELLED"?Number(o.totalVnd)-paid:0,phone:l.phone};
  });
  const l=leads.find(x=>x.code===code);
  const o=l && byOrder.get(l.code);
  const quotes=l?await prisma.quotation.findMany({where:{code:{startsWith:"BG-"+l.code+"-V"}},orderBy:{createdAt:"desc"}}):[];
  const customers=l?.phone && !l.customerId?await prisma.customer.findMany({where:{contactPhone:l.phone,status:{not:"INACTIVE"}},select:{id:true,name:true,code:true}}):[];
  return <SalesBoard rows={rows} initialTime={Date.now()} detail={l?{
    id:l.id,version:l.updatedAt.toISOString(),code:l.code,name:l.contactName,phone:l.phone,source:l.source,profile:l.landingPath,
    account:l.sourceDetail,message:l.message,budget:l.budgetRange,status:l.status,customers,
    events:history(groups.get(l.code)||[]),
    quotes:quotes.map(q=>({code:q.code,total:Number(q.totalVnd),date:q.validUntil.toISOString(),status:q.status,notes:q.notes,lines:JSON.parse(q.itemsJson)})),
    order:o?{issued:o.stockApplied,code:o.code,total:Number(o.totalVnd),date:o.deliveryDate.toISOString(),address:o.shippingAddress,status:o.status}:null
  }:null}/>;
}
