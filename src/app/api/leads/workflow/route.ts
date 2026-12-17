import {getSession} from "@/lib/auth";
import {canWrite} from "@/lib/staff-guard";
import {prisma} from "@/lib/prisma";
import {operation,quoteLines,summary,canAdvance,orderStage} from "@/lib/sales-flow";
import {history} from "@/lib/sales-history";

class Conflict extends Error {}
function check(value:unknown,message:string):asserts value {
  if(!value) throw new Conflict(message);
}
export async function POST(req:Request){
  const user=await getSession();
  const denied=()=>Response.json({error:"Không có quyền thực hiện."},{status:403});
  if(!user||!["SALES","SUPER_ADMIN"].includes(user.roleCode)||!await canWrite(user,"m04:write",req))return denied();
  const input=operation.safeParse(await req.json().catch(()=>null));
  if(!input.success)return Response.json({error:"Kiểm tra nội dung, số tiền, ngày và các dòng báo giá."},{status:400});
  const v=input.data,a=v.action;
  if(["order","sent","quote"].includes(a)&&!await canWrite(user,"m08:write",req))return denied();
  if(["order","pay","start","qc","deliver","cancel"].includes(a)&&!await canWrite(user,"m10:write",req))return denied();
  try{
    await prisma.$transaction(async tx=>{
      const now=new Date();
      const stamp=await tx.lead.updateMany({where:{id:v.id,updatedAt:new Date(v.version)},data:{updatedAt:now}});
      check(stamp.count===1,"Hồ sơ đã thay đổi. Tải lại trước khi thao tác.");
      const l=await tx.lead.findUniqueOrThrow({where:{id:v.id}});
      const prefix="BG-"+l.code+"-V";
      const orderCode="DH-"+l.code;
      const order=await tx.salesOrder.findUnique({where:{code:orderCode}});
      const logs=await tx.auditLog.findMany({where:{action:"SALES_FLOW",targetId:l.code},orderBy:[{createdAt:"desc"},{id:"desc"}]});
      const {paid,reminder}=summary(history(logs));
      let text=v.text;
      if(a==="note"||a==="remind"||a==="done"){
        check(text,"Nhập nội dung trao đổi hoặc việc cần làm.");
        if(a==="remind") check(v.time && Date.parse(v.time)>now.getTime(),"Chọn thời gian hẹn trong tương lai.");
        if(a==="done") check(reminder,"Không có lịch hẹn đang chờ.");
      }else if(["quote","order","sent"].includes(a)){
        check(!order && !["WON","LOST"].includes(l.status),"Yêu cầu đã kết thúc.");
        const quotes=await tx.quotation.findMany({where:{code:{startsWith:prefix}},orderBy:{createdAt:"desc"}});
        const q=quotes[0];
        const until=new Date(v.date+"T23:59:59.999+07:00");
        if(a==="quote"){
          check(v.lines && until>=now,"Kiểm tra ngày hiệu lực và các hạng mục.");
          const {items,total}=quoteLines(v.lines);
          let customerId=l.customerId;
          if(!customerId && v.customerId && v.customerId!=="new"){
            const c=await tx.customer.findUnique({where:{id:v.customerId}});
            check(c && l.phone && c.contactPhone===l.phone,"Số liên hệ của khách hàng không khớp.");
            customerId=c.id;
          }
          if(!customerId){
            const c=await tx.customer.create({data:{code:"KH-"+l.code,name:l.organization||l.contactName,
              contactName:l.contactName,contactPhone:l.phone,contactEmail:l.email,type:"INDIVIDUAL",city:"",status:"PROSPECT"}});
            customerId=c.id;
          }
          if(q)await tx.quotation.update({where:{id:q.id},data:{status:"EXPIRED"}});
          const code=prefix+(quotes.length+1);
          await tx.quotation.create({data:{code,title:items[0].name,customerId,subtotalVnd:total,totalVnd:total,taxPct:0,
            itemsJson:JSON.stringify(items),notes:text,validUntil:until}});
          await tx.lead.update({where:{id:l.id},data:{customerId,status:"QUALIFIED",qualifiedAt:l.qualifiedAt||now}});
          text=code+" · "+total.toLocaleString("vi-VN")+" đ";
        }else{
          check(q && q.validUntil>=now && q.customerId===l.customerId,"Cần lập báo giá còn hiệu lực.");
          if(a==="sent"){
            check(q.status==="DRAFT","Báo giá đã được xử lý.");
            await tx.quotation.update({where:{id:q.id},data:{status:"SENT"}});
            await tx.lead.update({where:{id:l.id},data:{status:"QUOTED",firstRespondedAt:l.firstRespondedAt||now}});
            text=q.code;
          }else{
            check(q.status==="SENT" && until>=now && text,"Cần xác nhận khách đã đồng ý, địa điểm và ngày giao.");
            await tx.quotation.update({where:{id:q.id},data:{status:"APPROVED"}});
            await tx.customer.update({where:{id:q.customerId},data:{status:"ACTIVE"}});
            await tx.salesOrder.create({data:{code:orderCode,customerId:q.customerId,channel:"CRM",status:"CONFIRMED",
              subtotalVnd:q.totalVnd,totalVnd:q.totalVnd,itemsJson:q.itemsJson,contactName:l.contactName,contactPhone:l.phone,
              contactEmail:l.email,shippingAddress:text,deliveryDate:new Date(v.date+"T12:00:00+07:00"),note:q.code}});
            await tx.lead.update({where:{id:l.id},data:{status:"WON"}});
            text=orderCode+" · "+text;
          }
        }
      }else{
        check(order && text,"Cần nhập thông tin xác nhận.");
        if(a==="pay"){
          check(order.status!=="CANCELLED" && v.amount && v.amount<=Number(order.totalVnd)-paid,"Số tiền vượt dư nợ hoặc đơn đã hủy.");
          await tx.salesOrder.update({where:{id:order.id},data:{paymentStatus:paid+v.amount===Number(order.totalVnd)?"PAID":"PARTIAL"}});
        }else{
          check(a!=="cancel" || !order.stockApplied,"Đã xuất vật tư. Liên hệ kho để đối chiếu và hoàn trước khi hủy.");
          check(canAdvance(order.status,a,paid),"Sai thứ tự hoặc cần đối soát tiền đã thu trước khi hủy.");
          await tx.salesOrder.update({where:{id:order.id},data:{status:orderStage[a]}});
        }
      }
      const notificationId="followup-"+l.id;
      if(a==="remind"){
        const schedule={type:"FOLLOW_UP",recipientId:l.assignedToId||user.id,leadCode:l.code,
          title:"Đến hẹn chăm sóc · "+l.code,body:"Mở hồ sơ để xem nội dung và ghi kết quả.",
          targetHref:"/admin/leads/board?code="+encodeURIComponent(l.code),createdAt:new Date(v.time!),isRead:false,readAt:null};
        await tx.notification.upsert({where:{id:notificationId},create:{id:notificationId,...schedule},update:schedule});
      }else if(a==="done"||a==="cancel"){
        await tx.notification.updateMany({where:{id:notificationId},data:{readAt:now,isRead:true,createdAt:now,title:"Đã đóng lịch · "+l.code}});
      }
      await tx.auditLog.create({data:{action:"SALES_FLOW",module:"M04",targetId:l.code,userId:user.id,actorName:user.name,
        detail:JSON.stringify({action:a,text,time:a==="remind"?v.time:undefined,amount:a==="pay"?v.amount:undefined})}});
    });
    return Response.json({ok:true});
  }catch(e){
    if(e instanceof Conflict)return Response.json({error:e.message},{status:409});
    return Response.json({error:"Không thể lưu. Kiểm tra tổng tiền và tải lại hồ sơ."},{status:400});
  }
}
