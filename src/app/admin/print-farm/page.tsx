import React from "react";
import { prisma, serializeData } from "@/lib/prisma";
import { PrintFarmClient } from "@/components/admin/PrintFarmClient";

export const dynamic = "force-dynamic";

export default async function AdminPrintFarmPage() {
  const jobs = await prisma.printJob.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M19 · 3D PRINT FARM MANAGEMENT</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Quản lý Trạm In 3D Công nghiệp &amp; Hàng đợi Gia công
        </h1>
      </div>
      <PrintFarmClient initialJobs={serializeData(jobs)} />
    </div>
  );
}
