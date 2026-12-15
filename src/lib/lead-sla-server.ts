import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { calculateResponseDeadline, formatDateTimeVi } from "@/lib/lead-workflow";
import { absoluteUrl, emailLayout, sendEmail, sendTelegram, staffRecipients } from "@/lib/outbound";

/** Đẩy nhắc việc SLA ra Telegram và email người phụ trách (nếu đã cấu hình). */
async function pushSlaAlert(kind: "overdue" | "soon", lead: { code: string; contactName: string; phone: string }, ownerName: string, ownerEmail: string | null | undefined, deadline: Date, detail: string) {
  const link = absoluteUrl(`/admin/leads?highlight=${encodeURIComponent(lead.code)}`);
  const title = kind === "overdue" ? `Quá hạn phản hồi ${lead.code}` : `Sắp đến hạn phản hồi ${lead.code}`;
  await Promise.all([
    sendTelegram(`SM-LAB · ${kind === "overdue" ? "⚠️ " : "⏰ "}${title} (${detail}). Phụ trách: ${ownerName}. Hạn: ${formatDateTimeVi(deadline)}.\n${link}`),
    sendEmail({
      // Quá hạn: báo cả người phụ trách và hộp thư kinh doanh. Sắp đến hạn: chỉ người phụ trách.
      to: kind === "overdue" || !ownerEmail ? staffRecipients([ownerEmail]) : [ownerEmail],
      subject: `[SM-LAB] ${title} · ${lead.contactName}`,
      html: emailLayout(title, [["Khách hàng", lead.contactName], ["Điện thoại", lead.phone], ["Phụ trách", ownerName], ["Hạn phản hồi", formatDateTimeVi(deadline)], ["Tình trạng", detail]], "<p>Yêu cầu này chưa được cập nhật phản hồi trên hệ thống.</p>", { label: "Mở yêu cầu", href: link }),
      text: `${title} (${detail})\n${lead.contactName} · ${lead.phone}\nPhụ trách: ${ownerName}\n${link}`,
    }),
  ]);
}

export function generateReceiptToken(): string {
  return crypto.randomBytes(12).toString("hex");
}

/**
 * Selects the responsible staff owner for an incoming request so 100% of leads have an accountable assignee.
 */
export async function pickResponsibleAssignee(interestType: string) {
  const activeUsers = await prisma.user.findMany({
    where: { status: "ACTIVE" },
    include: { role: true },
    orderBy: { code: "asc" },
  });

  if (activeUsers.length === 0) return null;

  if (interestType === "CUSTOM_RD" || interestType === "SERVICE") {
    const engUser = activeUsers.find(
      (u) =>
        ["RND", "ENG", "PRODUCTION"].includes(u.role.code) ||
        u.department.toLowerCase().includes("r&d") ||
        u.department.toLowerCase().includes("kỹ thuật")
    );
    if (engUser) return engUser;
  }

  const salesUser = activeUsers.find(
    (u) =>
      u.role.code === "SALES" || u.department.toLowerCase().includes("kinh doanh")
  );
  if (salesUser) return salesUser;

  return activeUsers[0];
}

/**
 * Ensures all existing leads in SQLite have an owner, a response deadline, and a confirmation receipt token.
 */
export async function ensureLeadOwnersAndDeadlines(): Promise<void> {
  const incompleteLeads = await prisma.lead.findMany({
    where: {
      OR: [
        { responseDeadlineAt: null },
        { assignedToId: null },
        { receiptToken: null },
      ],
    },
  });

  if (incompleteLeads.length === 0) return;

  const defaultOwner = await pickResponsibleAssignee("PRODUCT");

  for (const lead of incompleteLeads) {
    const deadline =
      lead.responseDeadlineAt ||
      calculateResponseDeadline(lead.createdAt, lead.priority);
    const assignedToId = lead.assignedToId || defaultOwner?.id || null;
    const receiptToken = lead.receiptToken || generateReceiptToken();


    await prisma.lead.update({
      where: { id: lead.id },
      data: {
        responseDeadlineAt: deadline,
        assignedToId,
        receiptToken,
      },
    });
  }
}

/**
 * Automatically checks unresponded NEW leads for overdue or due-soon response deadlines
 * and dispatches reminder notifications to the responsible assignee.
 */
