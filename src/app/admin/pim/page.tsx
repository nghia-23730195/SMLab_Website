import React from "react";
import { prisma, serializeData } from "@/lib/prisma";
import { PimClient } from "@/components/admin/PimClient";

export const dynamic = "force-dynamic";

export default async function AdminPimPage() {
  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M07 · PRODUCT INFORMATION MANAGEMENT</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Quản lý Sản phẩm &amp; Dịch vụ (PIM)
        </h1>
        <p className="text-body-sm text-on-surface-subtle mt-1">
          Sản phẩm ở trạng thái Đã xuất bản tự động hiển thị trên Website công khai (smlabvn.com/san-pham) không kèm giá bán lẻ.
        </p>
      </div>
      <PimClient initialProducts={serializeData(products)} />
    </div>
  );
}
