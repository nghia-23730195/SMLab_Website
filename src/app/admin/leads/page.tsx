import React from "react";
import { prisma, serializeData } from "@/lib/prisma";
import { LeadsClient } from "@/components/admin/LeadsClient";
import {prepareOrders} from "@/lib/model-orders"
import {getSession} from "@/lib/auth"

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const since = new Date(Date.now() - 30 * 86400000);
  const session=await getSession()
  await prepareOrders()
  const orders=await prisma.$queryRaw<{code:string;stage:string;filename:string|null}[]>`SELECT code,stage,filename FROM ModelOrder`

  const [leads, users, events] = await Promise.all([
    prisma.lead.findMany({
      include: { assignedTo: { select: { name: true, code: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { status: "ACTIVE" },
      select: { id: true, name: true },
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
      !["HOTLINE", "EVENT", "REFERRAL", "EMAIL"].includes(l.source)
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
          Quản lý &amp; Đo lường Khách hàng Tiềm năng (Lead)
        </h1>
        <p className="text-body-sm text-on-surface-subtle mt-1">
          Theo dõi toàn diện 4 bước phễu chuyển đổi từ{" "}
          <code className="font-mono text-mono-sm text-primary">smlabvn.com</code>, nguồn khách hàng tiềm năng (SEO, UTM, trực tiếp, hotline/sự kiện), tỷ lệ Lead đủ điều kiện và tỷ lệ phản hồi đúng hạn theo giờ làm việc.
        </p>
      </div>

      <LeadsClient
        orders={orders.filter(o=>session&&(session.roleCode==="SUPER_ADMIN"||leads.some(l=>l.code===o.code&&l.assignedToId===session.id)))}
        initialLeads={serializeData(leads)}
        initialFunnel={initialFunnel}
        users={users}
      />
    </div>
  );
}
