"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { formatDateTimeVi } from "@/lib/lead-workflow";

interface NotificationItem {
  id: string;
  type: string;
  severity: string;
  title: string;
  body: string;
  targetHref: string;
  leadCode?: string | null;
  isRead: boolean;
  createdAt: string;
  recipient?: { name: string; code: string } | null;
}

export function AdminNotificationBell() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [overdueCount, setOverdueCount] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setItems(Array.isArray(data.notifications) ? data.notifications : []);
      setUnreadCount(typeof data.unreadCount === "number" ? data.unreadCount : 0);
      setOverdueCount(typeof data.overdueCount === "number" ? data.overdueCount : 0);
    } catch {
      // ignore transient network errors
    }
  }, []);

  useEffect(() => {
    void fetchNotifications();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchNotifications();
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [fetchNotifications]);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleMarkAllRead = async () => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_all_read" }),
    });
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const handleSelectNotification = async (n: NotificationItem) => {
    if (!n.isRead) {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mark_read", id: n.id }),
      });
      setItems((prev) =>
        prev.map((x) => (x.id === n.id ? { ...x, isRead: true } : x))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    }
    setOpen(false);
    router.push(n.targetHref || "/admin/leads");
    router.refresh();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) void fetchNotifications();
        }}
        aria-label={`Thông báo & Nhắc việc (${unreadCount} chưa đọc)`}
        aria-expanded={open}
        className={`relative inline-flex items-center justify-center w-9 h-9 rounded border transition-colors ${
          overdueCount > 0
            ? "border-error/50 bg-error-container/40 text-error hover:bg-error-container"
            : "border-outline bg-surface text-on-surface-subtle hover:text-primary hover:border-primary"
        }`}
      >
        <span aria-hidden="true" className="material-symbols-outlined text-title-lg">
          {overdueCount > 0 ? "notifications_active" : "notifications"}
        </span>
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-4 h-4 px-1 rounded-full bg-error text-on-error text-label-sm font-mono font-semibold flex items-center justify-center tabular-nums">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Danh sách thông báo và nhắc việc"
          className="absolute right-0 mt-2 w-88 sm:w-96 max-w-[92vw] rounded-lg border border-outline bg-surface shadow-xl z-50 overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-outline bg-surface-canvas flex items-center justify-between gap-2">
            <div>
              <h3 className="font-title text-title-sm text-on-surface">
                Thông báo &amp; Nhắc việc Lead
              </h3>
              <p className="text-label-sm text-on-surface-muted">
                {unreadCount} chưa đọc
                {overdueCount > 0 ? ` · ${overdueCount} yêu cầu quá hạn phản hồi` : ""}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="text-label-sm text-primary font-semibold hover:underline"
              >
                Đã đọc tất cả
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-outline">
            {items.length === 0 ? (
              <p className="p-6 text-center text-body-sm text-on-surface-muted">
                Hiện chưa có thông báo hay nhắc việc mới.
              </p>
            ) : (
              items.map((n) => {
                const isCritical =
                  n.severity === "CRITICAL" || n.type === "SLA_OVERDUE";
                const isWarning =
                  n.severity === "WARNING" || n.type === "SLA_DUE_SOON";

                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => void handleSelectNotification(n)}
                    className={`w-full text-left p-3.5 hover:bg-surface-canvas transition-colors flex items-start gap-2.5 ${
                      !n.isRead ? "bg-primary-container/25" : "bg-surface"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`material-symbols-outlined text-title-md shrink-0 mt-0.5 ${
                        isCritical
                          ? "text-error"
                          : isWarning
                            ? "text-warning"
                            : "text-primary"
                      }`}
                    >
                      {isCritical
                        ? "warning"
                        : isWarning
                          ? "schedule"
                          : "mark_email_unread"}
                    </span>
                    <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-label-md font-semibold text-on-surface truncate">
                          {n.title}
                        </span>
                        {!n.isRead && (
                          <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                        )}
                      </div>
                      <p className="text-label-sm text-on-surface-subtle line-clamp-2">
                        {n.body}
                      </p>
                      <div className="flex items-center justify-between gap-2 pt-0.5 text-label-sm text-on-surface-muted">
                        <span>{formatDateTimeVi(n.createdAt)}</span>
                        {n.recipient?.name && (
                          <span>Phụ trách: {n.recipient.name}</span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
