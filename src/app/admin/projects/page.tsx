import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate, formatVndCompact } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const projects = await prisma.project.findMany({
    include: { customer: true, manager: true },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M05 · PROJECT MANAGEMENT</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Quản lý Dự án Triển khai &amp; R&amp;D
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {projects.map((p) => (
          <Link
            key={p.id}
            href={`/admin/projects/${p.id}`}
            className="bg-surface border border-outline rounded-md p-5 hover:border-primary transition-colors flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-mono-sm text-primary">{p.code} · {p.phase}</span>
                <h2 className="font-title text-title-md text-on-surface mt-0.5">{p.name}</h2>
                <p className="text-label-md text-on-surface-muted">{p.customer.name}</p>
              </div>
              <StatusBadge status={p.status} />
            </div>

            <p className="text-body-sm text-on-surface-subtle">{p.description}</p>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-label-md">
                <span className="text-on-surface-muted">Tiến độ tổng thể</span>
                <span className="font-mono tabular-nums font-semibold text-primary">{p.progressPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-surface-subtle overflow-hidden">
                <div className="h-full bg-primary rounded-full" style={{ width: `${p.progressPct}%` }} />
              </div>
            </div>

            <div className="pt-3 border-t border-outline flex flex-wrap items-center justify-between gap-2 text-label-md text-on-surface-muted">
              <span>PM: <strong className="text-on-surface">{p.manager?.name || "—"}</strong></span>
              <span>Ngân sách: <strong className="font-mono text-on-surface">{formatVndCompact(p.spentVnd)} / {formatVndCompact(p.budgetVnd)}</strong></span>
              <span>Hạn: <strong className="font-mono text-on-surface">{formatDate(p.dueDate)}</strong></span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
