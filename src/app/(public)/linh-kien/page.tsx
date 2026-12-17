import Link from "next/link";
import { PageFrame } from "@/components/PageFrame";
import { ComponentCatalog } from "@/components/ComponentCatalog";
import { prisma } from "@/lib/prisma";
import { pageMetadata } from "@/lib/seo";
import { ensureShopColumns } from "@/lib/shop-server";
import { stockState } from "@/lib/shop";

export const metadata = pageMetadata(
  "Linh kiện điện tử: Arduino, ESP32, cảm biến, động cơ",
  "Mua linh kiện điện tử cho đồ án, mô hình STEM và dự án maker: vi điều khiển, cảm biến, động cơ, nguồn, module truyền thông. Có giá, tồn kho, nhận tại xưởng hoặc giao tận nơi.",
  "/linh-kien"
);

export const dynamic = "force-dynamic";

export default async function ComponentsPage({ searchParams }: { searchParams: Promise<{ q?: string; nhom?: string }> }) {
  await ensureShopColumns();
  const [rows, params] = await Promise.all([
    prisma.product.findMany({
      where: { status: "PUBLISHED", category: "COMPONENT" },
      select: { id: true, sku: true, slug: true, name: true, subcategory: true, summary: true, unit: true, priceVnd: true, imageUrl: true, stockQty: true, minStockQty: true, specsJson: true, featured: true },
      orderBy: [{ featured: "desc" }, { name: "asc" }],
    }),
    searchParams,
  ]);
  const products = rows.map((p) => {
    let specs = "";
    try { specs = Object.entries(JSON.parse(p.specsJson || "{}") as Record<string, unknown>).map(([k, v]) => `${k} ${v}`).join(" "); } catch { /* bỏ qua */ }
    return {
      id: p.id, sku: p.sku, slug: p.slug, name: p.name, group: p.subcategory || "", summary: p.summary, unit: p.unit,
      priceVnd: p.priceVnd, imageUrl: p.imageUrl, stockQty: Math.max(0, p.stockQty), stock: stockState(p.stockQty, p.minStockQty), specs,
    };
  });

  return (
    <PageFrame
      title="Linh kiện điện tử"
      description="Vi điều khiển, cảm biến, động cơ và phụ kiện cho đồ án, mô hình STEM và dự án maker. Giá đã gồm VAT nếu có ghi chú; phí giao hàng báo khi xác nhận đơn."
      actions={<Link href="/tu-van-mo-hinh" className="inline-flex min-h-11 items-center rounded border border-primary px-4 font-semibold text-primary hover:bg-primary-container">Cần tư vấn chọn linh kiện?</Link>}
    >
      <ComponentCatalog products={products} initialQuery={params.q || ""} initialGroup={params.nhom || ""} />
      <section className="grid gap-4 rounded-lg border border-outline bg-surface p-6 md:grid-cols-3">
        {[
          ["inventory_2", "Nhận tại xưởng hoặc giao tận nơi", "Nhận tại xưởng Hòa Lạc, văn phòng (theo lịch hẹn) hoặc giao hàng toàn quốc."],
          ["payments", "COD hoặc chuyển khoản", "Nhân viên gọi xác nhận đơn và báo phí giao trước khi gửi hàng."],
          ["school", "Giá theo lớp, theo trường", "Mua số lượng lớn cho lớp học hoặc câu lạc bộ: ghi chú trong đơn để được báo giá riêng."],
        ].map(([icon, title, text]) => (
          <div key={title} className="flex gap-3">
            <span aria-hidden="true" className="material-symbols-outlined text-primary text-headline-sm">{icon}</span>
            <div>
              <h2 className="font-title text-title-sm text-on-surface">{title}</h2>
              <p className="text-body-sm text-on-surface-subtle mt-1">{text}</p>
            </div>
          </div>
        ))}
      </section>
    </PageFrame>
  );
}
