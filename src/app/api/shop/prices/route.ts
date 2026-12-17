import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isPurchasable, MAX_CART_LINES, stockState } from "@/lib/shop";

export const dynamic = "force-dynamic";

// Giá, tồn kho hiện tại cho các mã trong giỏ hàng: GET /api/shop/prices?skus=A,B,C
export async function GET(req: Request) {
  const skus = [...new Set((new URL(req.url).searchParams.get("skus") || "").split(",").map((s) => s.trim()).filter(Boolean))].slice(0, MAX_CART_LINES);
  if (!skus.length) return NextResponse.json({ items: [] });
  const products = await prisma.product.findMany({
    where: { sku: { in: skus } },
    select: { sku: true, slug: true, name: true, unit: true, priceVnd: true, imageUrl: true, category: true, status: true, stockQty: true, minStockQty: true },
  });
  const items = products.map((p) => ({
    sku: p.sku, slug: p.slug, name: p.name, unit: p.unit, priceVnd: p.priceVnd, imageUrl: p.imageUrl,
    stockQty: Math.max(0, p.stockQty), stock: stockState(p.stockQty, p.minStockQty), available: isPurchasable(p),
  }));
  return NextResponse.json({ items }, { headers: { "Cache-Control": "no-store" } });
}
