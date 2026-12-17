import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {prisma} from "./prisma";
import {getSiteSettings} from "./site-settings";
import {PAYMENT_METHODS, SHIPPING_METHODS} from "./shop";
import {reviewRow, saleSummary} from "./business-review";

async function photo(url:string|null) {
  if(!url || !/^\/(images|stem|uploads)\/[\w./-]+\.(png|jpe?g|webp|avif)$/i.test(url) || url.includes("..")) return ["",""];
  try {
    const data = await readFile("public"+url);
    if(data.length) return [url,createHash("sha256").update(data).digest("hex")];
  } catch { /* Show missing files in the checklist. */ }
  return ["",""];
}

export async function businessRows(){
  const [s, products, projects] = await Promise.all([
    getSiteSettings(),
    prisma.product.findMany({where:{status:"PUBLISHED"},orderBy:{sku:"asc"}}),
    prisma.cmsArticle.findMany({where:{type:"CASE_STUDY"},orderBy:{slug:"asc"}})
  ]);
  const cms="/admin/cms";
  const rows = [
    reviewRow("contact","Liên hệ và địa điểm",[s.companyName,s.hotline,s.email,s.supportEmail,s.workingHours,s.officeAddress,s.workshopAddress],cms),
    reviewRow("legal","Đăng ký doanh nghiệp",s.registration ? Object.entries(s.registration).map(([k,v])=>k+" · "+v) : [""],cms),
    reviewRow("policy","Bảo hành, giao nhận và thanh toán",[s.warrantyPolicySummary,...Object.values(SHIPPING_METHODS),...Object.values(PAYMENT_METHODS)],cms)
  ];
  for(const p of products){
    let terms:Record<string,unknown> = {};
    try { terms = JSON.parse(p.fulfillmentJson) ?? {}; } catch { /* missing terms */ }
    const [image,hash] = await photo(p.imageUrl);
    rows.push(reviewRow("product:"+p.id,p.sku+" · "+p.name,[
      saleSummary(p),p.summary,image ? "Ảnh chính" : "",
      typeof terms.leadTime==="string" && terms.leadTime.trim() ? "Giao hàng · "+terms.leadTime : "",
      typeof terms.warrantyScope==="string" && terms.warrantyScope.trim() ? "Bảo hành · "+(terms.warrantyMonths ? terms.warrantyMonths+" tháng · ":"")+terms.warrantyScope : ""
    ],"/admin/pim",image,hash));
  }
  for(const p of projects){
    const [image,hash] = await photo(p.imageUrl);
    rows.push(reviewRow("project:"+p.id,"Dự án · "+p.title,[p.summary,image?"Ảnh dự án":""],cms,image,hash));
  }
  return rows;
}

export async function flaggedCodes(){
  const [customers,orders,leads,parts,products]=await Promise.all([
    prisma.customer.findMany({where:{code:{in:["KH-2026-001","KH-2026-002","KH-2026-003","KH-2026-004","KH-2026-005"]}},select:{code:true}}),
    prisma.salesOrder.findMany({where:{code:{in:["DH-2026-104","DH-2026-105"]}},select:{code:true}}),
    prisma.lead.findMany({where:{code:{in:["LD-2026-014","LD-2026-015","LD-2026-016"]}},select:{code:true}}),
    prisma.inventoryItem.findMany({where:{category:"COMPONENT"},select:{sku:true}}),
    prisma.product.findMany({where:{status:"PUBLISHED"},select:{sku:true}})
  ]);
  const published=new Set(products.map(p=>p.sku));
  return {samples:[...customers,...orders,...leads].map(x=>x.code),parts:parts.filter(x=>!published.has(x.sku)).map(x=>x.sku)};
}
