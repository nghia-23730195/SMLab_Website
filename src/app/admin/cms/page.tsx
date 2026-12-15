import {RegistrationForm} from "@/components/admin/RegistrationForm"
import Link from "next/link";
import { StemAccess } from "@/components/admin/StemAccess";
import { getSession } from "@/lib/auth";
import React from "react";
import { prisma, serializeData } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/site-settings";
import { CmsClient } from "@/components/admin/CmsClient";

export const dynamic = "force-dynamic";

export default async function AdminCmsPage() {
  const canIssue = (await getSession())?.roleCode === "SUPER_ADMIN";
  const customers = canIssue ? await prisma.customer.findMany({select:{id:true,name:true,code:true},orderBy:{name:"asc"}}) : [];
  const [articles, settings] = await Promise.all([
    prisma.cmsArticle.findMany({ orderBy: { publishedAt: "desc" } }),
    getSiteSettings(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M32 · WEBSITE CONTENT MANAGEMENT (CMS)</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Quản trị Nội dung, Hồ sơ Dự án &amp; Thông tin Công bố (
          <code className="font-mono text-mono-md text-primary">smlabvn.com</code>)
        </h1>
      </div>
      {canIssue && <Link href="/admin/cms/website" className="w-fit rounded bg-primary text-on-primary px-5 py-3">Chỉnh sửa trang chủ, menu và chân trang →</Link>}
      {canIssue && <Link className="w-fit rounded bg-primary px-5 py-3 text-on-primary" href="/admin/cms/de-tai">Quản lý đề tài KHKT &amp; STTTND →</Link>}
      {canIssue && <RegistrationForm initial={settings.registration} />}
      {canIssue && <StemAccess customers={customers} />}
      <CmsClient
        initialArticles={serializeData(articles)}
        initialSettings={serializeData(await prisma.siteSetting.findUnique({where:{id:"default"}}) ?? settings)}
      />
    </div>
  );
}
