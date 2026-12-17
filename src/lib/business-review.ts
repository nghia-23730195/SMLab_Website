import { createHash } from "node:crypto";
import { isPurchasable, isShopCategory } from "./shop";

export function saleSummary(p: {category:string;priceVnd:number;stockQty:number;status:string}) {
  if (isPurchasable(p)) return "Mua trực tiếp · " + p.priceVnd.toLocaleString("vi-VN") + " ₫ · Tồn " + p.stockQty;
  return isShopCategory(p.category) ? "Báo giá theo yêu cầu · Chưa niêm yết giá" : "Báo giá theo yêu cầu";
}

export function reviewRow(key:string, title:string, fields:string[], href:string, image="", checksum="") {
  const missing = fields.some(value => !value.trim()) || (!!image && !checksum);
  const fingerprint = createHash("sha256").update(JSON.stringify([key,title,fields,image,checksum])).digest("hex");
  return {key,title,fields,href,image,missing,fingerprint};
}

export function reviewState(row:ReturnType<typeof reviewRow>, detail?:string): "pending"|"missing"|"changed"|"confirmed" {
  if(row.missing) return "missing";
  if(!detail) return "pending";
  try {
    const last = JSON.parse(detail);
    if(last.confirmed === true && typeof last.source === "string" && last.source.trim().length >= 3)
      return last.fingerprint === row.fingerprint ? "confirmed" : "changed";
  } catch { /* An unreadable entry cannot establish approval. */ }
  return "pending";
}
