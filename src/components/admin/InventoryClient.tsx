"use client";

import React, { useState } from "react";
import { formatVnd } from "@/lib/format";

interface InvRow {
  id: string;
  sku: string;
  name: string;
  warehouse: string;
  category: string;
  quantity: number;
  minQty: number;
  unit: string;
  unitCostVnd: number;
  locationBin: string;
}

export function InventoryClient({ initialItems }: { initialItems: InvRow[] }) {
  const [items, setItems] = useState(initialItems);
  const [busyId, setBusyId] = useState<string | null>(null);

  const adjust = async (item: InvRow, delta: number) => {
    const nextQty = Math.max(0, item.quantity + delta);
    setBusyId(item.id);
    try {
      const res = await fetch("/api/operations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resource: "inventory",
          action: "adjust",
          data: { id: item.id, quantity: nextQty, expected:item.quantity },
        }),
      });
      if(!res.ok){window.alert("Không thể điều chỉnh. Tải lại trang để kiểm tra quyền và tồn kho mới nhất.");return;}
      if (res.ok) {
        setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, quantity: nextQty } : x)));
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="bg-surface border border-outline rounded-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-canvas border-b border-outline text-label-md text-on-surface-muted">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Tên Vật tư / Thành phẩm</th>
              <th className="px-4 py-3">Kho &amp; Vị trí</th>
              <th className="px-4 py-3 text-right">Đơn giá vốn</th>
              <th className="px-4 py-3 text-right">Tồn kho / Định mức</th>
              <th className="px-4 py-3 text-right">Nhập / Xuất nhanh</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline text-body-sm">
            {items.map((item) => {
              const low = item.quantity < item.minQty;
              return (
                <tr key={item.id} className="hover:bg-surface-canvas">
                  <td className="px-4 py-3 font-mono text-mono-sm text-primary whitespace-nowrap">{item.sku}</td>
                  <td className="px-4 py-3 font-medium text-on-surface">{item.name}</td>
                  <td className="px-4 py-3 text-on-surface-subtle whitespace-nowrap">
                    <span className="font-mono text-mono-sm">{item.warehouse}</span> · Kệ {item.locationBin}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{formatVnd(item.unitCostVnd)}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                    <span className={low ? "px-2 py-0.5 rounded bg-error-container text-on-error-container font-semibold" : "font-semibold text-on-surface"}>
                      {item.quantity}
                    </span>
                    <span className="text-on-surface-muted"> / {item.minQty} {item.unit}</span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => adjust(item, -5)}
                        className="px-2 py-1 rounded border border-outline bg-surface hover:bg-surface-subtle font-mono text-mono-sm"
                      >
                        -5
                      </button>
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => adjust(item, +10)}
                        className="px-2 py-1 rounded bg-primary text-on-primary hover:bg-primary-deep font-mono text-mono-sm"
                      >
                        +10
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
