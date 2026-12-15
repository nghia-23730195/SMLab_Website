import React from "react";
import { prisma, serializeData } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { AutomationClient } from "@/components/admin/AutomationClient";

export const dynamic = "force-dynamic";

export default async function AdminAutomationPage() {
  const [rules, logs] = await Promise.all([
    prisma.automationRule.findMany({ orderBy: { code: "asc" } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M35 · AUTOMATION &amp; SECURITY AUDIT LOG</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Tự động hóa Quy trình &amp; Nhật ký Bảo mật
        </h1>
      </div>

      <AutomationClient initialRules={serializeData(rules)} />

      <div className="bg-surface border border-outline rounded-md overflow-hidden">
        <div className="px-5 py-3.5 border-b border-outline bg-surface-canvas font-title text-title-sm">
          Nhật ký Bảo mật &amp; Kiểm toán (Audit Trail)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-canvas border-b border-outline text-label-md text-on-surface-muted">
              <tr>
                <th className="px-4 py-2.5">Mức độ</th>
                <th className="px-4 py-2.5">Phân hệ</th>
                <th className="px-4 py-2.5">Người thực hiện</th>
                <th className="px-4 py-2.5">Hành động</th>
                <th className="px-4 py-2.5">Chi tiết</th>
                <th className="px-4 py-2.5">Ngày</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-body-sm">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-surface-canvas">
                  <td className="px-4 py-2.5 font-mono text-mono-sm">
                    <span className={log.severity === "WARNING" ? "text-warning font-semibold" : "text-info"}>
                      {log.severity}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-mono-sm text-primary whitespace-nowrap">{log.module}</td>
                  <td className="px-4 py-2.5 font-medium whitespace-nowrap">{log.actorName}</td>
                  <td className="px-4 py-2.5 font-mono text-mono-sm whitespace-nowrap">{log.action}</td>
                  <td className="px-4 py-2.5 text-on-surface-subtle">{log.detail}</td>
                  <td className="px-4 py-2.5 font-mono text-mono-sm whitespace-nowrap">{formatDate(log.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
