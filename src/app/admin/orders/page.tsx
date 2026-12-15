import React from "react";
import { prisma } from "@/lib/prisma";
import { formatDate, formatVnd } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await prisma.salesOrder.findMany({
    include: { customer: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M10 · SALES ORDER MANAGEMENT</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Quản lý Đơn hàng &amp; Giao vận
        </h1>
      </div>

      <div className="bg-surface border border-outline rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-canvas border-b border-outline text-label-md text-on-surface-muted">
              <tr>
                <th className="px-4 py-3">Mã Đơn hàng</th>
                <th className="px-4 py-3">Khách hàng &amp; Địa chỉ giao</th>
                <th className="px-4 py-3 text-right">Tổng giá trị</th>
                <th className="px-4 py-3">Ngày giao dự kiến</th>
                <th className="px-4 py-3">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-body-sm">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-surface-canvas">
                  <td className="px-4 py-3 font-mono text-mono-sm text-primary whitespace-nowrap">{o.code}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-on-surface">{o.customer.name}</div>
                    <div className="text-label-sm text-on-surface-muted">{o.shippingAddress}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums font-medium">{formatVnd(o.totalVnd)}</td>
                  <td className="px-4 py-3 font-mono text-mono-sm whitespace-nowrap">{formatDate(o.deliveryDate)}</td>
                  <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
