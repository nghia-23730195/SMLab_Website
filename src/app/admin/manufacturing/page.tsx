import React from "react";
import { prisma } from "@/lib/prisma";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminManufacturingPage() {
  const orders = await prisma.workOrder.findMany({
    include: { product: true, project: true },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M20–M22 · MANUFACTURING, QMS &amp; SERIAL TRACEABILITY</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Lệnh Sản xuất, Kiểm định QMS &amp; Truy xuất Mã Serial
        </h1>
      </div>

      <div className="bg-surface border border-outline rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-canvas border-b border-outline text-label-md text-on-surface-muted">
              <tr>
                <th className="px-4 py-3">Lệnh SX</th>
                <th className="px-4 py-3">Sản phẩm &amp; Dự án</th>
                <th className="px-4 py-3">Dải Serial</th>
                <th className="px-4 py-3 text-right">Đạt QC / Lỗi / Lô</th>
                <th className="px-4 py-3">Kỹ sư QMS</th>
                <th className="px-4 py-3">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-body-sm">
              {orders.map((wo) => (
                <tr key={wo.id} className="hover:bg-surface-canvas">
                  <td className="px-4 py-3 font-mono text-mono-sm text-primary whitespace-nowrap">{wo.code}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-on-surface">{wo.product.name}</div>
                    <div className="text-label-sm text-on-surface-muted">{wo.project?.code || "Sản xuất lưu kho"}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm">{wo.serialPrefix}001..{String(wo.batchSize).padStart(3, "0")}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                    <span className="text-success font-semibold">{wo.passedQty}</span> /{" "}
                    <span className="text-error">{wo.failedQty}</span> / {wo.batchSize}
                  </td>
                  <td className="px-4 py-3">{wo.qcInspector}</td>
                  <td className="px-4 py-3"><StatusBadge status={wo.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
