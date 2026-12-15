import type {Registration} from "./company-registration";
import type { CmsArticle, Product, SiteSetting } from "@prisma/client";
import { siteUrl } from "./seo";
import { CATEGORY_LABELS } from "./format";
import { vietnamPhone } from "./vietnam-phone";

const absolute = (path: string) => new URL(path, siteUrl).href;
const organizationId = absolute("/#organization");
const officeId = absolute("/#office");

function images(...values: unknown[]) {
  const result = new Set<string>();
  for (const value of values) {
    if (typeof value !== "string" || !value.trim()) continue;
    try {
      const url = new URL(value, siteUrl);
      if (["https:", "http:"].includes(url.protocol)) result.add(url.href);
    } catch { /* Skip malformed CMS image references. */ }
  }
  return result.size ? [...result] : undefined;
}

function hours(text: string) {
  const range = text.match(/^Thứ\s*([2-7])\s*[-–—]\s*Thứ\s*([2-7])\s*[·,:]?\s*([01]\d|2[0-3]):([0-5]\d)\s*[-–—]\s*([01]\d|2[0-3]):([0-5]\d)\s*(?:\(.*\))?$/i);
  if (!range || +range[1] > +range[2]) return undefined;
  const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  return {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: days.slice(+range[1]-2, +range[2]-1),
    opens: range[3]+":"+range[4], closes: range[5]+":"+range[6],
  };
}

type Company = Pick<SiteSetting, "companyName"|"officeAddress"|"workingHours"|"hotline"|"email"> & {registration?:Registration|null};
export function businessNodes(company: Company) {
  const legal = company.registration;
  const phone = vietnamPhone.safeParse(company.hotline);
  const lines = company.officeAddress.replace(/\s*\([^)]*\)\s*$/, "").split(",").map(s=>s.trim()).filter(Boolean);
  const city = lines.length > 1 ? lines.pop()?.replace(/^(TP\.?|Thành phố)\s+/i, "") : undefined;
  const contact = {
    url: absolute("/"),
    name: company.companyName,
    telephone: phone.success ? "+84" + phone.data.slice(1) : undefined,
    email: company.email || undefined,
    address: {
      "@type": "PostalAddress", streetAddress: lines.join(", ") || undefined,
      addressLocality: city, addressCountry: "VN",
    },
  };
  const openingHoursSpecification = hours(company.workingHours.trim());
  return [
    { "@type": "Organization", "@id": organizationId, ...contact,
      ...(legal ? {
        legalName: legal.legalName, taxID: legal.taxId,
        address: {"@type":"PostalAddress",streetAddress:legal.street,addressLocality:legal.ward,addressRegion:legal.city,addressCountry:"VN"},
      } : {}),
      alternateName: "SM-LAB", logo: absolute("/icon.png"), location: {"@id": officeId} },
    { "@type": "LocalBusiness", "@id": officeId, ...contact,
      parentOrganization: {"@id": organizationId}, image: absolute("/opengraph-image.png"),
      description: company.officeAddress, openingHoursSpecification,
      openingHours: openingHoursSpecification ? undefined : company.workingHours || undefined },
  ] as const;
}

export type Crumb = [name:string, path:string];
export function breadcrumbs(...trail:Crumb[]) {
  const items:Crumb[] = [["Trang chủ","/"],...trail];
  return {
    "@type":"BreadcrumbList",
    itemListElement:items.map(([name,path],index)=>({
      "@type":"ListItem",position:index+1,name,item:absolute(path),
    })),
  };
}

type CatalogItem = Pick<Product,"name"|"slug"|"category"|"imageUrl"|"sku"|"summary">;
export function productNodes(product:CatalogItem, gallery:{url:string}[]) {
  const path = "/san-pham/"+product.slug;
  return [
    {
      "@type":"Product","@id":absolute(path+"#product"),url:absolute(path),
      name:product.name,sku:product.sku,description:product.summary,
      category:CATEGORY_LABELS[product.category] || product.category,
      image:images(product.imageUrl,...gallery.map(slide=>slide?.url)),
    },
    breadcrumbs(["Sản phẩm & Thiết bị","/san-pham"],[product.name,path]),
  ];
}

type Article = Pick<CmsArticle,"slug"|"title"|"summary"|"authorName"|"publishedAt"|"updatedAt"|"category"|"imageUrl">;
export function articleNode(article:Article) {
  const url = absolute("/bai-viet/"+article.slug);
  return {
    "@type":"Article","@id":url+"#article",url,mainEntityOfPage:url,
    headline:article.title,description:article.summary,articleSection:article.category,
    inLanguage:"vi-VN",image:images(article.imageUrl),
    datePublished:article.publishedAt.toISOString(),dateModified:article.updatedAt.toISOString(),
    author:{"@type":/^(Ban biên tập|SM-LAB|Nhóm |Đội ngũ )/i.test(article.authorName)?"Organization":"Person",name:article.authorName},
    publisher:{"@type":"Organization","@id":organizationId,name:"SM-LAB",url:absolute("/"),logo:absolute("/icon.png")},
  };
}

export function structuredJson(nodes:readonly object[]) {
  return JSON.stringify({"@context":"https://schema.org","@graph":nodes}).replace(/</g,"\\u003c");
}

