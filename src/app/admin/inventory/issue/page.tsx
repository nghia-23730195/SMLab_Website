import {requireModule} from "@/lib/require-module";
import {prisma} from "@/lib/prisma";
import StockTickets from "@/components/admin/StockTickets";

export default async function Page(){
 await requireModule("m11:write");
 const [orders,stock,parts,logs]=await Promise.all([
  prisma.salesOrder.findMany({where:{channel:"CRM",status:{in:["CONFIRMED","IN_PRODUCTION","READY_TO_SHIP"]}},select:{code:true,updatedAt:true,stockApplied:true,itemsJson:true},orderBy:{deliveryDate:"asc"}}),
  prisma.inventoryItem.findMany({select:{sku:true,name:true,quantity:true,unit:true,unitCostVnd:true},orderBy:{sku:"asc"}}),
  prisma.bomItem.findMany({select:{bomCode:true,componentSku:true,unit:true,qtyPerUnit:true},orderBy:{id:"asc"}}),
  prisma.auditLog.findMany({where:{action:{in:["CRM_ISSUE","CRM_RETURN"]}},select:{detail:true},orderBy:[{createdAt:"desc"},{id:"desc"}]})
 ]);
 return <StockTickets stock={stock} parts={parts} logs={logs.map(x=>JSON.parse(x.detail))} orders={orders.map(o=>({
  code:o.code,version:o.updatedAt.toISOString(),issued:o.stockApplied,
  label:JSON.parse(o.itemsJson).map((i:{name:string;qty:number})=>i.qty+" × "+i.name).join(", ")
 }))}/>;
}
