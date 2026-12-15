import React from "react";
import { prisma } from "@/lib/prisma";
import { formatDate, formatVnd } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminProcurementPage() {
  const [suppliers, orders] = await Promise.all([
    prisma.supplier.findMany({ orderBy: { code: "asc" } }),
    prisma.purchaseOrder.findMany({ include: { supplier: true }, orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M12–M13 · PROCUREMENT &amp; SUPPLIERS</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Mua hàng &amp; Đánh giá Nhà cung cấp
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {suppliers.map((s) => (
          <div key={s.id} className="bg-surface border border-outline rounded-md p-5 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-mono-sm text-primary">{s.code}</span>
              <span className="font-mono text-mono-sm text-warning font-semibold">★ {s.rating}/5.0</span>
            </div>
            <h2 className="font-title text-title-md text-on-surface">{s.name}</h2>
            <p className="text-body-sm text-on-surface-subtle">{s.category} · Lead time: {s.leadTimeDays} ngày</p>
            <p className="text-label-md text-on-surface-muted">{s.contactName} · {s.phone} · {s.email}</p>
          </div>
        ))}
      </div>

      <div className="bg-surface border border-outline rounded-md overflow-hidden">
        <div className="px-5 py-3.5 border-b border-outline bg-surface-canvas font-title text-title-sm">
          Đơn đặt mua hàng (Purchase Orders)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-canvas border-b border-outline text-label-md text-on-surface-muted">
              <tr>
                <th className="px-4 py-3">Mã PO</th>
                <th className="px-4 py-3">Nhà cung cấp</th>
                <th className="px-4 py-3 text-right">Tổng giá trị</th>
                <th className="px-4 py-3">Ngày dự kiến về</th>
                <th className="px-4 py-3">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-body-sm">
              {orders.map((po) => (
                <tr key={po.id} className="hover:bg-surface-canvas">
                  <td className="px-4 py-3 font-mono text-mono-sm text-primary">{po.code}</td>
                  <td className="px-4 py-3 font-medium">{po.supplier.name}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{formatVnd(po.totalVnd)}</td>
                  <td className="px-4 py-3 font-mono text-mono-sm">{formatDate(po.expectedDate)}</td>
                  <td className="px-4 py-3"><StatusBadge status={po.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
