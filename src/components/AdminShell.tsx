"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SmlabLogo } from "./SmlabLogo";
import { AdminNotificationBell } from "./AdminNotificationBell";
import type { SessionUser } from "@/lib/auth";

interface NavGroup {
  id: string;
  label: string;
  icon: string;
  items: { href: string; label: string; icon: string }[];
}

const ADMIN_NAV: NavGroup[] = [
  {
    id: "exec",
    label: "1. Điều hành",
    icon: "dashboard",
    items: [
      { href: "/admin", label: "Tổng quan Điều hành (M01)", icon: "dashboard" },
    ],
  },
  {
    id: "sales",
    label: "2. Kinh doanh",
    icon: "storefront",
    items: [
      { href: "/admin/leads/board", label: "Theo dõi bán hàng", icon: "view_kanban" },
      { href: "/admin/leads", label: "Khách hàng đa kênh (M04)", icon: "inbox" },
      { href: "/admin/crm", label: "Khách hàng CRM 360° (M03)", icon: "groups" },
      { href: "/admin/pim", label: "Sản phẩm & Dịch vụ PIM (M07)", icon: "category" },
      { href: "/admin/cpq", label: "Báo giá Cấu hình CPQ (M08)", icon: "request_quote" },
      { href: "/admin/contracts", label: "Quản lý Hợp đồng (M09)", icon: "description" },
      { href: "/admin/orders", label: "Quản lý Đơn hàng (M10)", icon: "shopping_bag" },
    ],
  },
  {
    id: "eng",
    label: "3. Dự án & Kỹ thuật",
    icon: "engineering",
    items: [
      { href: "/admin/projects", label: "Quản lý Dự án (M05)", icon: "folder_managed" },
      { href: "/admin/rnd", label: "R&D, PLM & Kho Kỹ thuật", icon: "science" },
      { href: "/admin/bom", label: "Định mức BOM & MRP", icon: "list_alt" },
      { href: "/admin/print-farm", label: "Quản lý Trạm In 3D (M19)", icon: "view_in_ar" },
      { href: "/admin/manufacturing", label: "Sản xuất, QMS & Serial", icon: "precision_manufacturing" },
    ],
  },
  {
    id: "ops",
    label: "4. Vận hành",
    icon: "inventory_2",
    items: [
      { href: "/admin/inventory", label: "Kho & Tồn kho (M11)", icon: "inventory_2" },
      { href: "/admin/procurement", label: "Mua hàng & Nhà cung cấp", icon: "shopping_cart" },
      { href: "/admin/assets", label: "Cho thuê, Bảo hành & Tài sản", icon: "devices_other" },
    ],
  },
  {
    id: "corp",
    label: "5. Quản trị DN",
    icon: "account_balance",
    items: [
      { href: "/admin/finance", label: "Tài chính & Giá thành", icon: "account_balance_wallet" },
      { href: "/admin/hrm", label: "Quản lý Nhân sự HRM (M30)", icon: "badge" },
      { href: "/admin/marketing", label: "Marketing và lịch tư vấn", icon: "calendar_month" },
      { href: "/admin/doi-chieu", label: "Đối chiếu kinh doanh", icon: "assignment" },
      { href: "/admin/cms", label: "Quản trị Website CMS (M32)", icon: "web" },
      { href: "/admin/ai", label: "Trợ lý AI SMLab (M34)", icon: "smart_toy" },
    ],
  },
  {
    id: "sys",
    label: "6. Hệ thống & Bảo mật",
    icon: "admin_panel_settings",
    items: [
      { href: "/admin/automation", label: "Tự động hóa & Nhật ký (M35)", icon: "bolt" },
      { href: "/admin/rbac", label: "Vai trò & Phân quyền (M36)", icon: "security" },
    ],
  },
];

