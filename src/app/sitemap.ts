import {topics} from "@/lib/project-store"
import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

const STATIC_PAGES: {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}[] = [
  { path: "", changeFrequency: "weekly", priority: 1.0 },
  { path: "/san-pham", changeFrequency: "weekly", priority: 0.95 },
  { path: "/linh-kien", changeFrequency: "daily", priority: 0.95 },
  { path: "/tu-van-mo-hinh", changeFrequency: "monthly", priority: 0.9 },
  { path: "/giai-phap", changeFrequency: "weekly", priority: 0.9 },
  { path: "/giai-phap/truong-hoc", changeFrequency: "weekly", priority: 0.88 },
  { path: "/giai-phap/doanh-nghiep", changeFrequency: "weekly", priority: 0.88 },
  { path: "/giai-phap/khach-dat-gia-cong", changeFrequency: "weekly", priority: 0.88 },
  { path: "/dich-vu", changeFrequency: "weekly", priority: 0.9 },
  { path: "/in-3d", changeFrequency: "weekly", priority: 0.95 },
  { path: "/lien-he", changeFrequency: "monthly", priority: 0.85 },
  { path: "/gioi-thieu", changeFrequency: "monthly", priority: 0.75 },
  { path: "/tai-nguyen", changeFrequency: "weekly", priority: 0.75 },
  { path: "/bao-hanh", changeFrequency: "monthly", priority: 0.65 },
  { path: "/chinh-sach-du-lieu", changeFrequency: "yearly", priority: 0.45 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, articles, siteSetting] = await Promise.all([
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.cmsArticle.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, type: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.siteSetting.findUnique({
      where: { id: "default" },
      select: { updatedAt: true },
    }),
  ]);

  const defaultLastMod = siteSetting?.updatedAt || new Date();

  return [
    ...(await topics()).map(t=>({url:siteUrl+"/tai-nguyen/de-tai/"+t.code})),
    ...["dat-lich","du-an-ban-giao","tro-ly-stem","showroom","bao-gia-mo-hinh","tai-nguyen/tim-y-tuong"].map(path=>({url:siteUrl+"/"+path})),
    ...STATIC_PAGES.map((item) => ({
      url: `${siteUrl}${item.path}`,
      lastModified: defaultLastMod,
      changeFrequency: item.changeFrequency,
      priority: item.priority,
    })),
    ...products.map((p) => ({
      url: `${siteUrl}/san-pham/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...products.flatMap((p) => [
      {
        url: `${siteUrl}/tai-lieu-san-pham/${p.slug}?doc=datasheet`,
        lastModified: p.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      },
      {
        url: `${siteUrl}/tai-lieu-san-pham/${p.slug}?doc=manual`,
        lastModified: p.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      },
    ]),
    ...articles
      .filter((a) => a.type === "SOLUTION" || a.type === "SERVICE")
      .map((a) => ({
        url: `${siteUrl}/giai-phap/${a.slug}`,
        lastModified: a.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.85,
      })),
    ...articles.map((a) => ({
      url: `${siteUrl}/bai-viet/${a.slug}`,
      lastModified: a.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
