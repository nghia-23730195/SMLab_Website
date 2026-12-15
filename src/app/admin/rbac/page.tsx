import React from "react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminRbacPage() {
  const roles = await prisma.role.findMany({
    include: { _count: { select: { users: true } } },
    orderBy: { code: "asc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M36 · ROLE-BASED ACCESS CONTROL (RBAC)</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Quản trị Vai trò &amp; Phân quyền Hệ thống
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {roles.map((r) => {
          let perms: string[] = [];
          try {
            perms = JSON.parse(r.permissions || "[]");
          } catch {
            perms = [];
          }
          return (
            <div key={r.id} className="bg-surface border border-outline rounded-md p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-primary font-semibold">{r.code}</span>
                <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container text-label-sm">
                  {r._count.users} nhân sự
                </span>
              </div>
              <h2 className="font-title text-title-md text-on-surface">{r.name}</h2>
              <p className="text-body-sm text-on-surface-subtle">{r.description}</p>
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-outline">
                {perms.map((p) => (
                  <span key={p} className="px-2 py-0.5 rounded bg-surface-subtle font-mono text-mono-sm text-on-surface-subtle">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