export function AdminShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between">
      <div className="overflow-y-auto">
        <div className="h-16 px-4 border-b border-outline flex items-center justify-between gap-2">
          <Link href="/admin" className="flex items-center">
            <SmlabLogo compact={collapsed} height={32} />
          </Link>
          {!collapsed && (
            <span className="px-2 py-0.5 rounded bg-primary-container text-primary text-label-sm font-mono">
              OS v2.0
            </span>
          )}
        </div>

        <nav className="p-2 flex flex-col gap-1">
          {ADMIN_NAV.map((group) => (
            <details key={group.id} open className="group">
              {!collapsed && (
                <summary className="list-none cursor-pointer px-2.5 py-1.5 rounded flex items-center justify-between text-label-md font-label text-on-surface-muted uppercase tracking-wider hover:text-on-surface">
                  <span>{group.label}</span>
                  <span aria-hidden="true" className="material-symbols-outlined text-body-sm transition-transform group-open:rotate-180">
                    expand_more
                  </span>
                </summary>
              )}
              <div className="flex flex-col gap-0.5 mt-0.5">
                {group.items.map((item) => {
                  if(item.href==="/admin/print-farm"&&!["SUPER_ADMIN","RND_ENGINEER"].includes(user.roleCode))return null;
                  if(item.href==="/admin/hrm"&&!["SUPER_ADMIN","FINANCE_HR"].includes(user.roleCode))return null;
                  if(["/admin/marketing","/admin/rbac","/admin/automation","/admin/doi-chieu"].includes(item.href)&&user.roleCode!=="SUPER_ADMIN")return null;
                  if(item.href==="/admin/finance"&&!["SUPER_ADMIN","DIRECTOR","FINANCE_HR"].includes(user.roleCode))return null;
                  if(item.href==="/admin/crm"&&!["SUPER_ADMIN","DIRECTOR","SALES"].includes(user.roleCode))return null;
                  if(["/admin/leads","/admin/leads/board","/admin/orders"].includes(item.href)&&!["SUPER_ADMIN","SALES"].includes(user.roleCode))return null;
                  const active =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? item.label : undefined}
                      className={`flex items-center gap-2.5 px-2.5 py-2 rounded font-label text-body-sm transition-colors ${
                        active
                          ? "bg-primary-container text-primary font-medium"
                          : "text-on-surface-subtle hover:bg-surface-subtle hover:text-on-surface"
                      }`}
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-title-md shrink-0">
                        {item.icon}
                      </span>
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </details>
          ))}
        </nav>
      </div>

      <div className="p-3 border-t border-outline bg-surface-canvas flex items-center justify-between gap-2">
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-body-sm font-medium text-on-surface truncate">{user.name}</p>
            <p className="text-label-sm text-on-surface-muted truncate">{user.roleName}</p>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          title="Đăng xuất"
          className="inline-flex items-center justify-center w-8 h-8 rounded border border-outline bg-surface text-on-surface-subtle hover:text-error hover:border-error shrink-0"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-title-md">logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-surface-canvas">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-surface border-r border-outline sticky top-0 h-screen transition-all duration-state-change ${
          collapsed ? "w-[72px]" : "w-[260px]"
        }`}
      >
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-[270px] bg-surface h-full border-r border-outline">
            {renderSidebarContent()}
          </div>
          <div
            className="flex-1 bg-on-surface/30"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 bg-surface border-b border-outline px-4 lg:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-outline text-on-surface-subtle hover:bg-surface-subtle"
              aria-label="Mở menu"
            >
              <span aria-hidden="true" className="material-symbols-outlined">menu</span>
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded border border-outline text-on-surface-subtle hover:bg-surface-subtle"
              aria-label="Thu gọn sidebar"
            >
              <span aria-hidden="true" className="material-symbols-outlined">
                {collapsed ? "chevron_right" : "menu_open"}
              </span>
            </button>
            <div className="hidden sm:flex items-center gap-2 text-label-md text-on-surface-muted">
              <span className="font-mono text-primary font-medium">admin.smlabvn.com</span>
              <span>·</span>
              <span>{user.department}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <AdminNotificationBell />
            <Link
              href="/admin/ai"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary-container text-primary text-label-md font-medium hover:bg-primary hover:text-on-primary transition-colors"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-title-sm">smart_toy</span>
              <span className="hidden sm:inline">Hỏi SMLab AI</span>
            </Link>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline bg-surface text-on-surface-subtle hover:text-primary text-label-md"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-title-sm">open_in_new</span>
              <span className="hidden sm:inline">Website công khai</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
