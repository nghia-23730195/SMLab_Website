import React from "react";
import { prisma, serializeData } from "@/lib/prisma";
import { InventoryClient } from "@/components/admin/InventoryClient";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const items = await prisma.inventoryItem.findMany({ orderBy: { sku: "asc" } });
  const lowCount = items.filter((i) => i.quantity < i.minQty).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-mono-sm text-primary">M11 · INVENTORY &amp; WAREHOUSE</span>
          <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
            Quản lý Kho &amp; Tồn kho Linh kiện
          </h1>
        </div>
        {lowCount > 0 && (
          <span className="px-3 py-1.5 rounded bg-error-container text-on-error-container text-label-md font-medium">
            Cảnh báo: {lowCount} mã vật tư dưới định mức tối thiểu
          </span>
        )}
      </div>
      <a href="/admin/inventory/issue" className="font-semibold text-primary py-3">Xuất và hoàn vật tư theo đơn tư vấn →</a>
      <InventoryClient initialItems={serializeData(items)} />
    </div>
  );
}
