import {randomUUID} from "node:crypto";
import {z} from "zod";
import {getSession} from "@/lib/auth";
import {canWrite} from "@/lib/staff-guard";
import {prisma} from "@/lib/prisma";
import {prepareFarm} from "@/lib/farm-store";
import {expense,freeGrams,machineKey,queue,type Run,type Spool} from "@/lib/farm";

const label=z.string().trim().min(1).max(120);
const amount=z.number().int().min(0).max(1000000000);
const qty=z.number().int().min(1).max(1000000);
const key={id:label,version:z.string().datetime()};
const input=z.discriminatedUnion("action",[
 z.object({action:z.literal("spool"),code:label,color:label,material:label,grams:qty,perKg:amount}),
 z.object({action:z.literal("create"),partName:label,material:label,grams:qty,minutes:qty}),
 z.object({action:z.literal("assign"),...key,spool:label,machine:label,operator:label,rate:amount,grams:qty,minutes:qty,priority:z.number().int().min(0).max(2)}),
 z.object({action:z.literal("start"),...key}),
 z.object({action:z.literal("release"),...key}),
 z.object({action:z.literal("progress"),...key,progress:z.number().int().min(0).max(99)}),
 z.object({action:z.literal("close"),...key,failed:z.boolean(),reason:z.string().trim().max(500),grams:amount,minutes:qty,extra:amount,revenue:amount})
]);
class Blocked extends Error{}
function check(value:unknown,msg:string):asserts value{if(!value)throw new Blocked(msg)}
export async function POST(req:Request){
 const user=await getSession();
 if(!user||!await canWrite(user,"m19:write",req))return Response.json({error:"Cần quyền kỹ thuật xưởng in."},{status:403});
 const parsed=input.safeParse(await req.json().catch(()=>null));
 if(!parsed.success)return Response.json({error:"Kiểm tra các trường và số nguyên theo đơn vị ghi trên phiếu."},{status:400});
 const v=parsed.data;
 try{
  await prepareFarm();
  await prisma.$transaction(async tx=>{
   const audit=(targetId:string)=>tx.auditLog.create({data:{module:"M19",actorName:user.name,userId:user.id,targetId,action:"FARM_"+v.action.toUpperCase(),detail:JSON.stringify(v)}});
   if(v.action==="spool"){
    const code=v.code.toUpperCase();
    const n=await tx.$executeRaw`INSERT OR IGNORE INTO FarmSpool(code,material,color,grams,perKg) VALUES(${code},${v.material},${v.color},${v.grams},${v.perKg})`;
    check(n,"Mã cuộn đã tồn tại.");await audit(code);return;
   }
   if(v.action==="create"){
    const code="3D-"+randomUUID().slice(0,8).toUpperCase();
    await tx.printJob.create({data:{code,partName:v.partName,material:v.material,printerName:"Chờ phân máy",printerModel:"",operatorName:user.name,estMinutes:v.minutes,gramsUsed:v.grams}});
    await audit(code);return;
   }
   const changed=await tx.printJob.updateMany({where:{id:v.id,updatedAt:new Date(v.version),status:{in:["PRINTING","QUEUED"]}},data:{updatedAt:new Date()}});
   check(changed.count,"Lệnh đã thay đổi. Tải lại trước khi thao tác.");
   const j=await tx.printJob.findUniqueOrThrow({where:{id:v.id}});
   const runs=await tx.$queryRaw<Run[]>`SELECT * FROM FarmRun`;
   const run=runs.find(r=>r.job===j.id);
   const update=(data:import("@prisma/client").Prisma.PrintJobUpdateInput)=>tx.printJob.update({where:{id:j.id},data});
   if(v.action==="release"){
    check(run&&j.status==="QUEUED","Chỉ bỏ phân công lệnh đang chờ.");
    await tx.$executeRaw`DELETE FROM FarmRun WHERE job=${j.id}`;
    await update({printerName:"Chờ phân máy",operatorName:"Chưa phân công"});
   }else if(v.action==="assign"){
    check(j.status==="QUEUED"||(!run&&machineKey(j.printerName)===machineKey(v.machine)),"Không đổi máy đang in.");
    const [s]=await tx.$queryRaw<Spool[]>`SELECT * FROM FarmSpool WHERE code=${v.spool}`;
    check(s&&s.material===j.material,"Vật liệu không khớp.");
    if(j.status==="PRINTING"){
      const others=await tx.printJob.count({where:{status:"PRINTING",id:{in:runs.filter(r=>r.spool===s.code).map(r=>r.job)}}});
      check(!others,"Cuộn đang dùng trên máy khác.");
    }
    check(freeGrams(s,runs,j.id)>=v.grams,"Cuộn không đủ nhựa khả dụng.");
    await tx.$executeRaw`INSERT OR REPLACE INTO FarmRun(job,spool,reserved,rate,priority) VALUES(${j.id},${s.code},${v.grams},${v.rate},${v.priority})`;
    await update({printerName:v.machine,operatorName:v.operator,gramsUsed:v.grams,estMinutes:v.minutes});
   }else{
    check(run,"Cần chọn cuộn nhựa trước.");
    if(v.action==="start"){
     check(j.status==="QUEUED","Lệnh không ở hàng chờ.");
     const all=await tx.printJob.findMany({where:{status:{in:["QUEUED","PRINTING","MAINTENANCE"]}},orderBy:[{createdAt:"asc"},{id:"asc"}]});
     const same=all.filter(x=>machineKey(x.printerName)===machineKey(j.printerName));
     check(!same.some(x=>x.status!=="QUEUED"),"Máy đang bận hoặc bảo trì.");
     check(queue(same,runs)[0]?.id===j.id,"Còn lệnh đứng trước trên máy này.");
     check(!all.some(x=>x.status==="PRINTING"&&runs.some(r=>r.job===x.id&&r.spool===run.spool)),"Cuộn đang dùng trên máy khác.");
     await update({status:"PRINTING",progressPct:0});
    }else{
     check(j.status==="PRINTING","Chỉ cập nhật lệnh đang in.");
     if(v.action==="progress")await update({progressPct:v.progress});
     else{
      check(v.failed?v.reason.length>0:v.grams>0,"Ghi lý do lỗi hoặc khối lượng đã dùng.");
      const [s]=await tx.$queryRaw<Spool[]>`SELECT * FROM FarmSpool WHERE code=${run.spool}`;
      check(s&&freeGrams(s,runs,j.id)>=v.grams,"Không đủ nhựa sau khi trừ phần giữ cho lệnh khác.");
      const cost=expense(v.grams,s.perKg,v.minutes,run.rate,v.extra);
      await tx.$executeRaw`UPDATE FarmSpool SET grams=grams-${v.grams} WHERE code=${s.code}`;
      await tx.$executeRaw`UPDATE FarmRun SET reserved=0, minutes=${v.minutes},extra=${v.extra},revenue=${v.failed?0:v.revenue},cost=${cost},reason=${v.reason} WHERE job=${j.id}`;
      await update({status:v.failed?"FAILED":"COMPLETED",progressPct:v.failed?j.progressPct:100,gramsUsed:v.grams});
     }
    }
   }
   await audit(j.code);
  });
  return Response.json({ok:true});
 }catch(e){if(!(e instanceof Blocked))console.error("Print farm transaction",e);return Response.json({error:e instanceof Blocked?e.message:"Chưa lưu lệnh. Kiểm tra lại dữ liệu."},{status:409});}
}
