import { requireModule } from "@/lib/require-module";
import React from "react";
import { prisma, serializeData } from "@/lib/prisma";
import { CrmClient } from "@/components/admin/CrmClient";

export const dynamic = "force-dynamic";

export default async function AdminCrmPage() {
  await requireModule("m03:read");
  const customers = await prisma.customer.findMany({
    include: { _count: { select: { projects: true, contracts: true, leads: true } } },
    orderBy: { totalRevenue: "desc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M03 · CUSTOMER RELATIONSHIP MANAGEMENT</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Quản lý Khách hàng CRM &amp; Hồ sơ 360°
        </h1>
      </div>
      <CrmClient initialCustomers={serializeData(customers)} />
    </div>
  );
}
