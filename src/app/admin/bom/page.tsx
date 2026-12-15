import React from "react";
import { prisma } from "@/lib/prisma";
import { formatVnd } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminBomPage() {
  const boms = await prisma.bomItem.findMany({
    include: { product: true },
    orderBy: [{ bomCode: "asc" }, { componentSku: "asc" }],
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M14–M15 · BOM &amp; MRP WORKSPACE</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Định mức Vật tư (BOM) &amp; Hoạch định Nhu cầu (MRP)
        </h1>
      </div>

      <div className="bg-surface border border-outline rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-canvas border-b border-outline text-label-md text-on-surface-muted">
              <tr>
                <th className="px-4 py-3">Mã BOM</th>
                <th className="px-4 py-3">Sản phẩm đích</th>
                <th className="px-4 py-3">Linh kiện cấu thành</th>
                <th className="px-4 py-3 text-right">Định mức / SP</th>
                <th className="px-4 py-3 text-right">Đơn giá</th>
                <th className="px-4 py-3 text-right">Tồn kho khả dụng</th>
                <th className="px-4 py-3 text-right">Lead time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-body-sm">
              {boms.map((b) => (
                <tr key={b.id} className="hover:bg-surface-canvas">
                  <td className="px-4 py-3 font-mono text-mono-sm text-primary whitespace-nowrap">{b.bomCode}</td>
                  <td className="px-4 py-3 font-medium">{b.product.name}</td>
                  <td className="px-4 py-3">
                    <div className="font-mono text-mono-sm text-on-surface">{b.componentSku}</div>
                    <div className="text-label-sm text-on-surface-muted">{b.componentName}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{b.qtyPerUnit} {b.unit}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{formatVnd(b.unitCostVnd)}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums font-medium">{b.stockAvailable}</td>
                  <td className="px-4 py-3 text-right font-mono text-mono-sm">{b.leadTimeDays} ngày</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
