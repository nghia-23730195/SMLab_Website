import {getSession} from "@/lib/auth"
import {mfaStatus} from "@/lib/admin-mfa"
import {redirect} from "next/navigation"
import React from "react";
import { prisma } from "@/lib/prisma";
import { formatVnd } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminHrmPage() {
  const session=await getSession()
  if(!session||!["SUPER_ADMIN","FINANCE_HR"].includes(session.roleCode)) redirect("/admin")
  const users = await prisma.user.findMany({
    include: { role: true },
    orderBy: { code: "asc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M30 · HUMAN RESOURCE MANAGEMENT</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Quản lý Nhân sự, Phòng ban &amp; Bảo mật MFA
        </h1>
      </div>

      <div className="bg-surface border border-outline rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-canvas border-b border-outline text-label-md text-on-surface-muted">
              <tr>
                <th className="px-4 py-3">Mã NV</th>
                <th className="px-4 py-3">Họ và tên / Email</th>
                <th className="px-4 py-3">Phòng ban &amp; Chức danh</th>
                <th className="px-4 py-3">Vai trò RBAC</th>
                <th className="px-4 py-3 text-right">Lương cơ bản</th>
                <th className="px-4 py-3">MFA</th>
                <th className="px-4 py-3">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-body-sm">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-surface-canvas">
                  <td className="px-4 py-3 font-mono text-mono-sm text-primary whitespace-nowrap">{u.code}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-on-surface">{u.name}</div>
                    <div className="text-label-sm text-on-surface-muted">{u.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div>{u.title}</div>
                    <div className="text-label-sm text-on-surface-muted">{u.department}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm">{u.role.code}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{formatVnd(u.salaryBase)}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded bg-surface-canvas text-on-surface text-label-sm font-mono">
                      {({ready:"Đã cấu hình",off:"Tắt",local:"Chưa bật tại local",missing:"Thiếu cấu hình"})[mfaStatus(u)]}
                    </span>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
