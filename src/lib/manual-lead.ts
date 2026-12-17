import {z} from "zod";
import {vietnamPhone} from "./vietnam-phone";

export const channels=["ZALO","FACEBOOK","HOTLINE","WALK_IN","REFERRAL","EVENT","EMAIL"] as const;
export const needs={STEM_MODEL:"Mô hình STEM",PRINT_3D:"In 3D",MODEL_ADVICE:"Tư vấn mô hình",COMPONENT:"Linh kiện",PRODUCT:"Thiết bị / KIT",SOLUTION:"Phòng Lab STEM",SERVICE:"Dịch vụ khác",CUSTOM_RD:"Thiết kế R&D",UNSURE:"Chưa xác định"};

export function validProfile(source:string, link:string){
  try {
    const u=new URL(link);
    const domains=source==="ZALO"?["zalo.me"]:source==="FACEBOOK"?["facebook.com","messenger.com","m.me"]:[];
    return u.protocol==="https:" && !u.username && !u.password && !u.port &&
      domains.some(d=>u.hostname===d || u.hostname.endsWith("."+d));
  } catch { return false; }
}

const short=z.string().trim().max(150,"Nhập tối đa 150 ký tự.").default("");
export const manualLead=z.object({
  source:z.enum(channels),
  interestType:z.nativeEnum(Object.fromEntries(Object.keys(needs).map(k=>[k,k])) as Record<string,string>),
  contactName:short,organization:short,account:short,assignedToId:short,budgetRange:short,
  profile:z.string().trim().max(500,"Liên kết quá dài.").default(""),
  phone:z.string().trim().pipe(z.union([z.literal(""),vietnamPhone])).default(""),
  message:z.string().trim().min(1,"Nhập nội dung khách cần.").max(5000,"Nội dung tối đa 5.000 ký tự."),
  due:z.string().date("Ngày cần nhận không hợp lệ.").or(z.literal("")).default("")
}).superRefine((v,ctx)=>{
  const social=["ZALO","FACEBOOK"].includes(v.source);
  const issue=(field:string,message:string)=>ctx.addIssue({code:"custom",path:[field],message});
  if(!v.contactName && !(social && v.account)) issue("contactName","Nhập tên khách hoặc tên tài khoản mạng xã hội.");
  if(!v.phone && !(social && (v.account || v.profile))) issue("phone",social?"Nhập số điện thoại, tên tài khoản hoặc liên kết để liên hệ lại.":"Nhập số điện thoại.");
  if(v.profile && !validProfile(v.source,v.profile)) issue("profile","Dùng liên kết HTTPS của đúng kênh Zalo hoặc Facebook.");
});
