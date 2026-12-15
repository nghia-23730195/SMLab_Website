import React from "react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminRndPage() {
  const docs = await prisma.engineeringDoc.findMany({
    include: { product: true, project: true },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M16–M18 · R&amp;D, PLM &amp; ENGINEERING VAULT</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Kho Tài liệu Kỹ thuật, PCB, CAD 3D &amp; Firmware (PLM)
        </h1>
      </div>

      <div className="bg-surface border border-outline rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-canvas border-b border-outline text-label-md text-on-surface-muted">
              <tr>
                <th className="px-4 py-3">Mã PLM</th>
                <th className="px-4 py-3">Tài liệu / Bản vẽ</th>
                <th className="px-4 py-3">Loại</th>
                <th className="px-4 py-3">Phiên bản</th>
                <th className="px-4 py-3">Tác giả</th>
                <th className="px-4 py-3">Cập nhật</th>
                <th className="px-4 py-3">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-body-sm">
              {docs.map((d) => (
                <tr key={d.id} className="hover:bg-surface-canvas">
                  <td className="px-4 py-3 font-mono text-mono-sm text-primary whitespace-nowrap">{d.code}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-on-surface">{d.title}</div>
                    <div className="text-label-sm text-on-surface-muted">
                      {d.product?.sku || "—"} · {d.fileSize}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm">{d.category}</td>
                  <td className="px-4 py-3 font-mono text-mono-sm font-semibold">{d.version}</td>
                  <td className="px-4 py-3">{d.authorName}</td>
                  <td className="px-4 py-3 font-mono text-mono-sm text-on-surface-muted">{formatDate(d.updatedAt)}</td>
                  <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
