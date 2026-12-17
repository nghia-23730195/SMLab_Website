export type Material={sku:string;name:string;unit:string;quantity:number;unitCostVnd:number};
export type Need={sku:string;qty:number;unit:string};
export function planStock(needs:Need[],stock:Material[]){
  const bySku=new Map(stock.map(m=>[m.sku,m]));
  const totals=new Map<string,Need>();
  for(const row of needs){
    const m=bySku.get(row.sku);
    const convert=row.unit==="kg"&&m?.unit==="g";
    const unit=convert?"g":row.unit;
    const key=JSON.stringify([row.sku,unit]);
    const qty=(totals.get(key)?.qty||0)+row.qty*(convert?1000:1);
    totals.set(key,{sku:row.sku,unit,qty});
  }
  return Array.from(totals.values()).map(row=>{
    const m=bySku.get(row.sku);
    const error=!m?"Chưa có mã trong kho":m.unit!==row.unit?"Đơn vị kho là "+m.unit:
      !Number.isInteger(row.qty)||row.qty<1||row.qty>2147483647?"Cần quy đổi sang đơn vị nguyên":
      m.quantity<row.qty?"Thiếu "+(row.qty-m.quantity)+" "+row.unit:"";
    return {...row,name:m?.name||row.sku,available:m?.quantity??0,cost:(m?.unitCostVnd||0)*row.qty,error};
  });
}
export type Ticket={code:string;issued:boolean;at:string;actor:string;note:string;bom:string;rows:ReturnType<typeof planStock>};
