"use client";

import React, { useMemo, useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDate, formatVnd } from "@/lib/format";
import { ORDER_STATUS_LABELS, PAYMENT_METHODS, SHIPPING_METHODS } from "@/lib/shop";

type Item = { sku: string; name: string; qty: number; unitPriceVnd?: number; lineTotalVnd?: number; backorder?: boolean };
export type OrderRow = {
  id: string; code: string; status: string; channel: string; createdAt: string; deliveryDate: string;
  customerName: string; customerCode: string; contactName: string | null; contactPhone: string | null; contactEmail: string | null;
  shippingMethod: string | null; shippingAddress: string; paymentMethod: string | null; paymentStatus: string;
  subtotalVnd: number; shippingFeeVnd: number; totalVnd: number; note: string | null; accessToken: string | null; items: Item[];
};

const NEXT: Record<string, { status: string; label: string }[]> = {
  PENDING: [{ status: "CONFIRMED", label: "Xác nhận đơn" }, { status: "CANCELLED", label: "Hủy đơn" }],
  CONFIRMED: [{ status: "READY_TO_SHIP", label: "Đã gửi / sẵn sàng nhận" }, { status: "CANCELLED", label: "Hủy đơn" }],
  IN_PRODUCTION: [{ status: "READY_TO_SHIP", label: "Đã gửi / sẵn sàng nhận" }, { status: "CANCELLED", label: "Hủy đơn" }],
  READY_TO_SHIP: [{ status: "DELIVERED", label: "Đã giao xong" }, { status: "CANCELLED", label: "Hủy đơn" }],
};

