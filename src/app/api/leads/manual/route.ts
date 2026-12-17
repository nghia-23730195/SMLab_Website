import {getSession} from "@/lib/auth";
import {canWrite} from "@/lib/staff-guard";
import {prisma} from "@/lib/prisma";
import {allocateNextLeadCode} from "@/lib/lead-code";
import {calculateResponseDeadline} from "@/lib/business-hours";
import {manualLead} from "@/lib/manual-lead";

export async function POST(req:Request){
  const user=await getSession();
  if(!user || !await canWrite(user,"m04:write",req))
    return Response.json({error:"Bạn không có quyền tạo yêu cầu."},{status:403});
  const parsed=manualLead.safeParse(await req.json().catch(()=>null));
  if(!parsed.success) return Response.json({error:parsed.error.issues[0].message},{status:400});
  const v=parsed.data;
  const assignedToId=v.assignedToId||user.id;
  if(!await prisma.user.count({where:{id:assignedToId,status:"ACTIVE",role:{code:{in:["SALES","SUPER_ADMIN"]}}}}))
    return Response.json({error:"Chọn nhân viên kinh doanh đang hoạt động."},{status:400});
  const now=new Date();
  const message=v.message+(v.due?"\nNgày khách cần · "+v.due.split("-").reverse().join("/"):"");
  const code=await allocateNextLeadCode();
  const result=await prisma.$transaction(async tx=>{
    const identity=v.phone?{phone:v.phone}:v.profile?{source:v.source,landingPath:v.profile}:null;
    if(identity){
      const old=await tx.lead.findFirst({where:{...identity,message,interestType:v.interestType,
        createdAt:{gte:new Date(now.getTime()-86400000)}},select:{code:true}});
      if(old) return {code:old.code,duplicate:true};
    }
    await tx.lead.create({data:{
      code,source:v.source,sourceDetail:v.account,landingPath:v.profile||null,
      contactName:v.contactName||v.account,organization:v.organization,phone:v.phone,email:"",
      message,interestType:v.interestType,budgetRange:v.budgetRange||null,assignedToId,
      responseDeadlineAt:calculateResponseDeadline(now,"MEDIUM")
    }});
    await tx.auditLog.create({data:{userId:user.id,actorName:user.name,action:"CREATE_MANUAL_LEAD",
      module:"M04",targetId:code,detail:"Tiếp nhận "+v.source+" · "+v.interestType}});
    return {code,duplicate:false};
  });
  return Response.json(result);
}
