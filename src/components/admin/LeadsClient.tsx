"use client";

import {PhoneInput} from "@/components/PhoneInput"
import {useFormGuard} from "@/components/useFormGuard"
import {deadlineMs} from "@/lib/business-hours"
import React, { useEffect, useMemo, useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import {stages} from "@/lib/model-quote"
import { formatDate } from "@/lib/format";
import { LEAD_SOURCE_LABELS, type LeadSourceCode } from "@/lib/attribution";

interface RequestedItem {
  sku: string;
  name: string;
  qty: number;
  note?: string;
}

export interface LeadRow {
  id: string;
  code: string;
  source: string;
  sourceDetail?: string;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  landingPath?: string | null;
  referrerHost?: string | null;
  contactName: string;
  organization: string;
  email: string;
  phone: string;
  interestType: string;
  budgetRange: string | null;
  message: string;
  status: string;
  priority: string;
  responseDeadlineAt?: string | null;
  itemsJson: string;
  createdAt: string;
  firstRespondedAt?: string | null;
  qualifiedAt?: string | null;
  lostReason?: string | null;
  assignedToId?: string | null;
  assignedTo?: { name: string } | null;
}

export interface FunnelSnapshot {
  productViews: number;
  quoteAdds: number;
  formStarts: number;
  formSubmitSuccess: number;
  callClicks?: number;
  zaloClicks?: number;
  quoteBarClicks?: number;
}

const LEAD_STATUSES = ["NEW", "CONTACTED", "QUALIFIED", "QUOTED", "WON", "LOST"];
const QUALIFIED_STATUSES = new Set(["QUALIFIED", "QUOTED", "WON"]);

const INTEREST_BADGES: Record<string, string> = {
  PRODUCT: "Thiết bị / KIT",
  SOLUTION: "Phòng Lab STEM",
  SERVICE: "In 3D / Dịch vụ",
  CUSTOM_RD: "Thiết kế R&D",
  UNSURE: "Chưa rõ GP · Tư vấn mở",
};

const OFFLINE_SOURCES: { key: LeadSourceCode; label: string }[] = [
  { key: "HOTLINE", label: "Điện thoại / Hotline" },
  { key: "EVENT", label: "Hội thảo & Triển lãm STEM" },
  { key: "REFERRAL", label: "Đối tác / Khách cũ giới thiệu" },
  { key: "EMAIL", label: "Email liên hệ trực tiếp" },
];

function parseItems(itemsJson: string): RequestedItem[] {
  try {
    const parsed = JSON.parse(itemsJson || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatDurationHours(hours: number): string {
  if (!Number.isFinite(hours) || hours < 0) return "—";
  const totalMinutes = Math.round(hours * 60);
  if (totalMinutes < 1) return "< 1 phút";
  if (totalMinutes < 60) return `${totalMinutes} phút`;
  if (hours < 24) return `${hours.toFixed(1)} giờ`;
  const days = (hours / 24).toFixed(1);
  return `${days} ngày (${Math.round(hours)}h)`;
}

export function LeadsClient({
  orders,
  initialLeads,
  initialFunnel,
  users,
}: {
  initialLeads: LeadRow[];
  orders:{code:string;stage:string;filename:string|null}[];
  initialFunnel: FunnelSnapshot;
  users: { id: string; name: string }[];
}) {
  const guard=useFormGuard()
  const [error, setError] = useState("");
  const [lostId, setLostId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [leads, setLeads] = useState<LeadRow[]>(initialLeads);
  const [funnel, setFunnel] = useState<FunnelSnapshot>(initialFunnel);

  const [filterStatus, setFilterStatus] = useState("ALL");
  const [filterSource, setFilterSource] = useState("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Quick offline lead modal/drawer state
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualSource, setManualSource] = useState<LeadSourceCode>("HOTLINE");
  const [manualName, setManualName] = useState("");
  const [manualPhone, setManualPhone] = useState("");
  const [manualOrg, setManualOrg] = useState("");
  const [manualInterest, setManualInterest] = useState("PRODUCT");
  const [manualNote, setManualNote] = useState("");
  const [creatingManual, setCreatingManual] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const [leadsRes, analyticsRes] = await Promise.all([
        fetch("/api/leads", { cache: "no-store" }),
        fetch("/api/analytics", { cache: "no-store" }),
      ]);
      if (leadsRes.ok) {
        const data = await leadsRes.json();
        setLeads(data);
      }
      if (analyticsRes.ok) {
        const aData = await analyticsRes.json();
        if (aData?.funnel) setFunnel(aData.funnel);
      }
    } catch {
      setError("Không thể tải danh sách mới. Vui lòng thử lại.");
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void handleRefresh();
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const handleStatusChange = async (id: string, status: string, lostReason?: string) => {
    if (status === "LOST" && !lostReason) {
      setLostId(id);
      return;
    }
    setError("");
    setUpdatingId(id);
    try {
      const res = await fetch("/api/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status, reason: lostReason }),
      });
      if (res.ok) {
        const updatedLead: LeadRow = await res.json();
        setLeads((prev) => prev.map((l) => (l.id === id ? updatedLead : l)));
        setLostId(null);
        setReason("");
      } else {
        const data = await res.json();
        setError(data.error || "Không thể cập nhật trạng thái.");
      }
    } catch {
      setError("Lỗi kết nối. Thay đổi chưa được lưu.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCreateManualLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setCreatingManual(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: {...guard.headers(), "Content-Type": "application/json" },
        body: JSON.stringify({
          contactName: manualName,
          phone: manualPhone,
          organization: manualOrg,
          interestType: manualInterest,
          manualSource,
          message: manualNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể tạo Lead ngoại tuyến.");
      } else {
        setManualName("");
        setManualPhone("");
        setManualOrg("");
        setManualNote("");
        setShowManualForm(false);
        await handleRefresh();
      }
    } catch {
      setError("Lỗi kết nối khi lưu Lead ngoại tuyến.");
    } finally {
      setCreatingManual(false);
    }
  };

  // Real-time computed KPIs for Qualified Lead Rate, Response Time SLA & Source Attribution
  const metrics = useMemo(() => {
    const nowMs = Date.now();
    const total = leads.length;
    const qualifiedCount = leads.filter((l) => QUALIFIED_STATUSES.has(l.status)).length;
    const reviewedCount = leads.filter((l) => l.status !== "NEW").length;
    const newWaiting = leads.filter((l) => l.status === "NEW");
    const overdueWaitingCount = newWaiting.filter(
      (l) => nowMs > deadlineMs(l)
    ).length;

    const responseHours = leads
      .filter((l) => Boolean(l.firstRespondedAt))
      .map((l) =>
        Math.max(
          0,
          (new Date(l.firstRespondedAt!).getTime() - new Date(l.createdAt).getTime()) /
            3600000
        )
      )
      .sort((a, b) => a - b);

    const avgResponseHours =
      responseHours.length > 0
        ? responseHours.reduce((s, h) => s + h, 0) / responseHours.length
        : null;

    const medianResponseHours =
      responseHours.length > 0
        ? responseHours[Math.floor(responseHours.length / 2)]
        : null;

    const withinSlaCount = leads.filter(l => l.firstRespondedAt && new Date(l.firstRespondedAt).getTime() <= deadlineMs(l)).length;
    const slaPct =
      responseHours.length > 0
        ? Math.round((withinSlaCount / responseHours.length) * 100)
        : 100;

    const sourceMap = new Map<
      string,
      { source: string; label: string; total: number; qualified: number }
    >();
    for (const l of leads) {
      const key = l.source || "DIRECT_WEB";
      const cur = sourceMap.get(key) || {
        source: key,
        label: LEAD_SOURCE_LABELS[key] || key,
        total: 0,
        qualified: 0,
      };
      cur.total += 1;
      if (QUALIFIED_STATUSES.has(l.status)) cur.qualified += 1;
      sourceMap.set(key, cur);
    }

    return {
      total,
      qualifiedCount,
      reviewedCount,
      qualifiedRatePct: total > 0 ? ((qualifiedCount / total) * 100).toFixed(1) : "0.0",
      qualifiedReviewedPct:
        reviewedCount > 0 ? ((qualifiedCount / reviewedCount) * 100).toFixed(1) : "0.0",
      waitingCount: newWaiting.length,
      overdueWaitingCount,
      respondedCount: responseHours.length,
      avgResponseHours,
      medianResponseHours,
      slaPct,
      sources: Array.from(sourceMap.values()).sort((a, b) => b.total - a.total),
    };
  }, [leads]);

  const filtered = leads.filter((l) => {
    const matchStatus = filterStatus === "ALL" || l.status === filterStatus;
    const matchSource = filterSource === "ALL" || (l.source || "DIRECT_WEB") === filterSource;
    return matchStatus && matchSource;
  });

  const quoteRateFromViews =
    funnel.productViews > 0
      ? `${Math.round((funnel.quoteAdds / funnel.productViews) * 100)}% lượt xem`
      : "Đang thu thập";
  const submitRateFromStarts =
    funnel.formStarts > 0
      ? `${Math.round((funnel.formSubmitSuccess / funnel.formStarts) * 100)}% hoàn tất form`
      : "Đang thu thập";

  return (
    <div className="flex flex-col gap-6">
      {/* 1. 4-STAGE WEBSITE CONVERSION FUNNEL (30 DAYS) */}
      <section className="bg-surface border border-outline rounded-md p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-title text-title-md text-on-surface">
              1. Phễu Chuyển đổi Website (30 ngày gần nhất)
            </h2>
            <p className="text-label-md text-on-surface-muted">
              Đếm tổng hợp 4 sự kiện ẩn danh không lưu thông tin định danh cá nhân cho tới khi khách chủ động bấm gửi.
            </p>
          </div>
          <span className="px-2.5 py-0.5 rounded bg-primary-container text-primary font-mono text-mono-sm">
            4 bước phễu chuẩn
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded border border-outline bg-surface-canvas p-4 flex flex-col gap-1">
            <span className="text-label-md text-on-surface-muted">
              Bước 1 · Xem sản phẩm
            </span>
            <strong className="font-headline text-headline-md text-on-surface tabular-nums">
              {funnel.productViews}
            </strong>
            <span className="text-label-sm text-on-surface-subtle font-mono">
              product_view
            </span>
          </div>

          <div className="rounded border border-outline bg-surface-canvas p-4 flex flex-col gap-1">
            <span className="text-label-md text-on-surface-muted">
              Bước 2 · Thêm báo giá
            </span>
            <strong className="font-headline text-headline-md text-on-surface tabular-nums">
              {funnel.quoteAdds}
            </strong>
            <span className="text-label-sm text-primary font-medium">
              {quoteRateFromViews} · <span className="font-mono">quote_add</span>
            </span>
          </div>

          <div className="rounded border border-outline bg-surface-canvas p-4 flex flex-col gap-1">
            <span className="text-label-md text-on-surface-muted">
              Bước 3 · Bắt đầu điền form
            </span>
            <strong className="font-headline text-headline-md text-on-surface tabular-nums">
              {funnel.formStarts}
            </strong>
            <span className="text-label-sm text-on-surface-subtle font-mono">
              form_start
            </span>
          </div>

          <div className="rounded border border-primary/35 bg-primary-container/35 p-4 flex flex-col gap-1">
            <span className="text-label-md text-on-primary-container font-medium">
              Bước 4 · Gửi thành công
            </span>
            <strong className="font-headline text-headline-md text-primary tabular-nums">
              {funnel.formSubmitSuccess}
            </strong>
            <span className="text-label-sm text-primary font-semibold">
              {submitRateFromStarts} · <span className="font-mono">form_submit_success</span>
            </span>
          </div>
        </div>
        <p className="text-label-md text-on-surface-subtle">
          Liên hệ nhanh trên điện thoại (30 ngày): Gọi <strong className="tabular-nums text-on-surface">{funnel.callClicks ?? 0}</strong>
          {" · "}Zalo <strong className="tabular-nums text-on-surface">{funnel.zaloClicks ?? 0}</strong>
          {" · "}Nút Báo giá <strong className="tabular-nums text-on-surface">{funnel.quoteBarClicks ?? 0}</strong>
        </p>
      </section>

      {/* 2. QUALIFIED LEAD RATE, RESPONSE TIME SLA & LEAD SOURCE BREAKDOWN */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Qualified Lead Rate & Response Time KPIs */}
        <div className="lg:col-span-7 bg-surface border border-outline rounded-md p-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-title text-title-md text-on-surface">
              2. Tỷ lệ Lead Đủ Điều kiện &amp; Thời gian Phản hồi Thực tế
            </h2>
            <p className="text-label-md text-on-surface-muted">
              Thời gian phản hồi được ghi nhận tự động ngay khi nhân sự chuyển trạng thái Lead từ{" "}
              <code className="font-mono">NEW</code> sang đã liên hệ / thẩm định.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded border border-outline bg-surface-canvas flex flex-col gap-1">
              <span className="text-label-md text-on-surface-muted">
                Tỷ lệ Lead đủ điều kiện
              </span>
              <strong className="font-headline text-headline-md text-success tabular-nums">
                {metrics.qualifiedRatePct}%
              </strong>
              <span className="text-label-sm text-on-surface-subtle">
                {metrics.qualifiedCount} / {metrics.total} tổng Lead ({metrics.qualifiedReviewedPct}% nhóm đã thẩm định)
              </span>
            </div>

            <div className="p-4 rounded border border-outline bg-surface-canvas flex flex-col gap-1">
              <span className="text-label-md text-on-surface-muted">
                Thời gian phản hồi TB
              </span>
              <strong className="font-headline text-headline-md text-primary tabular-nums">
                {metrics.avgResponseHours !== null
                  ? formatDurationHours(metrics.avgResponseHours)
                  : "Chưa có"}
              </strong>
              <span className="text-label-sm text-on-surface-subtle">
                Trung vị:{" "}
                {metrics.medianResponseHours !== null
                  ? formatDurationHours(metrics.medianResponseHours)
                  : "—"}{" "}
                ({metrics.respondedCount} Lead đã phản hồi)
              </span>
            </div>

            <div className="p-4 rounded border border-outline bg-surface-canvas flex flex-col gap-1">
              <span className="text-label-md text-on-surface-muted">
                Phản hồi đúng hạn
              </span>
              <strong className="font-headline text-headline-md text-on-surface tabular-nums">
                {metrics.slaPct}%
              </strong>
              <span
                className={`text-label-sm font-medium ${
                  metrics.overdueWaitingCount > 0 ? "text-error" : "text-on-surface-subtle"
                }`}
              >
                Đang chờ phản hồi: {metrics.waitingCount}
                {metrics.overdueWaitingCount > 0
                  ? ` (${metrics.overdueWaitingCount} quá hạn)`
                  : " (0 quá hạn)"}
              </span>
            </div>
          </div>
        </div>

        {/* Lead Source Attribution Breakdown */}
        <div className="lg:col-span-5 bg-surface border border-outline rounded-md p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-md text-on-surface">
              3. Nguồn Khách hàng Tiềm năng
            </h2>
            {filterSource !== "ALL" && (
              <button
                type="button"
                onClick={() => setFilterSource("ALL")}
                className="text-label-sm text-primary underline"
              >
                Bỏ lọc nguồn
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
            {metrics.sources.map((src) => {
              const rate = src.total > 0 ? Math.round((src.qualified / src.total) * 100) : 0;
              const active = filterSource === src.source;
              return (
                <button
                  key={src.source}
                  type="button"
                  onClick={() => setFilterSource(active ? "ALL" : src.source)}
                  className={`p-2.5 rounded border text-left flex items-center justify-between gap-3 transition-colors ${
                    active
                      ? "border-primary bg-primary-container/40"
                      : "border-outline bg-surface-canvas hover:border-primary"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-body-sm font-medium text-on-surface truncate">
                      {src.label}
                    </p>
                    <p className="text-label-sm text-on-surface-muted font-mono">
                      {src.source} · Đủ ĐK: {src.qualified}/{src.total} ({rate}%)
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-surface border border-outline font-mono text-mono-sm font-semibold text-primary shrink-0">
                    {src.total} Lead
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {error && (
        <p role="alert" className="p-3 bg-error-container text-on-error-container rounded text-body-sm">
          {error}
        </p>
      )}

      {/* LOST REASON FORM */}
      {lostId && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleStatusChange(lostId, "LOST", reason);
          }}
          className="rounded border border-outline bg-surface p-4 space-y-3"
        >
          <label className="block text-body-sm font-medium text-on-surface">
            Ghi nhận lý do Lead chưa đủ điều kiện / dừng triển khai
            <textarea
              required
              maxLength={1000}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ví dụ: Chưa có kế hoạch ngân sách năm nay, sai nhóm sản phẩm..."
              className="block w-full rounded border border-outline-strong p-2.5 mt-1.5 text-body-sm"
            />
          </label>
          <div className="flex items-center gap-3">
            <button
              disabled={!!updatingId}
              className="px-4 py-2 bg-primary text-on-primary rounded text-label-md font-semibold"
            >
              Lưu lý do và trạng thái LOST
            </button>
            <button
              type="button"
              onClick={() => setLostId(null)}
              className="text-label-md text-on-surface-subtle hover:underline"
            >
              Hủy
            </button>
          </div>
        </form>
      )}

      {/* MANUAL OFFLINE LEAD LOGGING FORM */}
      {showManualForm && (
        <form
          onSubmit={handleCreateManualLead}
          className="bg-surface border border-primary/40 rounded-md p-5 grid grid-cols-1 md:grid-cols-3 gap-3 text-body-sm"
        >
          {guard.field}
              <div className="md:col-span-3 flex items-center justify-between border-b border-outline pb-2">
            <h3 className="font-title text-title-sm text-on-surface">
              Ghi nhận Lead từ Kênh Ngoại tuyến (Hotline, Hội thảo, Đối tác giới thiệu)
            </h3>
            <button
              type="button"
              onClick={() => setShowManualForm(false)}
              className="text-label-md text-on-surface-muted hover:text-on-surface"
            >
              Đóng ✕
            </button>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-label-md font-medium">Nguồn tiếp nhận *</span>
            <select
              value={manualSource}
              onChange={(e) => setManualSource(e.target.value as LeadSourceCode)}
              className="rounded border border-outline-strong px-2.5 py-1.5 bg-surface"
            >
              {OFFLINE_SOURCES.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md font-medium">Họ tên người liên hệ *</span>
            <input
              required
              minLength={2}
              value={manualName}
              onChange={(e) => setManualName(e.target.value)}
              placeholder="Ví dụ: Cô Trần Thu Hà"
              className="rounded border border-outline-strong px-2.5 py-1.5"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md font-medium">Số điện thoại *</span>
            <PhoneInput
              value={manualPhone}
              onChange={(e) => setManualPhone(e.target.value)}
              placeholder="0912..."
              className="rounded border border-outline-strong px-2.5 py-1.5"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md font-medium">Trường học / Đơn vị</span>
            <input
              value={manualOrg}
              onChange={(e) => setManualOrg(e.target.value)}
              placeholder="Tên trường hoặc doanh nghiệp"
              className="rounded border border-outline-strong px-2.5 py-1.5"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md font-medium">Nhóm nhu cầu</span>
            <select
              value={manualInterest}
              onChange={(e) => setManualInterest(e.target.value)}
              className="rounded border border-outline-strong px-2.5 py-1.5 bg-surface"
            >
              <option value="PRODUCT">Thiết bị / Bộ KIT</option>
              <option value="SOLUTION">Phòng Lab STEM</option>
              <option value="SERVICE">In 3D / Dịch vụ kỹ thuật</option>
              <option value="CUSTOM_RD">Thiết kế Mạch &amp; R&amp;D</option>
              <option value="UNSURE">Chưa rõ giải pháp — Cần tư vấn định hướng</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md font-medium">Ghi chú trao đổi</span>
            <input
              value={manualNote}
              onChange={(e) => setManualNote(e.target.value)}
              placeholder="Tóm tắt nội dung cuộc gọi / buổi gặp..."
              className="rounded border border-outline-strong px-2.5 py-1.5"
            />
          </label>
          <div className="md:col-span-3 flex justify-end gap-2 pt-1">
            <button
              type="submit"
              disabled={creatingManual}
              className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-deep text-label-md font-semibold"
            >
              {creatingManual ? "Đang lưu..." : "Lưu Lead & ghi nhận đã tiếp nhận"}
            </button>
          </div>
        </form>
      )}

      {/* FILTER BAR & ACTIONS */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {["ALL", ...LEAD_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded text-label-md font-medium ${
                filterStatus === st
                  ? "bg-primary text-on-primary"
                  : "bg-surface border border-outline text-on-surface-subtle hover:bg-surface-subtle"
              }`}
            >
              {st === "ALL" ? `Tất cả (${leads.length})` : st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Lọc theo nguồn khách hàng tiềm năng"
            value={filterSource}
            onChange={(e) => setFilterSource(e.target.value)}
            className="rounded border border-outline bg-surface px-3 py-1.5 text-label-md text-on-surface"
          >
            <option value="ALL">Tất cả nguồn Lead</option>
            {Object.entries(LEAD_SOURCE_LABELS).map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowManualForm((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-primary text-primary bg-surface hover:bg-primary-container text-label-md font-medium"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-title-sm">add_call</span>
            Ghi nhận Lead ngoại tuyến
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline bg-surface hover:bg-surface-subtle text-label-md font-medium text-on-surface"
          >
            <span aria-hidden="true"
              className={`material-symbols-outlined text-title-sm ${
                refreshing ? "animate-spin" : ""
              }`}
            >
              refresh
            </span>
            {refreshing ? "Đang cập nhật..." : "Làm mới"}
          </button>
        </div>
      </div>

      {/* LEADS TABLE WITH SOURCE ATTRIBUTION & RESPONSE TIME BADGES */}
      <div className="bg-surface border border-outline rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-canvas border-b border-outline text-label-md text-on-surface-muted">
              <tr>
                <th className="px-4 py-3">Mã Lead &amp; SLA</th>
                <th className="px-4 py-3">Khách hàng &amp; Nguồn</th>
                <th className="px-4 py-3">Thiết bị &amp; Nhu cầu</th>
                <th className="px-4 py-3">Phụ trách</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3">Chuyển trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-body-sm">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-on-surface-muted">
                    Không có yêu cầu nào khớp bộ lọc hiện tại.
                  </td>
                </tr>
              )}
              {filtered.map((lead) => {
                const reqItems = parseItems(lead.itemsJson);
                const createdMs = new Date(lead.createdAt).getTime();
                const respondedHours = lead.firstRespondedAt
                  ? Math.max(0, (new Date(lead.firstRespondedAt).getTime() - createdMs) / 3600000)
                  : null;
                const waitingHours =
                  lead.status === "NEW" ? Math.max(0, (Date.now() - createdMs) / 3600000) : null;
                const sourceLabelText =
                  LEAD_SOURCE_LABELS[lead.source] || lead.source || "Truy cập trực tiếp";

                return (
                  <tr key={lead.id} className="hover:bg-surface-canvas align-top">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-mono text-mono-sm text-primary font-semibold">
                        {lead.code}
                      </div>
                      <div className="text-label-sm text-on-surface-muted">
                        {formatDate(lead.createdAt)}
                      </div>
                      {respondedHours !== null ? (
                        <span
                          className={`inline-block mt-1 px-2 py-0.5 rounded text-label-sm font-medium ${
                            new Date(lead.firstRespondedAt!).getTime() <= deadlineMs(lead)
                              ? "bg-success/15 text-success"
                              : "bg-warning/20 text-on-surface"
                          }`}
                        >
                          Phản hồi: {formatDurationHours(respondedHours)}
                        </span>
                      ) : waitingHours !== null ? (
                        <span
                          className={`inline-block mt-1 px-2 py-0.5 rounded text-label-sm font-medium ${
                            Date.now() > deadlineMs(lead)
                              ? "bg-error-container text-on-error-container"
                              : "bg-primary-container text-primary"
                          }`}
                        >
                          Chờ phản hồi: {formatDurationHours(waitingHours)}
                        </span>
                      ) : null}
                    </td>

                    <td className="px-4 py-3 max-w-xs">
                      <div className="font-medium text-on-surface">{lead.organization}</div>
                      <div className="text-label-md text-on-surface-subtle">
                        {lead.contactName} · {lead.phone}
                      </div>
                      {lead.email && (
                        <div className="text-label-sm text-on-surface-muted">{lead.email}</div>
                      )}
                      <div className="mt-1.5 flex flex-col gap-0.5">
                        <span className="w-fit px-2 py-0.5 rounded bg-surface-subtle border border-outline text-label-sm font-medium text-on-surface">
                          Nguồn: {sourceLabelText}
                        </span>
                        {lead.sourceDetail && (
                          <span className="text-label-sm text-on-surface-muted break-words">
                            {lead.sourceDetail}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3 max-w-md">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-surface-subtle text-on-surface-subtle text-label-sm font-medium">
                          {INTEREST_BADGES[lead.interestType] || lead.interestType}
                        </span>
                        <span className="text-label-md font-medium text-primary-deep">
                          Ngân sách: {lead.budgetRange || "Chưa xác định"}
                        </span>
                        {QUALIFIED_STATUSES.has(lead.status) && (
                          <span className="px-2 py-0.5 rounded bg-success/15 text-success text-label-sm font-semibold">
                            Đủ điều kiện
                          </span>
                        )}
                      </div>
                      <p className="text-body-sm text-on-surface-subtle mt-1 whitespace-pre-line">{lead.message}</p>
                      {orders.filter(o=>o.code===lead.code).map(o=><div key={o.code} className="my-3 space-y-2">
                        {o.filename&&<a href={"/api/model-orders/"+o.code} className="block text-primary underline break-all">Tải hồ sơ · {o.filename}</a>}
                        <label>Tiến độ mô hình
                          <select className="block rounded border p-2" defaultValue={o.stage} onChange={async e=>{
                            const el=e.currentTarget
                            el.disabled=true
                            try{
                              const res=await fetch("/api/model-orders/"+o.code,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({stage:el.value})})
                              if(!res.ok)throw Error()
                              el.dataset.saved=el.value
                            }catch{el.value=el.dataset.saved||o.stage;alert("Chưa cập nhật được tiến độ.")}
                            finally{el.disabled=false}
                          }}>{stages.map(s=><option key={s}>{s}</option>)}</select>
                        </label>
                      </div>)}
                      {lead.lostReason && lead.status === "LOST" && (
                        <p className="text-label-sm text-error mt-1">
                          Lý do dừng: {lead.lostReason}
                        </p>
                      )}
                      {reqItems.length > 0 && (
                        <div className="mt-2 flex flex-col gap-1.5">
                          {reqItems.map((it) => (
                            <div
                              key={it.sku}
                              className="px-2.5 py-1.5 rounded bg-primary-container text-on-primary-container text-label-sm flex flex-col gap-0.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span>
                                  <span className="font-mono font-semibold">{it.sku}</span> ·{" "}
                                  {it.name}
                                </span>
                                <span className="font-mono font-semibold shrink-0">
                                  ×{it.qty}
                                </span>
                              </div>
                              {it.note && (
                                <span className="text-on-surface-subtle italic">
                                  Ghi chú: {it.note}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap text-on-surface-subtle">
                      <select
                        aria-label={`Người phụ trách ${lead.code}`}
                        value={lead.assignedToId || ""}
                        disabled={updatingId === lead.id}
                        className="max-w-44 rounded border border-outline px-2 py-1 text-label-md bg-surface"
                        onChange={async (e) => {
                          const assignedToId = e.target.value || null;
                          setUpdatingId(lead.id);
                          setError("");
                          try {
                            const res = await fetch("/api/leads", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ id: lead.id, assignedToId }),
                            });
                            if (!res.ok) throw new Error();
                            const updatedLead: LeadRow = await res.json();
                            setLeads((prev) =>
                              prev.map((l) => (l.id === lead.id ? updatedLead : l))
                            );
                          } catch {
                            setError("Không thể đổi người phụ trách. Vui lòng thử lại.");
                          } finally {
                            setUpdatingId(null);
                          }
                        }}
                      >
                        <option value="">Chưa phân bổ</option>
                        {users.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge status={lead.status} />
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      <select
                        aria-label={`Trạng thái ${lead.code}`}
                        disabled={updatingId === lead.id}
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                        className="rounded border border-outline-strong px-2.5 py-1 text-label-md bg-surface focus:border-primary focus:ring-1 focus:ring-primary"
                      >
                        {LEAD_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
