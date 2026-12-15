import {z} from "zod"

export const materials={"Bìa mô hình":45000,"Gỗ MDF":85000,"Mica":125000,"Nhựa in 3D":180000}
export const boards={"Không dùng":0,"Arduino Uno":180000,"ESP32":150000,"Raspberry Pi":1800000}
export const extras={"Cảm biến ánh sáng":25000,"Cảm biến độ ẩm đất":45000,"Cảm biến khoảng cách":55000,"Động cơ servo":75000,"Động cơ giảm tốc và mạch điều khiển":145000,"Màn hình":95000}
export const services={"Thiết kế":350000,"Lập trình":450000,"Lắp ráp":150000}
export const stages=["Đã tiếp nhận","Đang khảo sát","Đã báo giá","Đang thiết kế","Đang chế tạo","Kiểm tra","Đã bàn giao","Tạm dừng","Đã hủy"]
const option=<T extends Record<string,number>>(rates:T)=>z.custom<keyof T & string>(v=>typeof v==="string"&&Object.hasOwn(rates,v))
const dimension=z.number().min(1).max(200)
export const modelSchema=z.object({
  title:z.string().trim().min(2).max(180),description:z.string().trim().min(5).max(3000),
  length:dimension,width:dimension,height:dimension,quantity:z.number().int().min(1).max(100),
  material:option(materials),board:option(boards),
  extras:z.array(option(extras)).max(6),services:z.array(option(services)).max(3)
}).refine(v=>new Set(v.extras).size===v.extras.length&&new Set(v.services).size===v.services.length)
export type ModelInput=z.infer<typeof modelSchema>
export function estimate(v:ModelInput){
  const rows:{label:string;price:number;qty:number;sum:number}[]=[]
  function add(label:string,price:number,qty=v.quantity){rows.push({label,price,qty,sum:price*qty})}
  const area=2*(v.length*v.width+v.width*v.height+v.length*v.height)
  add(v.material,Math.ceil(materials[v.material]*Math.max(1,area/5000)/1000)*1000)
  if(v.board!=="Không dùng")add(v.board,boards[v.board])
  for(const k of v.extras)add(k,extras[k])
  for(const k of v.services)add(k,services[k],k==="Lắp ráp"?v.quantity:1)
  return {rows,total:rows.reduce((sum,row)=>sum+row.sum,0)}
}
export const currency=(n:number)=>n.toLocaleString("vi-VN")+" đ"
export const quoteUrl=(title:string)=>"/bao-gia-mo-hinh?ten="+encodeURIComponent(title.slice(0,180))
