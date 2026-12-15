import React from "react";
import { prisma } from "@/lib/prisma";
import { formatDate, formatVnd, formatVndCompact } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminFinancePage() {
  const records = await prisma.financialRecord.findMany({
    include: { customer: true, project: true },
    orderBy: { dueDate: "desc" },
  });

  const rev = records.filter((r) => r.type === "REVENUE" && r.status === "PAID").reduce((s, r) => s + Number(r.amountVnd), 0);
  const exp = records.filter((r) => r.type === "EXPENSE").reduce((s, r) => s + Number(r.amountVnd), 0);
  const ar = records.filter((r) => r.status === "PENDING").reduce((s, r) => s + Number(r.amountVnd), 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M28–M29 · FINANCE &amp; PROJECT COSTING</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Tài chính, Công nợ &amp; Giá thành Dự án
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface border border-outline rounded-md p-5">
          <span className="text-label-md text-on-surface-muted">Doanh thu đã thực thu</span>
          <p className="font-headline text-headline-md text-success tabular-nums mt-1">{formatVndCompact(rev)}</p>
        </div>
        <div className="bg-surface border border-outline rounded-md p-5">
          <span className="text-label-md text-on-surface-muted">Chi phí vật tư &amp; dự án</span>
          <p className="font-headline text-headline-md text-error tabular-nums mt-1">{formatVndCompact(exp)}</p>
        </div>
        <div className="bg-surface border border-outline rounded-md p-5">
          <span className="text-label-md text-on-surface-muted">Công nợ phải thu chờ thanh toán</span>
          <p className="font-headline text-headline-md text-warning tabular-nums mt-1">{formatVndCompact(ar)}</p>
        </div>
      </div>

      <div className="bg-surface border border-outline rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-canvas border-b border-outline text-label-md text-on-surface-muted">
              <tr>
                <th className="px-4 py-3">Mã chứng từ</th>
                <th className="px-4 py-3">Loại &amp; Hạng mục</th>
                <th className="px-4 py-3">Diễn giải</th>
                <th className="px-4 py-3 text-right">Số tiền (VND)</th>
                <th className="px-4 py-3">Hạn thanh toán</th>
                <th className="px-4 py-3">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-body-sm">
              {records.map((r) => (
                <tr key={r.id} className="hover:bg-surface-canvas">
                  <td className="px-4 py-3 font-mono text-mono-sm text-primary whitespace-nowrap">{r.code}</td>
                  <td className="px-4 py-3">
                    <div className="font-mono text-mono-sm">{r.type}</div>
                    <div className="text-label-sm text-on-surface-muted">{r.category}</div>
                  </td>
                  <td className="px-4 py-3">{r.description}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums font-medium">{formatVnd(r.amountVnd)}</td>
                  <td className="px-4 py-3 font-mono text-mono-sm whitespace-nowrap">{formatDate(r.dueDate)}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
