import { pageFrame, pageTitle, primaryButton } from "@/components/PageFrame"
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Mô hình STEM, bộ KIT và thiết bị thực hành",
  "Mô hình STEM cho tiểu học, THCS, THPT; bộ KIT IoT, Robotics và thiết bị phòng Lab. Xem 3D, giá, thông số và đặt mua hoặc nhận báo giá theo số lượng.",
  "/san-pham"
);
import React from "react";
import Link from "next/link";
import { prisma, serializeData } from "@/lib/prisma";
import { ProductCatalogClient } from "@/components/ProductCatalogClient";
import { ViewContextTracker } from "@/components/ViewContextTracker";

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    audience?: string;
    app?: string;
    focus?: string;
  }>;
}) {
  const [products, resolvedParams] = await Promise.all([
    prisma.product.findMany({
      where: { status: "PUBLISHED", category: { not: "COMPONENT" } },
      select: {
        priceVnd:true, stockQty:true, minStockQty:true,
        id:true, sku:true, slug:true, name:true, category:true, summary:true,
        description:true, unit:true, imageUrl:true, audienceJson:true,
        specsJson:true, fulfillmentJson:true, featured:true,
      },
      orderBy: [{ featured: "desc" }, { createdAt: "asc" }],
    }),
    searchParams,
  ]);

  return (
    <div className={pageFrame}>
      <ViewContextTracker
        interestType="PRODUCT"
        label="Danh mục Thiết bị STEM, Điện tử IoT & Robotics"
      />
      <div className="flex flex-col gap-2">
        <h1 className={pageTitle}>Mô hình STEM và sản phẩm</h1>
        <p className="text-body-md text-on-surface-subtle">Sản phẩm có giá đặt mua ngay; thiết bị theo dự án thêm vào yêu cầu báo giá. Tìm linh kiện rời ở trang <Link href="/linh-kien" className="font-semibold text-primary underline">Linh kiện</Link>.</p>
      </div>

      <ProductCatalogClient
        products={serializeData(products)}
        initialFilters={resolvedParams}
      />

      {/* Quote Process Summary Strip on Catalog Page */}
      <section className="bg-surface border border-outline rounded-lg p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 flex flex-col gap-2">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Hướng dẫn nhận báo giá theo số lượng và cấu hình dự án
          </h2>
          <p className="text-body-sm text-on-surface-subtle">
            Báo giá được lập dựa trên số lượng thiết bị, phụ kiện mở rộng, địa điểm lắp đặt và nhu cầu tập huấn giáo viên/kỹ thuật viên. Ở lần liên hệ đầu tiên, Quý khách chỉ cần gửi{" "}
            <strong>họ tên, số điện thoại và danh sách thiết bị quan tâm</strong> — kỹ sư SM-LAB sẽ liên hệ xác nhận trong 1 ngày làm việc và gửi báo giá chi tiết trong 1–2 ngày làm việc.
          </p>
        </div>
        <div className="lg:col-span-4 flex lg:justify-end">
          <Link
            href="/lien-he?nhu-cau=PRODUCT&muc=Tư%20vấn%20cấu%20hình%20thiết%20bị%20theo%20số%20lượng"
            className={primaryButton+" whitespace-nowrap"}
          >
            Nhận tư vấn &amp; báo giá
            <span aria-hidden="true" className="material-symbols-outlined text-title-md">arrow_forward</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
