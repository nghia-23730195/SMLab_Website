import React from "react";
import { prisma } from "@/lib/prisma";
import { formatDate, formatVnd } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminCpqPage() {
  const quotations = await prisma.quotation.findMany({
    include: { customer: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M08 · CONFIGURE PRICE QUOTE (CPQ)</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Báo giá &amp; Cấu hình Giải pháp (CPQ)
        </h1>
      </div>

      <div className="bg-surface border border-outline rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-canvas border-b border-outline text-label-md text-on-surface-muted">
              <tr>
                <th className="px-4 py-3">Mã Báo giá</th>
                <th className="px-4 py-3">Tiêu đề &amp; Khách hàng</th>
                <th className="px-4 py-3 text-right">Chiết khấu</th>
                <th className="px-4 py-3 text-right">Tổng giá trị (gồm VAT)</th>
                <th className="px-4 py-3">Hiệu lực đến</th>
                <th className="px-4 py-3">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-body-sm">
              {quotations.map((q) => (
                <tr key={q.id} className="hover:bg-surface-canvas">
                  <td className="px-4 py-3 font-mono text-mono-sm text-primary whitespace-nowrap">{q.code}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-on-surface">{q.title}</div>
                    <div className="text-label-sm text-on-surface-muted">{q.customer.name}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{q.discountPct}%</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-primary">
                    {formatVnd(q.totalVnd)}
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm text-on-surface-muted whitespace-nowrap">
                    {formatDate(q.validUntil)}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={q.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
