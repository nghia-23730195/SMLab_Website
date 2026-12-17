import { requireModule } from "@/lib/require-module";
import React from "react";
import { prisma } from "@/lib/prisma";
import { ensureShopColumns } from "@/lib/shop-server";
import { OrdersClient, type OrderRow } from "@/components/admin/OrdersClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ highlight?: string }> }) {
  await requireModule("m10:read");
  await ensureShopColumns();
  const [orders, { highlight }] = await Promise.all([
    prisma.salesOrder.findMany({ include: { customer: { select: { name: true, code: true } } }, orderBy: { createdAt: "desc" }, take: 300 }),
    searchParams,
  ]);
  const rows: OrderRow[] = orders.map((o) => ({
    id: o.id, code: o.code, status: o.status, channel: o.channel, createdAt: o.createdAt.toISOString(), deliveryDate: o.deliveryDate.toISOString(),
    customerName: o.customer.name, customerCode: o.customer.code, contactName: o.contactName, contactPhone: o.contactPhone, contactEmail: o.contactEmail,
    shippingMethod: o.shippingMethod, shippingAddress: o.shippingAddress, paymentMethod: o.paymentMethod, paymentStatus: o.paymentStatus,
    subtotalVnd: Number(o.subtotalVnd), shippingFeeVnd: Number(o.shippingFeeVnd), totalVnd: Number(o.totalVnd), note: o.note,
    accessToken: o.accessToken, items: JSON.parse(o.itemsJson || "[]"),
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M10 · SALES ORDER MANAGEMENT</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">Quản lý Đơn hàng &amp; Giao vận</h1>
        <p className="text-body-sm text-on-surface-subtle mt-1">Đơn web trừ tồn kho khi chuyển sang &ldquo;Đã xác nhận&rdquo; và hoàn kho nếu hủy sau đó. Khách có email sẽ nhận thư khi đơn đổi trạng thái.</p>
      </div>
      <OrdersClient initial={rows} highlight={highlight || ""} />
    </div>
  );
}
