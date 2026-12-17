"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PhoneInput } from "./PhoneInput";
import { useFormGuard } from "./useFormGuard";
import { useShopCart, type CartLine } from "./ShopCartContext";
import { formatVnd } from "@/lib/format";
import { MAX_LINE_QTY, PAYMENT_METHODS, SHIPPING_METHODS, STOCK_LABELS, type StockState } from "@/lib/shop";
import { trackEvent } from "@/lib/analytics";

type Live = { sku: string; available: boolean; stock: StockState; stockQty: number; priceVnd: number; name: string; unit: string; imageUrl: string | null; slug: string };
type Done = { code: string; orderUrl: string; subtotalVnd: number; emailed: boolean; shippingLabel: string; paymentLabel: string };

const field = "w-full min-h-11 rounded border border-outline-strong bg-surface px-3";

export function CartCheckout({ hotline, workshopAddress }: { hotline: string; workshopAddress: string }) {
  const { lines, hydrated, setQty, remove, clear, refresh, subtotal } = useShopCart();
  const guard = useFormGuard();
  const [live, setLive] = useState<Record<string, Live>>({});
  const [checked, setChecked] = useState(false);
  const [priceChanged, setPriceChanged] = useState(false);
  const [shipping, setShipping] = useState<keyof typeof SHIPPING_METHODS>("PICKUP_WORKSHOP");
  const [payment, setPayment] = useState<keyof typeof PAYMENT_METHODS>("COD");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<Done | null>(null);
  const started = useRef(false);
  const errorRef = useRef<HTMLDivElement>(null);

  // Lấy giá và tồn kho mới nhất từ máy chủ mỗi khi mở giỏ.
  const skuKey = lines.map((l) => l.sku).sort().join(",");
  useEffect(() => {
    if (!hydrated) return;
    if (!skuKey) { setChecked(true); return; }
    let active = true;
    fetch(`/api/shop/prices?skus=${encodeURIComponent(skuKey)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { items: Live[] }) => {
        if (!active) return;
        const map = Object.fromEntries(data.items.map((i) => [i.sku, i]));
        setLive(map);
        let changed = false;
        const fresh: CartLine[] = lines.map((l) => {
          const i = map[l.sku];
          if (!i) return l;
          if (i.priceVnd !== l.priceVnd) changed = true;
          return { ...l, name: i.name, unit: i.unit, priceVnd: i.priceVnd, imageUrl: i.imageUrl, slug: i.slug };
        });
        if (changed) { setPriceChanged(true); refresh(fresh); }
        setChecked(true);
      })
      .catch(() => setChecked(true));
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, skuKey]);

  const unavailable = lines.filter((l) => live[l.sku] && !live[l.sku].available);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const form = new FormData(e.currentTarget);
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/shop/orders", {
        method: "POST",
        headers: { ...guard.headers(), "Content-Type": "application/json" },
        body: JSON.stringify({
          contactName: String(form.get("contactName") || ""),
          phone: String(form.get("phone") || ""),
          email: String(form.get("email") || ""),
          organization: String(form.get("organization") || ""),
          shippingMethod: shipping,
          address: String(form.get("address") || ""),
          paymentMethod: payment,
          note: String(form.get("note") || ""),
          items: lines.map((l) => ({ sku: l.sku, qty: l.qty })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Chưa gửi được đơn hàng. Vui lòng thử lại.");
        errorRef.current?.focus();
        return;
      }
      trackEvent("form_submit_success");
      setDone(data);
      clear();
      window.scrollTo({ top: 0 });
    } catch {
      setError("Mất kết nối. Thông tin trong giỏ vẫn được giữ, bạn có thể gửi lại.");
      errorRef.current?.focus();
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <section role="status" className="flex flex-col gap-4 rounded-lg border border-success/40 bg-success-container p-6 text-on-success-container">
        <h2 className="font-headline text-headline-sm">Đã nhận đơn hàng {done.code}</h2>
        <p className="text-body-md">
          Tạm tính <strong>{formatVnd(done.subtotalVnd)}</strong> · {done.shippingLabel} · {done.paymentLabel}.
          {" "}Nhân viên SM-LAB sẽ gọi xác nhận đơn{done.paymentLabel.includes("Chuyển khoản") ? ", gửi thông tin chuyển khoản" : ""} và báo phí giao hàng (nếu có) trong giờ làm việc.
          {done.emailed ? " Email xác nhận đã được gửi (kiểm tra cả hộp thư Spam)." : ""}
        </p>
        <p className="text-body-sm">Lưu lại liên kết dưới đây để theo dõi đơn. Ai có liên kết này đều xem được đơn hàng.</p>
        <div className="flex flex-wrap gap-3">
          <Link href={done.orderUrl} className="inline-flex min-h-11 items-center rounded bg-primary px-5 font-semibold text-on-primary">Xem và theo dõi đơn hàng</Link>
          <Link href="/linh-kien" className="inline-flex min-h-11 items-center rounded border border-primary bg-surface px-5 font-semibold text-primary">Tiếp tục mua</Link>
        </div>
      </section>
    );
  }

  if (!lines.length) {
    return (
      <section aria-busy={!hydrated} className="relative rounded-lg border border-dashed border-outline-strong bg-surface p-8 text-center">
        {!hydrated && <p role="status" className="absolute inset-0 grid place-items-center">Đang tải giỏ hàng…</p>}
        <div className={hydrated ? undefined : "invisible"}>
        <h2 className="font-title text-title-md text-on-surface">Giỏ hàng đang trống</h2>
        <p className="mt-2 text-body-md text-on-surface-subtle">Chọn linh kiện hoặc mô hình STEM để bắt đầu.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link href="/linh-kien" className="inline-flex min-h-11 items-center rounded bg-primary px-5 font-semibold text-on-primary">Xem linh kiện</Link>
          <Link href="/san-pham?category=STEM_MODEL" className="inline-flex min-h-11 items-center rounded border border-primary px-5 font-semibold text-primary">Xem mô hình STEM</Link>
        </div>
        </div>
      </section>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <section aria-labelledby="cart-lines" className="flex flex-col gap-3 lg:col-span-7">
        <h2 id="cart-lines" className="sr-only">Sản phẩm trong giỏ</h2>
        {priceChanged && <p role="status" className="rounded border border-warning/40 bg-warning/10 p-3 text-body-sm">Giá một số sản phẩm vừa được cập nhật theo bảng giá mới nhất.</p>}
        <ul className="divide-y divide-outline rounded-lg border border-outline bg-surface">
          {lines.map((l) => {
            const info = live[l.sku];
            const off = info && !info.available;
            return (
              <li key={l.sku} className={`flex gap-3 p-4 ${off ? "opacity-70" : ""}`}>
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded bg-surface-subtle">
                  {l.imageUrl ? <img src={l.imageUrl} alt="" className="h-full w-full object-contain" /> : null}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link href={l.slug ? `/san-pham/${l.slug}` : "/linh-kien"} className="font-title text-title-sm text-on-surface hover:text-primary hover:underline">{l.name}</Link>
                    <button type="button" onClick={() => remove(l.sku)} aria-label={`Xóa ${l.name} khỏi giỏ`} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded text-on-surface-subtle hover:bg-surface-subtle">
                      <span aria-hidden="true" className="material-symbols-outlined">delete</span>
                    </button>
                  </div>
                  <span className="font-mono text-mono-sm text-on-surface-muted">{l.sku} · {formatVnd(l.priceVnd)} / {l.unit.toLowerCase()}</span>
                  {off ? <span className="text-body-sm font-semibold text-error">Sản phẩm này hiện không còn bán, vui lòng xóa khỏi giỏ.</span>
                    : info && (info.stock === "OUT" || info.stockQty < l.qty) ? <span className="text-body-sm text-on-surface-subtle">{info.stock === "OUT" ? STOCK_LABELS.OUT : `Hiện có ${info.stockQty}, phần còn lại đặt trước`}</span> : null}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="inline-flex items-center max-md:gap-2 rounded border border-outline-strong">
                      <button type="button" onClick={() => setQty(l.sku, l.qty - 1)} disabled={l.qty <= 1} aria-label={`Giảm số lượng ${l.name}`} className="min-h-11 min-w-11 disabled:opacity-40">−</button>
                      <input aria-label={`Số lượng ${l.name}`} type="number" inputMode="numeric" min={1} max={MAX_LINE_QTY} value={l.qty}
                        onChange={(e) => setQty(l.sku, Number(e.target.value))} className="w-14 min-h-11 border-x border-outline-strong text-center font-mono tabular-nums" />
                      <button type="button" onClick={() => setQty(l.sku, l.qty + 1)} aria-label={`Tăng số lượng ${l.name}`} className="min-h-11 min-w-11">+</button>
                    </div>
                    <strong className="font-mono tabular-nums text-on-surface">{formatVnd(l.qty * l.priceVnd)}</strong>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center justify-between rounded-lg border border-outline bg-surface p-4">
          <span className="text-body-md">Tạm tính ({lines.reduce((s, l) => s + l.qty, 0)} sản phẩm)</span>
          <strong className="font-headline text-title-lg text-primary tabular-nums">{formatVnd(subtotal)}</strong>
        </div>
        <p className="text-body-sm text-on-surface-subtle">Phí giao hàng (nếu chọn giao tận nơi) được báo khi nhân viên gọi xác nhận. Cần hóa đơn hoặc mua số lượng lớn cho trường, ghi rõ trong phần ghi chú.</p>
        <Link href="/linh-kien" className="inline-flex min-h-11 w-fit items-center font-semibold text-primary hover:underline">← Tiếp tục chọn linh kiện</Link>
      </section>

      <form onSubmit={submit} onFocus={() => { if (!started.current) { started.current = true; trackEvent("form_start"); } }}
        className="flex flex-col gap-4 rounded-lg border border-outline bg-surface p-5 lg:col-span-5 lg:self-start lg:sticky lg:top-24">
        <h2 className="font-title text-title-md text-on-surface">Thông tin đặt hàng</h2>
        {guard.field}
        <label className="flex flex-col gap-1"><span className="text-label-md">Họ và tên *</span>
          <input name="contactName" required minLength={2} maxLength={120} autoComplete="name" className={field} /></label>
        <label className="flex flex-col gap-1"><span className="text-label-md">Số điện thoại *</span>
          <PhoneInput className={field} placeholder="09xx xxx xxx" /></label>
        <label className="flex flex-col gap-1"><span className="text-label-md">Email (để nhận xác nhận đơn)</span>
          <input name="email" type="email" autoComplete="email" maxLength={160} className={field} /></label>
        <label className="flex flex-col gap-1"><span className="text-label-md">Trường / đơn vị (nếu có)</span>
          <input name="organization" maxLength={160} autoComplete="organization" className={field} /></label>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-label-md">Nhận hàng</legend>
          {(Object.entries(SHIPPING_METHODS) as [keyof typeof SHIPPING_METHODS, string][]).map(([k, v]) => (
            <label key={k} className="flex min-h-11 cursor-pointer items-center gap-2 rounded border border-outline px-3 has-[:checked]:border-primary has-[:checked]:bg-primary-container/40">
              <input type="radio" name="shipping" value={k} checked={shipping === k} onChange={() => setShipping(k)} />
              <span>{v}</span>
            </label>
          ))}
          {shipping === "PICKUP_WORKSHOP" && <p className="text-body-sm text-on-surface-subtle">{workshopAddress}</p>}
          {shipping === "DELIVERY" && (
            <label className="flex flex-col gap-1"><span className="text-label-md">Địa chỉ giao hàng *</span>
              <textarea name="address" required minLength={10} maxLength={400} rows={2} autoComplete="street-address" className={field + " py-2"} placeholder="Số nhà, đường, phường/xã, tỉnh/thành" /></label>
          )}
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-label-md">Thanh toán</legend>
          {(Object.entries(PAYMENT_METHODS) as [keyof typeof PAYMENT_METHODS, string][]).map(([k, v]) => (
            <label key={k} className="flex min-h-11 cursor-pointer items-center gap-2 rounded border border-outline px-3 has-[:checked]:border-primary has-[:checked]:bg-primary-container/40">
              <input type="radio" name="payment" value={k} checked={payment === k} onChange={() => setPayment(k)} />
              <span>{v}</span>
            </label>
          ))}
          {payment === "BANK_TRANSFER" && <p className="text-body-sm text-on-surface-subtle">Thông tin chuyển khoản được gửi khi nhân viên xác nhận đơn. Chỉ chuyển khoản tới tài khoản đứng tên công ty SM-LAB.</p>}
        </fieldset>

        <label className="flex flex-col gap-1"><span className="text-label-md">Ghi chú</span>
          <textarea name="note" maxLength={1000} rows={3} className={field + " py-2"} placeholder="Ví dụ: cần xuất hóa đơn, mua cho cả lớp 40 học sinh, cần trước ngày…" /></label>

        <div ref={errorRef} tabIndex={-1} role="alert" aria-live="assertive" className={error ? "rounded border border-error/40 bg-error/10 p-3 text-body-sm text-on-surface" : "sr-only"}>{error}</div>

        <button type="submit" disabled={sending || !checked || unavailable.length > 0}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded bg-primary px-5 font-label text-label-lg font-semibold text-on-primary hover:bg-primary-deep disabled:opacity-50">
          {sending ? "Đang gửi…" : `Đặt hàng · ${formatVnd(subtotal)}`}
        </button>
        <p className="text-label-md text-on-surface-subtle">
          Đặt hàng là đồng ý để SM-LAB dùng thông tin trên để xác nhận và giao hàng, theo <Link href="/chinh-sach-du-lieu" className="text-primary underline">chính sách dữ liệu</Link>. Cần hỗ trợ: <a href={`tel:${hotline.replace(/[^\d+]/g, "")}`} className="font-mono text-primary underline">{hotline}</a>.
        </p>
      </form>
    </div>
  );
}
