export const channels=["Điện thoại","Trực tuyến","Tại văn phòng"] as const
export const bookingLabels={PENDING:"Chờ xác nhận",CONFIRMED:"Đã xác nhận",CANCELLED:"Đã hủy",DONE:"Đã tư vấn"}
export type Booking={code:string;slot:string;channel:string;state:keyof typeof bookingLabels}
export function vietnamDate(now=new Date()){
  return new Date(now.getTime()+7*3600000).toISOString().slice(0,10)
}
export function slots(day:string,now=new Date()){
  if(!/^\d{4}-\d\d-\d\d$/.test(day))return []
  const d=new Date(day+"T00:00:00Z")
  if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==day||d.getUTCDay()===0)return []
  return Array.from({length:18},(_,i)=>day+"T"+String(8+Math.floor(i/2)).padStart(2,"0")+":"+(i%2?"30":"00"))
    .filter(slot=>{const t=Date.parse(slot+":00+07:00")-now.getTime();return t>0&&t<=90*86400000})
}
export function slotLabel(slot:string){
 return slot.slice(0,10).split("-").reverse().join("/")+" · "+slot.slice(11)+" (giờ Việt Nam)"
}
