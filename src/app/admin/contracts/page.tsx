import React from "react";
import { prisma } from "@/lib/prisma";
import { formatDate, formatVnd } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminContractsPage() {
  const contracts = await prisma.contract.findMany({
    include: { customer: true },
    orderBy: { signedDate: "desc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M09 · CONTRACT MANAGEMENT</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Quản lý Hợp đồng &amp; Mốc Thanh toán
        </h1>
      </div>

      <div className="bg-surface border border-outline rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-canvas border-b border-outline text-label-md text-on-surface-muted">
              <tr>
                <th className="px-4 py-3">Số Hợp đồng</th>
                <th className="px-4 py-3">Tên Hợp đồng &amp; Khách hàng</th>
                <th className="px-4 py-3 text-right">Giá trị HĐ</th>
                <th className="px-4 py-3 text-right">Đã thanh toán</th>
                <th className="px-4 py-3">Thời hạn</th>
                <th className="px-4 py-3">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-body-sm">
              {contracts.map((c) => {
                const pct = Number(c.valueVnd) > 0 ? Math.round((Number(c.paidVnd) / Number(c.valueVnd)) * 100) : 0;
                return (
                  <tr key={c.id} className="hover:bg-surface-canvas">
                    <td className="px-4 py-3 font-mono text-mono-sm text-primary whitespace-nowrap">{c.code}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-on-surface">{c.title}</div>
                      <div className="text-label-sm text-on-surface-muted">{c.customer.name}</div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-medium">{formatVnd(c.valueVnd)}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-success">
                      {formatVnd(c.paidVnd)} ({pct}%)
                    </td>
                    <td className="px-4 py-3 font-mono text-mono-sm text-on-surface-muted whitespace-nowrap">
                      {formatDate(c.signedDate)} → {formatDate(c.endDate)}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
