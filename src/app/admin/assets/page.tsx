import React from "react";
import { prisma } from "@/lib/prisma";
import { formatDate, formatVnd } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminAssetsPage() {
  const assets = await prisma.assetRecord.findMany({
    include: { customer: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M24–M27 · RENTAL, WARRANTY &amp; ASSETS</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Cho thuê Thiết bị, Bảo hành &amp; Quản lý Tài sản
        </h1>
      </div>

      <div className="bg-surface border border-outline rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-canvas border-b border-outline text-label-md text-on-surface-muted">
              <tr>
                <th className="px-4 py-3">Số Serial</th>
                <th className="px-4 py-3">Thiết bị &amp; Ghi chú</th>
                <th className="px-4 py-3">Phân loại</th>
                <th className="px-4 py-3">Khách hàng / Đơn vị</th>
                <th className="px-4 py-3">Hiệu lực</th>
                <th className="px-4 py-3 text-right">Phí thuê/tháng</th>
                <th className="px-4 py-3">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-body-sm">
              {assets.map((a) => (
                <tr key={a.id} className="hover:bg-surface-canvas">
                  <td className="px-4 py-3 font-mono text-mono-sm text-primary whitespace-nowrap">{a.serialNumber}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-on-surface">{a.name}</div>
                    <div className="text-label-sm text-on-surface-muted">{a.notes}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm">{a.type}</td>
                  <td className="px-4 py-3">{a.customer?.name || "Nội bộ SM-LAB"}</td>
                  <td className="px-4 py-3 font-mono text-mono-sm whitespace-nowrap">
                    {formatDate(a.startDate)} → {formatDate(a.endDate)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {a.monthlyFeeVnd > 0 ? formatVnd(a.monthlyFeeVnd) : "—"}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
