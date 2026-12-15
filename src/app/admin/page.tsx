import {getSession} from "@/lib/auth"
import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate, formatVndCompact } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function ExecutiveDashboardPage() {
  const session=await getSession()
  const [
    leads,
    allLeadsStats,
    projects,
    contracts,
    inventory,
    printJobs,
    financials,
    auditLogs,
  ] = await Promise.all([
    prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.lead.findMany({
      select: { status: true, createdAt: true, firstRespondedAt: true },
    }),
    prisma.project.findMany({ include: { customer: true }, orderBy: { updatedAt: "desc" } }),
    prisma.contract.findMany(),
    prisma.inventoryItem.findMany(),
    prisma.printJob.findMany(),
    prisma.financialRecord.findMany(),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  const qualifiedLeadsCount = allLeadsStats.filter((l) =>
    ["QUALIFIED", "QUOTED", "WON"].includes(l.status)
  ).length;
  const qualifiedLeadRatePct =
    allLeadsStats.length > 0
      ? ((qualifiedLeadsCount / allLeadsStats.length) * 100).toFixed(1)
      : "0.0";
  const respondedDurations = allLeadsStats
    .filter((l) => l.firstRespondedAt)
    .map((l) =>
      Math.max(0, (l.firstRespondedAt!.getTime() - l.createdAt.getTime()) / 3600000)
    );
  const avgResponseHours =
    respondedDurations.length > 0
      ? (respondedDurations.reduce((s, h) => s + h, 0) / respondedDurations.length).toFixed(1)
      : null;

  const totalContractValue = contracts.reduce((s, c) => s + Number(c.valueVnd), 0);
  const totalRevenuePaid = financials
    .filter((f) => f.type === "REVENUE" && f.status === "PAID")
    .reduce((s, f) => s + Number(f.amountVnd), 0);
  const lowStockCount = inventory.filter((i) => i.quantity < i.minQty).length;
  const activePrintJobs = printJobs.filter((j) => j.status === "PRINTING").length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-mono-sm text-primary">M01 · EXECUTIVE DASHBOARD</span>
          <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
            Tổng quan Điều hành Doanh nghiệp
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/pim" className="px-3 py-2 rounded bg-primary text-on-primary text-label-md">Quản lý sản phẩm</Link>
          {session?.roleCode==="SUPER_ADMIN"&&<Link className="rounded border border-outline px-3 py-2" href="/admin/marketing">Marketing và lịch tư vấn</Link>}
          <Link href="/admin/cms" className="px-3 py-2 rounded border border-outline text-label-md">Nội dung website</Link>
          <Link
            href="/admin/leads"
            className="px-3.5 py-2 rounded border border-outline bg-surface text-on-surface hover:bg-surface-subtle text-label-md font-medium"
          >
            Xem Lead mới ({leads.filter((l) => l.status === "NEW").length})
          </Link>
          <Link
            href="/admin/projects"
            className="px-3.5 py-2 rounded bg-primary text-on-primary hover:bg-primary-deep text-label-md font-medium"
          >
            Quản lý Dự án (M05)
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-surface border border-outline rounded-md p-5 flex flex-col gap-1">
          <span className="text-label-md text-on-surface-muted">Tổng giá trị Hợp đồng (M09)</span>
          <p className="font-headline text-headline-md text-primary tabular-nums">
            {formatVndCompact(totalContractValue)}
          </p>
          <span className="text-body-sm text-success">
            Đã thực thu: {formatVndCompact(totalRevenuePaid)}
          </span>
        </div>

        <div className="bg-surface border border-outline rounded-md p-5 flex flex-col gap-1">
          <span className="text-label-md text-on-surface-muted">Dự án đang triển khai (M05)</span>
          <p className="font-headline text-headline-md text-on-surface tabular-nums">
            {projects.length} dự án
          </p>
          <span className="text-body-sm text-warning">
            {projects.filter((p) => p.status === "AT_RISK").length} dự án cần lưu ý tiến độ
          </span>
        </div>

        <div className="bg-surface border border-outline rounded-md p-5 flex flex-col gap-1">
          <span className="text-label-md text-on-surface-muted">Trạm In 3D Công nghiệp (M19)</span>
          <p className="font-headline text-headline-md text-on-surface tabular-nums">
            {activePrintJobs} / {printJobs.length} lệnh
          </p>
          <span className="text-body-sm text-info">Đang in trực tiếp tại xưởng</span>
        </div>

        <div className="bg-surface border border-outline rounded-md p-5 flex flex-col gap-1">
          <span className="text-label-md text-on-surface-muted">Cảnh báo Tồn kho (M11)</span>
          <p className="font-headline text-headline-md text-error tabular-nums">
            {lowStockCount} mã vật tư
          </p>
          <Link href="/admin/inventory" className="text-body-sm text-primary hover:underline">
            Kiểm tra định mức kho →
          </Link>
        </div>

        <div className="bg-surface border border-outline rounded-md p-5 flex flex-col gap-1 sm:col-span-2 xl:col-span-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-label-md text-on-surface-muted">
                Hiệu quả Chuyển đổi &amp; Phản hồi Lead (M04)
              </span>
              <p className="font-title text-title-md text-on-surface mt-0.5">
                Tỷ lệ Lead đủ điều kiện:{" "}
                <strong className="text-success font-mono">{qualifiedLeadRatePct}%</strong> (
                {qualifiedLeadsCount}/{allLeadsStats.length} Lead) · Thời gian phản hồi TB:{" "}
                <strong className="text-primary font-mono">
                  {avgResponseHours ? `${avgResponseHours} giờ` : "Đang cập nhật"}
                </strong>
              </p>
            </div>
            <Link href="/admin/leads" className="text-body-sm text-primary font-semibold hover:underline">
              Xem phễu chuyển đổi &amp; nguồn Lead →
            </Link>
          </div>
        </div>
      </div>

      {/* Projects & Recent Leads */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-surface border border-outline rounded-md overflow-hidden">
          <div className="px-5 py-4 border-b border-outline flex items-center justify-between">
            <h2 className="font-title text-title-md text-on-surface">
              Tiến độ Dự án Trọng điểm (M05)
            </h2>
            <Link href="/admin/projects" className="text-label-md text-primary hover:underline">
              Tất cả →
            </Link>
          </div>
          <div className="divide-y divide-outline">
            {projects.map((p) => (
              <Link
                key={p.id}
                href={`/admin/projects/${p.id}`}
                className="p-5 flex flex-col gap-2.5 hover:bg-surface-canvas transition-colors block"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-mono-sm text-primary">{p.code}</span>
                    <h3 className="font-title text-title-sm text-on-surface">{p.name}</h3>
                    <p className="text-label-md text-on-surface-muted">{p.customer.name}</p>
                  </div>
                  <StatusBadge status={p.status} />
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 rounded-full bg-surface-subtle overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${p.progressPct}%` }}
                    />
                  </div>
                  <span className="font-mono text-mono-sm tabular-nums text-on-surface">
                    {p.progressPct}%
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="xl:col-span-5 bg-surface border border-outline rounded-md overflow-hidden">
          <div className="px-5 py-4 border-b border-outline flex items-center justify-between">
            <h2 className="font-title text-title-md text-on-surface">
              Yêu cầu Báo giá &amp; Lead mới (M04)
            </h2>
            <Link href="/admin/leads" className="text-label-md text-primary hover:underline">
              Xử lý →
            </Link>
          </div>
          <div className="divide-y divide-outline">
            {leads.map((l) => (
              <div key={l.id} className="p-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-mono-sm text-primary">{l.code}</span>
                    <span className="text-label-sm text-on-surface-muted">
                      {formatDate(l.createdAt)}
                    </span>
                  </div>
                  <p className="font-medium text-body-sm text-on-surface truncate">
                    {l.organization}
                  </p>
                  <p className="text-label-md text-on-surface-muted truncate">
                    {l.contactName} · {l.budgetRange}
                  </p>
                </div>
                <StatusBadge status={l.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Audit Log Strip */}
      <div className="bg-surface border border-outline rounded-md overflow-hidden">
        <div className="px-5 py-4 border-b border-outline flex items-center justify-between">
          <h2 className="font-title text-title-md text-on-surface">
            Nhật ký Hoạt động Hệ thống (M35)
          </h2>
          <Link href="/admin/automation" className="text-label-md text-primary hover:underline">
            Xem đầy đủ →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-canvas border-b border-outline text-label-md text-on-surface-muted">
              <tr>
                <th className="px-4 py-2.5">Phân hệ</th>
                <th className="px-4 py-2.5">Người thực hiện</th>
                <th className="px-4 py-2.5">Chi tiết thao tác</th>
                <th className="px-4 py-2.5">Thời gian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-body-sm">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-surface-canvas">
                  <td className="px-4 py-2.5 font-mono text-mono-sm text-primary whitespace-nowrap">
                    {log.module}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-on-surface whitespace-nowrap">
                    {log.actorName}
                  </td>
                  <td className="px-4 py-2.5 text-on-surface-subtle">{log.detail}</td>
                  <td className="px-4 py-2.5 font-mono text-mono-sm text-on-surface-muted whitespace-nowrap">
                    {formatDate(log.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
