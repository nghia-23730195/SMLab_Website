import { requireModule } from "@/lib/require-module";
import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate, formatVndCompact } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import { InviteControls } from "@/components/PortalActions";
import { getSession } from "@/lib/auth";
import { portalReady } from "@/lib/portal";

export const dynamic = "force-dynamic";

export default async function Customer360Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireModule("m03:read");
  const { id } = await params;
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      contracts: true,
      projects: true,
      quotations: true,
      assets: true,
    },
  });
  if (!customer) notFound();
  const admin=(await getSession())?.roleCode==="SUPER_ADMIN"
  await portalReady()
  const [linked]=admin?await prisma.$queryRaw<{email:string}[]>`SELECT email FROM PortalAccount WHERE customerId=${id}`:[]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/admin/crm" className="text-label-md text-primary hover:underline">
            ← Quay lại Danh sách CRM (M03)
          </Link>
          <h1 className="font-headline text-headline-md text-on-surface mt-1">
            Hồ sơ Khách hàng 360° — {customer.name}
          </h1>
          <p className="font-mono text-mono-sm text-on-surface-muted mt-0.5">
            {customer.code} · MST: {customer.taxCode || "—"} · Hạng {customer.tier}
          </p>
        </div>
        <StatusBadge status={customer.status} />
      </div>
      {admin&&<InviteControls id={id} email={linked?.email}/>}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-surface border border-outline rounded-md p-4">
          <span className="text-label-md text-on-surface-muted">Tổng doanh số tích lũy</span>
          <p className="font-headline text-headline-sm text-primary tabular-nums mt-1">
            {formatVndCompact(customer.totalRevenue)}
          </p>
        </div>
        <div className="bg-surface border border-outline rounded-md p-4">
          <span className="text-label-md text-on-surface-muted">Hợp đồng</span>
          <p className="font-headline text-headline-sm tabular-nums mt-1">{customer.contracts.length}</p>
        </div>
        <div className="bg-surface border border-outline rounded-md p-4">
          <span className="text-label-md text-on-surface-muted">Dự án triển khai</span>
          <p className="font-headline text-headline-sm tabular-nums mt-1">{customer.projects.length}</p>
        </div>
        <div className="bg-surface border border-outline rounded-md p-4">
          <span className="text-label-md text-on-surface-muted">Thiết bị bảo hành / thuê</span>
          <p className="font-headline text-headline-sm tabular-nums mt-1">{customer.assets.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface border border-outline rounded-md p-5 flex flex-col gap-3">
          <h2 className="font-title text-title-md text-on-surface border-b border-outline pb-2">
            Thông tin Liên hệ &amp; Ghi chú
          </h2>
          <p className="text-body-sm"><strong>Người đại diện:</strong> {customer.contactName}</p>
          <p className="text-body-sm"><strong>Email:</strong> {customer.contactEmail}</p>
          <p className="text-body-sm"><strong>Điện thoại:</strong> {customer.contactPhone}</p>
          <p className="text-body-sm"><strong>Địa chỉ:</strong> {customer.address}, {customer.city}</p>
          <p className="text-body-sm text-on-surface-subtle bg-surface-canvas p-3 rounded border border-outline">
            {customer.notes || "Chưa có ghi chú."}
          </p>
        </div>

        <div className="bg-surface border border-outline rounded-md p-5 flex flex-col gap-3">
          <h2 className="font-title text-title-md text-on-surface border-b border-outline pb-2">
            Hợp đồng &amp; Dự án Liên quan
          </h2>
          {customer.contracts.length === 0 && customer.projects.length === 0 ? (
            <p className="text-body-sm text-on-surface-muted">Chưa có hợp đồng hoặc dự án nào.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {customer.contracts.map((ct) => (
                <div key={ct.id} className="p-3 rounded border border-outline bg-surface-canvas flex items-center justify-between">
                  <div>
                    <span className="font-mono text-mono-sm text-primary">{ct.code}</span>
                    <p className="text-body-sm font-medium">{ct.title}</p>
                    <p className="text-label-sm text-on-surface-muted">
                      Ký ngày {formatDate(ct.signedDate)} · Giá trị {formatVndCompact(ct.valueVnd)}
                    </p>
                  </div>
                  <StatusBadge status={ct.status} />
                </div>
              ))}
              {customer.projects.map((pr) => (
                <Link key={pr.id} href={`/admin/projects/${pr.id}`} className="p-3 rounded border border-outline hover:border-primary flex items-center justify-between">
                  <div>
                    <span className="font-mono text-mono-sm text-primary">{pr.code}</span>
                    <p className="text-body-sm font-medium">{pr.name}</p>
                  </div>
                  <span className="font-mono text-mono-sm">{pr.progressPct}%</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
