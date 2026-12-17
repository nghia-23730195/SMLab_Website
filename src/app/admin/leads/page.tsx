import { requireModule } from "@/lib/require-module";
import {canAccess} from "@/lib/staff-guard";
import React from "react";
import { prisma, serializeData } from "@/lib/prisma";
import { LeadsClient } from "@/components/admin/LeadsClient";
import {prepareOrders} from "@/lib/model-orders"

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const session = await requireModule("m04:read");
  const since = new Date(Date.now() - 30 * 86400000);
  await prepareOrders()
  const orders=await prisma.$queryRaw<{code:string;stage:string;filename:string|null}[]>`SELECT code,stage,filename FROM ModelOrder`

  const [leads, users, events] = await Promise.all([
    prisma.lead.findMany({
      include: { assignedTo: { select: { name: true, code: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { status: "ACTIVE" },
      select: { id: true, name: true, role:{select:{code:true}} },
      orderBy: { name: "asc" },
    }),
    prisma.auditLog.groupBy({
      by: ["action"],
      where: { module: "Website analytics", createdAt: { gte: since } },
      _count: { _all: true },
    }),
  ]);

  const countAction = (act: string) =>
    events.find((e) => e.action === act)?._count._all || 0;

  const recentWebsiteLeads = leads.filter(
    (l) =>
      l.createdAt >= since &&
      !["ZALO", "FACEBOOK", "WALK_IN", "HOTLINE", "EVENT", "REFERRAL", "EMAIL"].includes(l.source)
  );

  const initialFunnel = {
    productViews: countAction("FUNNEL_PRODUCT_VIEW"),
    quoteAdds: countAction("FUNNEL_QUOTE_ADD"),
    formStarts: countAction("FUNNEL_FORM_START"),
    formSubmitSuccess: Math.max(
      countAction("FUNNEL_FORM_SUBMIT_SUCCESS"),
      recentWebsiteLeads.length
    ),
    callClicks: countAction("FUNNEL_CONTACT_CALL_CLICK"),
    zaloClicks: countAction("FUNNEL_CONTACT_ZALO_CLICK"),
    quoteBarClicks: countAction("FUNNEL_CONTACT_QUOTE_CLICK"),
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-mono-sm text-primary">
          M04 · LEAD ATTRIBUTION, FUNNEL &amp; SLA ANALYTICS
        </span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Tiếp nhận khách hàng đa kênh
        </h1>
        <p className="text-body-sm text-on-surface-subtle mt-1">
          Ghi nhận yêu cầu từ Zalo, Facebook, hotline và cửa hàng. Theo dõi nguồn khách, người phụ trách và hạn phản hồi.
        </p>
      </div>

      <a className="text-primary font-semibold py-3" href="/admin/leads/board">Mở bảng bán hàng và lịch chăm sóc →</a>
      <LeadsClient
        orders={orders.filter(o=>session&&(session.roleCode==="SUPER_ADMIN"||leads.some(l=>l.code===o.code&&l.assignedToId===session.id)))}
        initialLeads={serializeData(leads)}
        initialFunnel={initialFunnel}
        canCreate={process.env.NEXT_PUBLIC_DEMO_READONLY!=="1" && await canAccess(session,"m04:write")}
        users={users.map(u=>({id:u.id,name:u.name,canReceive:["SALES","SUPER_ADMIN"].includes(u.role.code)}))}
      />
    </div>
  );
}
