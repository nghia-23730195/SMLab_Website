import React from "react";
import {farmData} from "@/lib/farm-store";
import {requireModule} from "@/lib/require-module";
import { PrintFarmClient } from "@/components/admin/PrintFarmClient";

export const dynamic = "force-dynamic";

export default async function AdminPrintFarmPage() {
  await requireModule("m19:read");
  const data=await farmData();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">M19 · 3D PRINT FARM MANAGEMENT</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Xưởng in 3D
        </h1>
      </div>
      <PrintFarmClient {...data} />
    </div>
  );
}
