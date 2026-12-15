import {z} from "zod";

const required=z.string().trim().min(1,"Vui lòng nhập đủ thông tin đăng ký.").max(250,"Thông tin quá dài.");
const addressPart=required.refine(s=>!/(?:^|[\s,])(?:(?:quận|huyện|thị xã)(?:\s|$)|[qh]\.)/iu.test(s),
  "Địa chỉ trụ sở không ghi cấp quận, huyện.");
export const registrationSchema=z.object({
  legalName:required,
  taxId:required.regex(/^\d{10}(?:-\d{3})?$/,"Mã số thuế gồm 10 chữ số, có thể kèm dấu gạch ngang và 3 chữ số."),
  issuer:required,
  street:addressPart.refine(s=>/\d/.test(s),"Nhập số nhà và tên đường của trụ sở."),
  ward:addressPart.refine(s=>/^(phường|xã|đặc khu)\s+\S/i.test(s),"Ghi rõ phường, xã hoặc đặc khu hiện hành."),
  city:addressPart,
});
export type Registration=z.infer<typeof registrationSchema>;
export function registeredAddress(data:Registration){
  return [data.street,data.ward,data.city].join(", ");
}

