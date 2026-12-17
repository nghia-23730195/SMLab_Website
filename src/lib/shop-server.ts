import crypto from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { MAX_LINE_QTY, isPurchasable } from "@/lib/shop";

let columnsReady: Promise<void> | undefined;

/**
 * Bổ sung các cột mới cho cơ sở dữ liệu đang chạy nếu chưa chạy `prisma db push`.
 * SQLite cho phép ADD COLUMN có giá trị mặc định mà không ảnh hưởng dữ liệu cũ.
 */
export function ensureShopColumns() {
  return (columnsReady ??= (async () => {
    const add = async (table: string, column: string, ddl: string) => {
      const cols = await prisma.$queryRawUnsafe<{ name: string }[]>(`PRAGMA table_info("${table}")`);
      if (!cols.some((c) => c.name === column)) await prisma.$executeRawUnsafe(`ALTER TABLE "${table}" ADD COLUMN ${ddl}`);
    };
    await add("Product", "subcategory", `"subcategory" TEXT`);
    for (const [col, ddl] of [
      ["channel", `"channel" TEXT NOT NULL DEFAULT 'B2B'`],
      ["contactName", `"contactName" TEXT`],
      ["contactPhone", `"contactPhone" TEXT`],
      ["contactEmail", `"contactEmail" TEXT`],
      ["shippingMethod", `"shippingMethod" TEXT`],
      ["paymentMethod", `"paymentMethod" TEXT`],
      ["paymentStatus", `"paymentStatus" TEXT NOT NULL DEFAULT 'UNPAID'`],
      ["subtotalVnd", `"subtotalVnd" BIGINT NOT NULL DEFAULT 0`],
      ["shippingFeeVnd", `"shippingFeeVnd" BIGINT NOT NULL DEFAULT 0`],
      ["note", `"note" TEXT`],
      ["accessToken", `"accessToken" TEXT`],
      ["stockApplied", `"stockApplied" BOOLEAN NOT NULL DEFAULT false`],
    ] as const) await add("SalesOrder", col, ddl);
  })().catch((e) => {
    columnsReady = undefined;
    throw e;
  }));
}

export function orderToken() {
  return crypto.randomBytes(12).toString("hex");
}

export function tokenMatches(expected: string | null | undefined, given: string | null | undefined) {
  if (!expected || !given) return false;
  const a = Buffer.from(expected), b = Buffer.from(given);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Cấp mã đơn DH-<năm>-<số thứ tự>, nối tiếp mã đơn đã có, an toàn khi nhiều đơn cùng lúc. */
export async function allocateOrderCode(tx: Prisma.TransactionClient = prisma) {
  const year = new Date().getFullYear();
  const key = `SALES_ORDER_${year}`;
  const prefix = `DH-${year}-`;
  // Lần đầu: bắt đầu sau số lớn nhất đang có (đơn B2B cũ dùng cùng dạng mã DH-năm-số).
  const rows = await tx.$queryRaw<{ value: number | bigint }[]>`
    INSERT INTO Sequence ("key","value") VALUES (${key}, COALESCE((
      SELECT MAX(CAST(SUBSTR(code, ${prefix.length + 1}) AS INTEGER)) FROM SalesOrder
      WHERE code LIKE ${prefix + "%"} AND SUBSTR(code, ${prefix.length + 1}) GLOB '[0-9]*'
    ), 0) + 1)
    ON CONFLICT("key") DO UPDATE SET "value" = "value" + 1
    RETURNING "value"`;
  return prefix + String(Number(rows[0].value)).padStart(3, "0");
}

export type PricedLine = { sku: string; name: string; unit: string; qty: number; unitPriceVnd: number; lineTotalVnd: number; backorder: boolean };

/**
 * Tính giá từ cơ sở dữ liệu (không tin giá gửi từ trình duyệt).
 * Trả về các dòng hợp lệ và danh sách mã không bán được.
 */
export async function priceCart(items: { sku: string; qty: number }[]) {
  const merged = new Map<string, number>();
  for (const i of items) merged.set(i.sku, Math.min(MAX_LINE_QTY, (merged.get(i.sku) || 0) + i.qty));
  const products = await prisma.product.findMany({
    where: { sku: { in: [...merged.keys()] } },
    select: { sku: true, name: true, unit: true, priceVnd: true, category: true, status: true, stockQty: true },
  });
  const bySku = new Map(products.map((p) => [p.sku, p]));
  const lines: PricedLine[] = [];
  const unavailable: string[] = [];
  for (const [sku, qty] of merged) {
    const p = bySku.get(sku);
    if (!p || !isPurchasable(p)) { unavailable.push(sku); continue; }
    lines.push({ sku, name: p.name, unit: p.unit, qty, unitPriceVnd: p.priceVnd, lineTotalVnd: p.priceVnd * qty, backorder: p.stockQty < qty });
  }
  const subtotal = lines.reduce((s, l) => s + l.lineTotalVnd, 0);
  return { lines, unavailable, subtotal };
}

/** Tìm khách theo số điện thoại; chưa có thì tạo khách lẻ mới (hiện trong CRM). */
export async function findOrCreateRetailCustomer(
  tx: Prisma.TransactionClient,
  c: { name: string; phone: string; email: string; organization: string; address: string }
) {
  const existing = await tx.customer.findFirst({ where: { contactPhone: c.phone }, orderBy: { createdAt: "asc" } });
  if (existing) return existing;
  const rows = await tx.$queryRaw<{ value: number | bigint }[]>`
    INSERT INTO Sequence ("key","value") VALUES ('RETAIL_CUSTOMER', 1)
    ON CONFLICT("key") DO UPDATE SET "value" = "value" + 1
    RETURNING "value"`;
  return tx.customer.create({
    data: {
      code: `KL-${String(Number(rows[0].value)).padStart(5, "0")}`,
      name: c.organization || c.name,
      type: "RETAIL",
      contactName: c.name,
      contactPhone: c.phone,
      contactEmail: c.email,
      address: c.address || null,
      status: "ACTIVE",
      notes: "Khách đặt hàng qua website",
    },
  });
}
