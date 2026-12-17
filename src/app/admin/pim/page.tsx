import { getSession } from "@/lib/auth";
import { hasStaffPermission } from "@/lib/staff-access";
import React from "react";
import { prisma, serializeData } from "@/lib/prisma";
import { PimClient } from "@/components/admin/PimClient";

export const dynamic = "force-dynamic";

export default async function AdminPimPage() {
  const session=await getSession();
  const staff=session && await prisma.user.findUnique({where:{id:session.id},select:{status:true,role:{select:{code:true,permissions:true}}}});
  const canEdit=hasStaffPermission(staff,session?.roleCode || "", "m07:write");
  const [products, inventory] = await Promise.all([
    prisma.product.findMany({ orderBy: { createdAt: "desc" } }),
    canEdit ? prisma.inventoryItem.findMany({
      where: { category: "COMPONENT" },
      select: { sku:true, name:true, unit:true, quantity:true, unitCostVnd:true },
      orderBy: { sku:"asc" },
    }) : [],
  ]);
  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M07 · PRODUCT INFORMATION MANAGEMENT</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Quản lý Sản phẩm &amp; Dịch vụ (PIM)
        </h1>
        <p className="text-body-sm text-on-surface-subtle mt-1">
          Bộ KIT STEM, mô hình STEM và linh kiện đã xuất bản có giá lớn hơn 0 được bán trực tiếp. Các sản phẩm còn lại đã xuất bản nhận yêu cầu báo giá.
        </p>
      </div>
      {canEdit ? <PimClient inventory={inventory} initialProducts={serializeData(products)} /> :
        <section className="space-y-3">
          <p>Bạn đang xem danh mục ở chế độ chỉ đọc.</p>
          {products.map(p=><p key={p.id}>{p.sku} · {p.name} · {p.status}</p>)}
        </section>}
    </div>
  );
}
