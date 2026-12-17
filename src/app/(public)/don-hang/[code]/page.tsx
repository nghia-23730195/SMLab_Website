import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageFrame, pageTitle } from "@/components/PageFrame";
import { prisma } from "@/lib/prisma";
import { formatDate, formatVnd } from "@/lib/format";
import { ORDER_STATUS_FLOW, ORDER_STATUS_LABELS, PAYMENT_METHODS, SHIPPING_METHODS } from "@/lib/shop";
import { ensureShopColumns, tokenMatches, type PricedLine } from "@/lib/shop-server";
import { getSiteSettings } from "@/lib/site-settings";

export const metadata: Metadata = { title: "Theo dõi đơn hàng | SM-LAB", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function OrderPage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ token?: string }> }) {
  const [{ code }, { token }] = await Promise.all([params, searchParams]);
  await ensureShopColumns();
  const order = await prisma.salesOrder.findUnique({ where: { code } });
  // Không tiết lộ đơn tồn tại hay không khi thiếu hoặc sai mã truy cập.
  if (!order || order.channel !== "WEB_SHOP" || !tokenMatches(order.accessToken, token)) notFound();
  const settings = await getSiteSettings();
  const lines = JSON.parse(order.itemsJson || "[]") as PricedLine[];
  const cancelled = order.status === "CANCELLED";
  const stepIndex = ORDER_STATUS_FLOW.indexOf(order.status as (typeof ORDER_STATUS_FLOW)[number]);

  return (
    <div className={pageFrame}>
      <div className="flex flex-col gap-1">
        <span className="font-mono text-mono-sm text-on-surface-muted">Đặt ngày {formatDate(order.createdAt)}</span>
        <h1 className={pageTitle}>Đơn hàng {order.code}</h1>
        <p className="text-body-md text-on-surface-subtle">Trạng thái: <strong className="text-on-surface">{ORDER_STATUS_LABELS[order.status] || order.status}</strong>{order.paymentStatus === "PAID" ? " · Đã thanh toán" : ""}</p>
      </div>

      {!cancelled && (
        <ol aria-label="Tiến trình đơn hàng" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {ORDER_STATUS_FLOW.map((s, i) => (
            <li key={s} aria-current={i === stepIndex ? "step" : undefined}
              className={`rounded-lg border p-3 text-body-sm ${i <= stepIndex ? "border-primary bg-primary-container/40 text-on-surface" : "border-outline bg-surface text-on-surface-subtle"}`}>
              <span className="block font-mono text-mono-sm">Bước {i + 1}</span>
              <strong>{ORDER_STATUS_LABELS[s]}</strong>
            </li>
          ))}
        </ol>
      )}
      {cancelled && <p className="rounded-lg border border-error/40 bg-error/10 p-4 text-body-md">Đơn hàng đã được hủy. Liên hệ {settings.hotline} nếu cần hỗ trợ.</p>}

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-lg border border-outline bg-surface lg:col-span-7">
          <h2 className="border-b border-outline p-4 font-title text-title-md">Sản phẩm</h2>
          <ul className="divide-y divide-outline">
            {lines.map((l) => (
              <li key={l.sku} className="flex items-start justify-between gap-3 p-4 text-body-sm">
                <span><strong className="text-on-surface">{l.name}</strong><br /><span className="font-mono text-on-surface-muted">{l.sku} · {l.qty} × {formatVnd(l.unitPriceVnd)}</span></span>
                <span className="font-mono tabular-nums">{formatVnd(l.lineTotalVnd)}</span>
              </li>
            ))}
          </ul>
          <dl className="grid grid-cols-2 gap-y-2 border-t border-outline p-4 text-body-sm">
            <dt>Tạm tính</dt><dd className="text-right font-mono tabular-nums">{formatVnd(order.subtotalVnd)}</dd>
            <dt>Phí giao hàng</dt><dd className="text-right font-mono tabular-nums">{order.shippingMethod === "DELIVERY" && order.status === "PENDING" && order.shippingFeeVnd === BigInt(0) ? "Báo khi xác nhận" : formatVnd(order.shippingFeeVnd)}</dd>
            <dt className="font-semibold">Tổng cộng</dt><dd className="text-right font-headline text-title-md text-primary tabular-nums">{formatVnd(order.totalVnd)}</dd>
          </dl>
        </section>
        <section className="flex flex-col gap-3 rounded-lg border border-outline bg-surface p-4 text-body-sm lg:col-span-5">
          <h2 className="font-title text-title-md">Nhận hàng và thanh toán</h2>
          <p><strong>Người nhận:</strong> {order.contactName} · {order.contactPhone}</p>
          <p><strong>Nhận hàng:</strong> {order.shippingMethod === "DELIVERY" ? `${SHIPPING_METHODS.DELIVERY}: ${order.shippingAddress}` : SHIPPING_METHODS[order.shippingMethod as keyof typeof SHIPPING_METHODS] || order.shippingAddress}</p>
          {order.shippingMethod === "PICKUP_WORKSHOP" && <p className="text-on-surface-subtle">{settings.workshopAddress}</p>}
          <p><strong>Thanh toán:</strong> {PAYMENT_METHODS[order.paymentMethod as keyof typeof PAYMENT_METHODS] || "—"}</p>
          <p><strong>Dự kiến:</strong> {formatDate(order.deliveryDate)}</p>
          {order.note && <p><strong>Ghi chú:</strong> {order.note}</p>}
          <p className="text-on-surface-subtle">Cần đổi thông tin hoặc hủy đơn? Gọi <a className="font-mono text-primary underline" href={`tel:${settings.hotline.replace(/[^\d+]/g, "")}`}>{settings.hotline}</a> và đọc mã đơn {order.code}.</p>
          <Link href="/linh-kien" className="inline-flex min-h-11 w-fit items-center font-semibold text-primary hover:underline">Tiếp tục mua linh kiện →</Link>
        </section>
      </div>
    </div>
  );
}
