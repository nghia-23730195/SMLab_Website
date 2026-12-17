import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {getSession} from "@/lib/auth";
import {canWrite} from "@/lib/staff-guard";
import {planStock,type Ticket} from "@/lib/stock-ticket";

const input=z.object({
  code:z.string().min(1),version:z.string().datetime(),issued:z.boolean(),
  note:z.string().trim().min(1).max(500),bom:z.string().max(120).default(""),
  count:z.number().int().positive().max(9999).default(1),
  needs:z.array(z.object({sku:z.string().min(1),qty:z.number().positive(),unit:z.string().min(1)})).max(200).default([])
});
class Blocked extends Error {}
export async function POST(req:Request){
 const user=await getSession();
 if(!user||!await canWrite(user,"m11:write",req))return Response.json({error:"Cần quyền xuất kho."},{status:403});
 const result=input.safeParse(await req.json().catch(()=>null));
 if(!result.success)return Response.json({error:"Kiểm tra số lượng và ghi chú phiếu."},{status:400});
 const v=result.data;
 try{
  await prisma.$transaction(async tx=>{
    const lock=await tx.salesOrder.updateMany({where:{channel:"CRM",code:v.code,stockApplied:!v.issued,
      updatedAt:new Date(v.version),status:{in:["CONFIRMED","IN_PRODUCTION","READY_TO_SHIP"]}},data:{stockApplied:v.issued}});
    if(!lock.count)throw new Blocked("Đơn đã thay đổi hoặc phiếu đã xử lý. Tải lại trang.");
    let rows:Ticket["rows"],bom=v.bom;
    if(v.issued){
      if(!v.needs.length)throw new Blocked("Chọn ít nhất một vật tư.");
      const stock=await tx.inventoryItem.findMany({where:{sku:{in:v.needs.map(x=>x.sku)}}});
      rows=planStock(v.needs,stock);
      if(bom){
        const parts=await tx.bomItem.findMany({where:{bomCode:bom},orderBy:{id:"asc"}});
        const expected=planStock(parts.map(p=>({sku:p.componentSku,unit:p.unit,qty:p.qtyPerUnit*v.count})),stock);
        if(JSON.stringify(expected)!==JSON.stringify(rows))throw new Blocked("Định mức đã thay đổi. Tải lại trang.");
        bom+=" × "+v.count;
      }
      if(rows.some(r=>r.error))throw new Blocked("Không đủ vật tư hoặc sai đơn vị. Kiểm tra lại tồn kho.");
    }else{
      const log=await tx.auditLog.findFirst({where:{action:"CRM_ISSUE",targetId:v.code},orderBy:[{createdAt:"desc"},{id:"desc"}]});
      if(!log)throw new Blocked("Không tìm thấy phiếu xuất gốc.");
      const original:Ticket=JSON.parse(log.detail);
      rows=original.rows;bom=original.bom;
    }
    for(const row of rows){
      const changed=await tx.inventoryItem.updateMany({where:{sku:row.sku,unit:row.unit,
        quantity:v.issued?{gte:row.qty}:{lte:2147483647-row.qty}},data:{quantity:{increment:v.issued?-row.qty:row.qty}}});
      if(changed.count!==1)throw new Blocked("Cần kiểm tra số lượng hoặc đơn vị của "+row.sku);
    }
    const ticket:Ticket={code:v.code,issued:v.issued,at:new Date().toISOString(),actor:user.name,note:v.note,bom,rows};
    await tx.auditLog.create({data:{module:"M11",userId:user.id,actorName:user.name,action:v.issued?"CRM_ISSUE":"CRM_RETURN",targetId:v.code,detail:JSON.stringify(ticket)}});
  });
  return Response.json({ok:true});
 }catch(e){return Response.json({error:e instanceof Blocked?e.message:"Chưa lưu phiếu. Tải lại và kiểm tra kho."},{status:409});}
}
