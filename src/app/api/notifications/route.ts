import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma, serializeData } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { sweepOverdueLeadReminders } from "@/lib/lead-sla-server";
import { formatDateTimeVi } from "@/lib/lead-workflow";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const slaSummary = await sweepOverdueLeadReminders();

  const isManagerOrAdmin = ["SUPER_ADMIN", "ADMIN", "SALES_MGR"].includes(
    session.roleCode
  );

  const whereClause = {
    createdAt:{lte:new Date()},
    ...(isManagerOrAdmin?{}:{OR:[{recipientId:session.id},{recipientId:null}]})
  };

  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: whereClause,
      include: {
        recipient: { select: { name: true, code: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
    prisma.notification.count({
      where: {
        ...whereClause,
        isRead: false,
      },
    }),
  ]);

  return NextResponse.json({
    notifications: serializeData(notifications),
    unreadCount,
    overdueCount: slaSummary.overdueCount,
    dueSoonCount: slaSummary.dueSoonCount,
  });
}

const patchSchema = z.object({
  action: z.enum(["mark_read", "mark_all_read", "remind_lead"]),
  id: z.string().optional(),
  leadId: z.string().optional(),
});

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 400 });
  }

  const now = new Date();

  if (parsed.data.action === "mark_read" && parsed.data.id) {
    await prisma.notification.updateMany({
      where: { id: parsed.data.id,createdAt:{lte:now},
        ...(["SUPER_ADMIN","ADMIN","SALES_MGR"].includes(session.roleCode)?{}:{OR:[{recipientId:session.id},{recipientId:null}]}) },
      data: { isRead: true, readAt: now },
    });
    return NextResponse.json({ ok: true });
  }

  if (parsed.data.action === "mark_all_read") {
    const isManagerOrAdmin = ["SUPER_ADMIN", "ADMIN", "SALES_MGR"].includes(
      session.roleCode
    );
    await prisma.notification.updateMany({
      where: isManagerOrAdmin
        ? { isRead: false,createdAt:{lte:now} }
        : {
            isRead: false,createdAt:{lte:now},
            OR: [{ recipientId: session.id }, { recipientId: null }],
          },
      data: { isRead: true, readAt: now },
    });
    return NextResponse.json({ ok: true });
  }

  if (parsed.data.action === "remind_lead" && parsed.data.leadId) {
    const lead = await prisma.lead.findUnique({
      where: { id: parsed.data.leadId },
      include: { assignedTo: { select: { id: true, name: true } } },
    });
    if (!lead) {
      return NextResponse.json({ error: "Không tìm thấy yêu cầu." }, { status: 404 });
    }

    const ownerName = lead.assignedTo?.name || "Nhân sự phụ trách";
    const isOverdue =
      lead.responseDeadlineAt && lead.responseDeadlineAt.getTime() < now.getTime();

    await prisma.notification.create({
      data: {
        recipientId: lead.assignedToId,
        type: isOverdue ? "SLA_OVERDUE" : "SLA_DUE_SOON",
        severity: isOverdue ? "CRITICAL" : "WARNING",
        leadCode: lead.code,
        targetHref: `/admin/leads?highlight=${encodeURIComponent(lead.code)}`,
        title: `Nhắc việc xử lý yêu cầu ${lead.code} (${lead.contactName})`,
        body: `${session.name} gửi nhắc việc tới ${ownerName}: Vui lòng liên hệ ${lead.contactName} (${lead.phone}) · Hạn phản hồi: ${formatDateTimeVi(lead.responseDeadlineAt)}.`,
      },
    });

    const updatedLead = await prisma.lead.update({
      where: { id: lead.id },
      data: {
        reminderSentAt: now,
        escalationCount: { increment: 1 },
      },
      include: { assignedTo: { select: { name: true, code: true } } },
    });

    await prisma.auditLog.create({
      data: {
        userId: session.id,
        actorName: session.name,
        action: "MANUAL_LEAD_REMINDER",
        module: "M04 - Lead",
        targetId: lead.code,
        detail: `Gửi nhắc việc xử lý Lead ${lead.code} tới người phụ trách ${ownerName}.`,
        severity: "WARNING",
      },
    });

    return NextResponse.json({
      ok: true,
      lead: serializeData(updatedLead),
    });
  }

  return NextResponse.json({ error: "Thiếu tham số." }, { status: 400 });
}