export async function sweepOverdueLeadReminders(): Promise<{
  overdueCount: number;
  dueSoonCount: number;
  remindersCreated: number;
}> {
  await ensureLeadOwnersAndDeadlines();

  const now = new Date();
  const nowMs = now.getTime();
  const fourHoursMs = 4 * 3600_000;

  // Ensure AUTO-04 rule exists in AutomationRule (M35)
  const slaRule = await prisma.automationRule.upsert({
    where: { code: "AUTO-04" },
    update: {},
    create: {
      code: "AUTO-04",
      name: "Nhắc việc tự động khi yêu cầu Lead sắp đến hạn / quá hạn phản hồi SLA",
      trigger: "Khi Lead trạng thái NEW còn ≤ 2 giờ hoặc vượt quá hạn phản hồi (responseDeadlineAt)",
      action: "Gửi thông báo nhắc người phụ trách + Cảnh báo trên thanh quản trị + Ghi nhận Audit Log",
      module: "M04 - Lead",
      isActive: true,
      runCount: 0,
    },
  });

  const openNewLeads = await prisma.lead.findMany({
    where: { status: "NEW", firstRespondedAt: null },
    include: { assignedTo: { select: { id: true, name: true, email: true } } },
  });

  let overdueCount = 0;
  let dueSoonCount = 0;
  let remindersCreated = 0;

  for (const lead of openNewLeads) {
    const deadline =
      lead.responseDeadlineAt ||
      calculateResponseDeadline(lead.createdAt, lead.priority);
    const diffMs = deadline.getTime() - nowMs;

    if (diffMs < 0) {
      overdueCount++;
      const canSendOverdueReminder =
        slaRule.isActive &&
        (!lead.reminderSentAt ||
          nowMs - lead.reminderSentAt.getTime() >= fourHoursMs);

      if (canSendOverdueReminder) {
        const overdueHours = Math.max(0.1, Math.abs(diffMs) / 3600_000).toFixed(1);
        const ownerName = lead.assignedTo?.name || "Bộ phận Kinh doanh";

        await prisma.notification.create({
          data: {
            recipientId: lead.assignedToId,
            type: "SLA_OVERDUE",
            severity: "CRITICAL",
            leadCode: lead.code,
            targetHref: `/admin/leads?highlight=${encodeURIComponent(lead.code)}`,
            title: `Quá hạn phản hồi ${lead.code} (trễ ${overdueHours} giờ)`,
            body: `Khách hàng ${lead.contactName} (${lead.phone}) chưa được cập nhật phản hồi. Phụ trách: ${ownerName} · Hạn: ${formatDateTimeVi(deadline)}.`,
          },
        });

        await prisma.lead.update({
          where: { id: lead.id },
          data: {
            reminderSentAt: now,
            escalationCount: { increment: 1 },
          },
        });

        await prisma.auditLog.create({
          data: {
            userId: lead.assignedToId,
            actorName: "Hệ thống Nhắc việc SLA",
            action: "SLA_OVERDUE_REMINDER",
            module: "M04 - Lead",
            targetId: lead.code,
            detail: `Gửi nhắc việc quá hạn cho ${ownerName}: Lead ${lead.code} (${lead.contactName}) trễ ${overdueHours} giờ so với hạn ${formatDateTimeVi(deadline)}.`,
            severity: "WARNING",
          },
        });

        await pushSlaAlert("overdue", lead, ownerName, lead.assignedTo?.email, deadline, `trễ ${overdueHours} giờ`);
        remindersCreated++;
      }
    } else if (diffMs <= fourHoursMs) {
      dueSoonCount++;
      if (slaRule.isActive && diffMs <= 2 * 3600_000 && !lead.reminderSentAt) {
        const remainMins = Math.max(1, Math.round(diffMs / 60_000));
        const ownerName = lead.assignedTo?.name || "Bộ phận Kinh doanh";

        await prisma.notification.create({
          data: {
            recipientId: lead.assignedToId,
            type: "SLA_DUE_SOON",
            severity: "WARNING",
            leadCode: lead.code,
            targetHref: `/admin/leads?highlight=${encodeURIComponent(lead.code)}`,
            title: `Sắp đến hạn phản hồi ${lead.code} (còn ${remainMins} phút)`,
            body: `Vui lòng liên hệ xác nhận yêu cầu của ${lead.contactName} (${lead.phone}) trước ${formatDateTimeVi(deadline)}. Phụ trách: ${ownerName}.`,
          },
        });

        await prisma.lead.update({
          where: { id: lead.id },
          data: { reminderSentAt: now },
        });

        await pushSlaAlert("soon", lead, ownerName, lead.assignedTo?.email, deadline, `còn ${remainMins} phút`);
        remindersCreated++;
      }
    }
  }

  if (remindersCreated > 0) {
    await prisma.automationRule.update({
      where: { code: "AUTO-04" },
      data: {
        runCount: { increment: remindersCreated },
        lastRunAt: now,
      },
    });
  }

  return { overdueCount, dueSoonCount, remindersCreated };
}