export function OrdersClient({ initial, highlight }: { initial: OrderRow[]; highlight: string }) {
  const [orders, setOrders] = useState(initial);
  const [channel, setChannel] = useState<"" | "WEB_SHOP" | "B2B" | "CRM">("");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState(highlight);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const visible = useMemo(() => orders.filter((o) => (!channel || o.channel === channel) && (!status || o.status === status)), [orders, channel, status]);
  const pending = orders.filter((o) => o.channel === "WEB_SHOP" && o.status === "PENDING").length;

  async function update(o: OrderRow, body: Record<string, unknown>, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(o.id); setMessage("");
    try {
      const res = await fetch("/api/shop/orders", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: o.id, ...body }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setMessage(data.error || "Không cập nhật được đơn hàng."); return; }
      setOrders((rows) => rows.map((r) => (r.id === o.id ? { ...r, status: data.status, paymentStatus: data.paymentStatus, shippingFeeVnd: data.shippingFeeVnd, totalVnd: data.totalVnd } : r)));
      setMessage(`Đã cập nhật ${o.code}.`);
    } finally { setBusy(""); }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3 text-body-sm">
        <select aria-label="Kênh" value={channel} onChange={(e) => setChannel(e.target.value as typeof channel)} className="min-h-10 rounded border border-outline-strong px-2">
          <option value="">Tất cả kênh</option><option value="WEB_SHOP">Đơn web (linh kiện, mô hình)</option><option value="CRM">Đơn từ tư vấn</option><option value="B2B">Đơn dự án B2B</option>
        </select>
        <select aria-label="Trạng thái" value={status} onChange={(e) => setStatus(e.target.value)} className="min-h-10 rounded border border-outline-strong px-2">
          <option value="">Mọi trạng thái</option>
          {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        {pending > 0 && <span className="rounded-full bg-warning/15 px-3 py-1 font-semibold">{pending} đơn web chờ xác nhận</span>}
        <span role="status" className="text-primary">{message}</span>
      </div>

      <div className="overflow-x-auto rounded-md border border-outline bg-surface">
        <table className="w-full border-collapse text-left">
          <thead className="border-b border-outline bg-surface-canvas text-label-md text-on-surface-muted">
            <tr>
              <th className="px-4 py-3">Mã đơn</th><th className="px-4 py-3">Khách hàng</th><th className="px-4 py-3 text-right">Tổng</th>
              <th className="px-4 py-3">Thanh toán</th><th className="px-4 py-3">Trạng thái</th><th className="px-4 py-3"><span className="sr-only">Chi tiết</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline text-body-sm">
            {visible.map((o) => {
              const web = o.channel === "WEB_SHOP";
              const expanded = open === o.code;
              return (
                <FragmentRow key={o.id}>
                  <tr className={o.code === highlight ? "bg-primary-container/30" : "hover:bg-surface-canvas"}>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="font-mono text-mono-sm text-primary">{o.code}</span>
                      <span className="block text-label-sm text-on-surface-muted">{web ? "Đơn web" : o.channel==="CRM"?"Tư vấn":"B2B"} · {formatDate(o.createdAt)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-on-surface">{o.contactName || o.customerName}</div>
                      <div className="text-label-sm text-on-surface-muted">{o.contactPhone ? <a className="font-mono underline" href={`tel:${o.contactPhone}`}>{o.contactPhone}</a> : o.customerCode} · {o.shippingMethod ? SHIPPING_METHODS[o.shippingMethod as keyof typeof SHIPPING_METHODS] : o.shippingAddress}</div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-medium tabular-nums">{formatVnd(o.totalVnd)}</td>
                    <td className="px-4 py-3">{web ? <><StatusBadge status={o.paymentStatus} /><span className="block text-label-sm text-on-surface-muted">{o.paymentMethod === "BANK_TRANSFER" ? "Chuyển khoản" : "COD"}</span></> : o.channel==="CRM"?<a className="text-primary" href={"/admin/leads/board?code="+encodeURIComponent(o.code.slice(3))}>{o.paymentStatus==="PAID"?"Đã thu đủ":o.paymentStatus==="PARTIAL"?"Đã thu một phần":"Chưa thu"} ↗</a>:"—"}</td>
                    <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? "" : o.code)} className="min-h-10 rounded border border-outline px-3 text-label-md hover:border-primary">{expanded ? "Thu gọn" : "Chi tiết"}</button>
                    </td>
                  </tr>
                  {expanded && (
                    <tr className="bg-surface-canvas">
                      <td colSpan={6} className="px-4 py-4">
                        <div className="grid gap-4 lg:grid-cols-2">
                          <div>
                            <h3 className="mb-2 font-title text-title-sm">Sản phẩm</h3>
                            <ul className="divide-y divide-outline rounded border border-outline bg-surface">
                              {o.items.map((i) => (
                                <li key={i.sku} className="flex justify-between gap-2 p-2">
                                  <span>{i.qty} × {i.name} <span className="font-mono text-on-surface-muted">({i.sku})</span>{i.backorder ? <em className="ml-1 text-warning">đặt trước</em> : null}</span>
                                  <span className="font-mono tabular-nums">{i.lineTotalVnd !== undefined ? formatVnd(i.lineTotalVnd) : ""}</span>
                                </li>
                              ))}
                            </ul>
                            {o.note && <p className="mt-2"><strong>Ghi chú khách:</strong> {o.note}</p>}
                          </div>
                          {web && (
                            <div className="flex flex-col gap-3">
                              <p><strong>Liên hệ:</strong> {o.contactName} · {o.contactPhone}{o.contactEmail ? ` · ${o.contactEmail}` : ""}</p>
                              <p><strong>Nhận hàng:</strong> {o.shippingMethod === "DELIVERY" ? o.shippingAddress : SHIPPING_METHODS[o.shippingMethod as keyof typeof SHIPPING_METHODS]}</p>
                              <p><strong>Thanh toán:</strong> {PAYMENT_METHODS[o.paymentMethod as keyof typeof PAYMENT_METHODS]} · Tạm tính {formatVnd(o.subtotalVnd)}</p>
                              <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); const v = Number(new FormData(e.currentTarget).get("fee")); update(o, { shippingFeeVnd: Math.max(0, Math.round(v)) }); }}>
                                <label className="flex flex-col gap-1">Phí giao hàng (đ)
                                  <input name="fee" type="number" min={0} step={1000} defaultValue={o.shippingFeeVnd} className="min-h-10 w-36 rounded border border-outline-strong px-2 font-mono" /></label>
                                <button disabled={busy === o.id} className="min-h-10 rounded border border-primary px-3 font-semibold text-primary disabled:opacity-50">Lưu phí</button>
                              </form>
                              <div className="flex flex-wrap gap-2">
                                {(NEXT[o.status] || []).map((n) => (
                                  <button key={n.status} type="button" disabled={busy === o.id}
                                    onClick={() => update(o, { status: n.status }, n.status === "CANCELLED" ? `Hủy đơn ${o.code}? Nếu đã trừ kho, hệ thống sẽ hoàn kho.` : undefined)}
                                    className={`min-h-10 rounded px-3 font-semibold disabled:opacity-50 ${n.status === "CANCELLED" ? "border border-error text-error" : "bg-primary text-on-primary"}`}>{n.label}</button>
                                ))}
                                {o.paymentStatus !== "PAID" && o.status !== "CANCELLED" && (
                                  <button type="button" disabled={busy === o.id} onClick={() => update(o, { paymentStatus: "PAID" })} className="min-h-10 rounded border border-success px-3 font-semibold text-on-success-container disabled:opacity-50">Đánh dấu đã thanh toán</button>
                                )}
                                {o.accessToken && <a href={`/don-hang/${o.code}?token=${o.accessToken}`} target="_blank" rel="noopener" className="inline-flex min-h-10 items-center rounded border border-outline px-3">Trang theo dõi của khách ↗</a>}
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </FragmentRow>
              );
            })}
            {!visible.length && <tr><td colSpan={6} className="px-4 py-8 text-center text-on-surface-subtle">Chưa có đơn hàng phù hợp.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FragmentRow({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
