import {deadlineMs} from "@/lib/business-hours"
import {topics} from "@/lib/project-store"
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { LEAD_SOURCE_LABELS } from "@/lib/attribution";

const schema = z.object({
  code:z.string().optional(),
  event: z.enum(["topic_view","product_view", "quote_add", "form_start", "form_submit_success", "contact_call_click", "contact_zalo_click", "contact_quote_click"]),
});

export async function POST(req: Request) {
  if (req.headers.get("sec-fetch-site") === "cross-site") {
    return new NextResponse(null, { status: 403 });
  }
  const raw = await req.text();
  if (raw.length > 180) {
    return new NextResponse(null, { status: 413 });
  }
  try {
    const data = schema.safeParse(JSON.parse(raw));
    if (!data.success) {
      return new NextResponse(null, { status: 400 });
    }
    const topic=data.data.event==="topic_view"
    if(topic&&(process.env.NEXT_PUBLIC_DEMO_READONLY==="1"||!(await topics()).some(t=>t.code===data.data.code)))return new NextResponse(null,{status:400})
    await prisma.auditLog.create({
      data: {
        actorName: "Website",
        action: `FUNNEL_${data.data.event.toUpperCase()}`,
        module: "Website analytics",
        detail: data.data.event, targetId:topic?data.data.code:undefined,
      },
    });
    return new NextResponse(null, { status: 204 });
  } catch {
    return new NextResponse(null, { status: 503 });
  }
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const since = new Date(Date.now() - 30 * 86400000);
  const [events, leads] = await Promise.all([
    prisma.auditLog.groupBy({
      by: ["action"],
      where: { module: "Website analytics", createdAt: { gte: since } },
      _count: { _all: true },
    }),
    prisma.lead.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        source: true,
        status: true,
        createdAt: true,
        firstRespondedAt: true,
        priority: true,
        responseDeadlineAt: true,
        qualifiedAt: true,
      },
    }),
  ]);

  const countAction = (act: string) =>
    events.find((e) => e.action === act)?._count._all || 0;

  const recentWebsiteLeads = leads.filter(
    (l) =>
      l.createdAt >= since &&
      !["ZALO", "FACEBOOK", "WALK_IN", "HOTLINE", "EVENT", "REFERRAL", "EMAIL"].includes(l.source)
  );

  const funnel = {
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

  const qualifiedStatuses = ["QUALIFIED", "QUOTED", "WON"];
  const totalLeads = leads.length;
  const qualifiedLeads = leads.filter((l) => qualifiedStatuses.includes(l.status)).length;
  const reviewedLeads = leads.filter((l) => l.status !== "NEW").length;

  const responseHoursList = leads
    .filter((l) => l.firstRespondedAt)
    .map((l) =>
      Math.max(
        0,
        (new Date(l.firstRespondedAt!).getTime() - new Date(l.createdAt).getTime()) /
          3600000
      )
    )
    .sort((a, b) => a - b);

  const avgResponseHours =
    responseHoursList.length > 0
      ? Number(
          (
            responseHoursList.reduce((sum, h) => sum + h, 0) /
            responseHoursList.length
          ).toFixed(2)
        )
      : null;

  const withinSlaCount = leads.filter(l => l.firstRespondedAt && l.firstRespondedAt.getTime() <= deadlineMs(l)).length;
  const slaCompliancePct =
    responseHoursList.length > 0
      ? Math.round((withinSlaCount / responseHoursList.length) * 100)
      : 100;

  const bySourceMap = new Map<string, { source: string; label: string; total: number; qualified: number }>();
  for (const l of leads) {
    const key = l.source || "DIRECT_WEB";
    const entry = bySourceMap.get(key) || {
      source: key,
      label: LEAD_SOURCE_LABELS[key] || key,
      total: 0,
      qualified: 0,
    };
    entry.total += 1;
    if (qualifiedStatuses.includes(l.status)) {
      entry.qualified += 1;
    }
    bySourceMap.set(key, entry);
  }

  return NextResponse.json({
    windowDays: 30,
    funnel,
    leadMetrics: {
      totalLeads,
      qualifiedLeads,
      reviewedLeads,
      qualifiedRatePct:
        totalLeads > 0 ? Number(((qualifiedLeads / totalLeads) * 100).toFixed(1)) : 0,
      qualifiedAmongReviewedPct:
        reviewedLeads > 0
          ? Number(((qualifiedLeads / reviewedLeads) * 100).toFixed(1))
          : 0,
      respondedCount: responseHoursList.length,
      waitingResponseCount: leads.filter((l) => l.status === "NEW").length,
      avgResponseHours,
      slaCompliancePct,
    },
    sources: Array.from(bySourceMap.values()).sort((a, b) => b.total - a.total),
  });
}
