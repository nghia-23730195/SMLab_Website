import {vietnamPhone} from "@/lib/vietnam-phone"
import {absoluteUrl,emailLayout,escapeHtml,sendEmail,staffRecipients} from "@/lib/outbound"
import {guardForm,claim,fingerprint,alreadySubmitted,duplicate,clean} from "@/lib/form-guard"
import { NextResponse } from "next/server";
import {parseOrder,prepareOrders} from "@/lib/model-orders";
import {stages} from "@/lib/model-quote";
import {account} from "@/lib/portal"
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { ensureSqliteBusyTimeout, prisma, serializeData } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { LEAD_SOURCE_LABELS } from "@/lib/attribution";
import {
  LOST_CATEGORY_MAP,
  VALID_LOST_CATEGORIES,
  calculateResponseDeadline,
  formatDateTimeVi,
} from "@/lib/lead-workflow";
import {
  generateReceiptToken,
  pickResponsibleAssignee,
  sweepOverdueLeadReminders,
} from "@/lib/lead-sla-server";

const INTEREST_LABELS: Record<string, string> = {
  PRODUCT: "Tư vấn & báo giá thiết bị / bộ KIT",
  SOLUTION: "Tư vấn triển khai phòng Lab STEM",
  SERVICE: "Gia công In 3D & dịch vụ kỹ thuật",
  CUSTOM_RD: "Thiết kế mạch điện tử & chế tạo theo yêu cầu",
  UNSURE: "Chưa rõ giải pháp — Cần kỹ sư tư vấn định hướng",
};

const VALID_SOURCES = [
  "DIRECT_WEB",
  "ORGANIC_SEARCH",
  "UTM_CAMPAIGN",
  "PAID_CAMPAIGN",
  "REFERRAL_WEB",
  "WEBSITE_RFQ",
  "HOTLINE",
  "EVENT",
  "REFERRAL",
  "EMAIL",
] as const;

import {channels,slots,slotLabel} from "@/lib/appointments"
import {marketingReady,notifySales} from "@/lib/marketing"
const createLeadSchema = z.object({
  website_url:z.literal("").optional(),
  appointment:z.object({slot:z.string(),channel:z.enum(channels),consent:z.literal(true)}).optional(),
  contactName: z.string().trim().min(2, "Vui lòng nhập họ và tên (tối thiểu 2 ký tự)."),
  organization: z.string().trim().optional().default(""),
  email: z
    .union([
      z.literal(""),
      z.string().trim().email("Địa chỉ email chưa đúng định dạng (hoặc để trống nếu chưa dùng email)."),
    ])
    .optional()
    .default(""),
  phone: vietnamPhone,
  interestType: z
    .enum(["PRODUCT", "SOLUTION", "SERVICE", "CUSTOM_RD", "UNSURE"])
    .default("PRODUCT"),
  budgetRange: z.string().trim().optional().default("Chưa xác định"),
  sourceLabel: z.string().trim().optional().default(""),
  contextSummary: z.string().trim().optional().default(""),
  message: z.string().trim().optional().default(""),
  manualSource: z.enum(VALID_SOURCES).optional(),
  attribution: z
    .object({
      source: z.enum(VALID_SOURCES).optional(),
      utmSource: z.string().trim().max(80).optional(),
      utmMedium: z.string().trim().max(80).optional(),
      utmCampaign: z.string().trim().max(120).optional(),
      landingPath: z.string().trim().max(200).optional(),
      referrerHost: z.string().trim().max(120).optional(),
    })
    .optional(),
  items: z
    .array(
      z.object({
        sku: z.string().trim().min(1),
        name: z.string().trim().min(1),
        qty: z.number().int().min(1).max(10000),
        note: z.string().trim().max(500).optional(),
      })
    )
    .optional(),
});

function isRetryableDbError(err: unknown): boolean {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    return err.code === "P2002" || err.code === "P2034" || err.code === "P2028";
  }
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes("SQLITE_BUSY") || msg.includes("database is locked") || msg.includes("Unique constraint");
}

async function allocateNextLeadCode(): Promise<string> {
  const year = new Date().getFullYear();
  const seqKey = `LEAD_${year}`;
  const prefix = `LD-${year}-`;
  const likePattern = `${prefix}%`;
  const substrStart = prefix.length + 1;

  const rows = await prisma.$queryRaw<{ value: number | bigint }[]>`
    INSERT INTO Sequence ("key", "value")
    VALUES (
      ${seqKey},
      COALESCE(
        (
          SELECT MAX(CAST(SUBSTR(code, ${substrStart}) AS INTEGER))
          FROM Lead
          WHERE code LIKE ${likePattern}
            AND SUBSTR(code, ${substrStart}) GLOB '[0-9]*'
        ),
        0
      ) + 1
    )
    ON CONFLICT("key") DO UPDATE SET
      value = MAX(
        Sequence.value,
        COALESCE(
          (
            SELECT MAX(CAST(SUBSTR(code, ${substrStart}) AS INTEGER))
            FROM Lead
            WHERE code LIKE ${likePattern}
              AND SUBSTR(code, ${substrStart}) GLOB '[0-9]*'
          ),
          0
        )
      ) + 1
    RETURNING value;
  `;

  const nextNum = Number(rows[0]?.value ?? Date.now());
  return `${prefix}${String(nextNum).padStart(3, "0")}`;
}

function buildSourceDetail(input: {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrerHost?: string;
  landingPath?: string;
  sourceLabel?: string;
}): string {
  const parts: string[] = [];
  if (input.utmSource || input.utmMedium || input.utmCampaign) {
    const utmBits = [input.utmSource, input.utmMedium, input.utmCampaign].filter(Boolean).join(" / ");
    parts.push(`UTM: ${utmBits}`);
  }
  if (input.referrerHost) {
    parts.push(`Nguồn giới thiệu: ${input.referrerHost}`);
  }
  if (input.landingPath) {
    parts.push(`Trang đích đầu: ${input.landingPath}`);
  }
  if (input.sourceLabel) {
    parts.push(`Điểm chạm: ${input.sourceLabel}`);
  }
  return parts.join(" · ");
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await sweepOverdueLeadReminders();

  const leads = await prisma.lead.findMany({
    include: {
      assignedTo: { select: { name: true, code: true, title: true } },
      customer: { select: { name: true, code: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(serializeData(leads));
}

export async function POST(req: Request) {
  if(process.env.NEXT_PUBLIC_DEMO_READONLY==="1" || req.headers.get("sec-fetch-site")==="cross-site"){
    return NextResponse.json({error:"Không thể gửi yêu cầu từ trang này."},{status:403})
  }
  try {
    await ensureSqliteBusyTimeout();
    const blocked=await guardForm(req)
    if(blocked)return blocked

    let body: unknown;
    let order:Awaited<ReturnType<typeof parseOrder>>|undefined;
    try {
      if(req.headers.get("content-type")?.includes("multipart/form-data")){
        if(process.env.NEXT_PUBLIC_DEMO_READONLY==="1")return NextResponse.json({error:"Bản demo chỉ cho xem dự toán."},{status:403})
        try{order=await parseOrder(req)}
        catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Kiểm tra hồ sơ."},{status:400})}
        body=order.body
        await prepareOrders()
      }else body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Dữ liệu gửi lên không đúng định dạng JSON." },
        { status: 400 }
      );
    }

    const parsed = createLeadSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: firstIssue?.message || "Thông tin yêu cầu chưa hợp lệ.",
          field: firstIssue?.path?.[0] ? String(firstIssue.path[0]) : undefined,
        },
        { status: 400 }
      );
    }

    const requestedItems = parsed.data.items || [];
    const {appointment}=parsed.data
    if(appointment){
      const {slot}=appointment
      if(process.env.NEXT_PUBLIC_DEMO_READONLY==="1" || !slots(slot.slice(0,10)).includes(slot))
        return NextResponse.json({error:"Vui lòng chọn khung giờ khác."},{status:400})
      await marketingReady()
    }
    const portalUser=await account()
    let normalizedItems = requestedItems;

    if (requestedItems.length > 0) {
      const skus = Array.from(new Set(requestedItems.map((i) => i.sku)));
      const dbProducts = await prisma.product.findMany({
        where: { sku: { in: skus } },
        select: { sku: true, name: true, status: true },
      });
      const productMap = new Map(dbProducts.map((p) => [p.sku, p]));

      const unpublishedSkus = requestedItems
        .filter((item) => {
          const matched = productMap.get(item.sku);
          return matched && matched.status !== "PUBLISHED";
        })
        .map((item) => item.sku);

      if (unpublishedSkus.length > 0) {
        return NextResponse.json(
          {
            error: `Sản phẩm (${unpublishedSkus.join(", ")}) hiện chưa xuất bản hoặc đã ngừng nhận báo giá. Vui lòng xóa khỏi danh sách trước khi gửi.`,
            invalidSkus: unpublishedSkus,
          },
          { status: 400 }
        );
      }

      normalizedItems = requestedItems.map((item) => {
        const matched = productMap.get(item.sku);
        return matched ? { sku: matched.sku, name: matched.name, qty: item.qty, note: item.note } : item;
      });
    }

    const session = await getSession();
    const autoOwner = await pickResponsibleAssignee(parsed.data.interestType);
    const assignedOwnerId = session?.id || autoOwner?.id || null;
    const assignedOwnerName = session?.name || autoOwner?.name || "Bộ phận Tư vấn Kỹ thuật SM-LAB";
    const assignedOwnerTitle = autoOwner?.title || "Chuyên viên Tư vấn & Báo giá";

    const attr = parsed.data.attribution;
    const resolvedSource =
      (session && parsed.data.manualSource) ||
      attr?.source ||
      "DIRECT_WEB";

    const isOfflineLoggedByStaff = Boolean(
      session &&
        parsed.data.manualSource &&
        ["HOTLINE", "EVENT", "REFERRAL", "EMAIL"].includes(parsed.data.manualSource)
    );

    const sourceDetail = buildSourceDetail({
      utmSource: attr?.utmSource,
      utmMedium: attr?.utmMedium,
      utmCampaign: attr?.utmCampaign,
      referrerHost: attr?.referrerHost,
      landingPath: attr?.landingPath,
      sourceLabel: parsed.data.sourceLabel,
    });

    const normalizedOrg = parsed.data.organization || "Khách liên hệ lần đầu (chưa ghi đơn vị)";
    const normalizedBudget = parsed.data.budgetRange || "Chưa xác định";
    const priority = normalizedItems.length > 0 ? "HIGH" : "MEDIUM";
    const now = new Date();
    const responseDeadlineAt = calculateResponseDeadline(now, priority);
    const receiptToken = generateReceiptToken();

    const msgParts: string[] = [];
    if (parsed.data.sourceLabel) {
      msgParts.push(`[Quan tâm từ: ${parsed.data.sourceLabel}]`);
    }
    if (parsed.data.contextSummary) {
      msgParts.push(parsed.data.contextSummary);
    }
    if(appointment)msgParts.push(slotLabel(appointment.slot)+" · "+appointment.channel)
    if (parsed.data.message) {
      msgParts.push(parsed.data.message);
    }
    const composedMessage =
      msgParts.join(" · ") ||
      `${INTEREST_LABELS[parsed.data.interestType] || "Yêu cầu tư vấn"}${
        normalizedItems.length > 0 ? ` (${normalizedItems.length} dòng sản phẩm đã chọn)` : ""
      }`;

    const details = parsed.data
    const key = fingerprint(details.phone, [
      order?"model":appointment?"booking":"lead", details.interestType,
      clean(details.message),clean(details.contextSummary),clean(normalizedBudget),
      appointment?.slot,appointment?.channel,
      normalizedItems.map(i=>[i.sku,i.qty,clean(i.note||"")]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)))
    ], order?.data)
    if(await alreadySubmitted(key))return duplicate()
    if(appointment){
      const reserved=await prisma.$queryRaw<unknown[]>`SELECT code FROM Consultation WHERE reserved=${appointment.slot}`
      if(reserved.length)return NextResponse.json({error:"Giờ này đã có người đặt. Vui lòng chọn giờ khác."},{status:409})
    }
    let createdLead = null;
    const maxAttempts = 10;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const code = await allocateNextLeadCode();
        createdLead = await prisma.$transaction(async tx=>{
          if(!await claim(tx,key,code))return null
          const created = await tx.lead.create({
          data: {
            code,
            source: resolvedSource,
            sourceDetail,
            utmSource: attr?.utmSource || null,
            utmMedium: attr?.utmMedium || null,
            utmCampaign: attr?.utmCampaign || null,
            landingPath: attr?.landingPath || null,
            referrerHost: attr?.referrerHost || null,
            contactName: parsed.data.contactName,
            organization: normalizedOrg,
            email: parsed.data.email || "",
            phone: parsed.data.phone,
            interestType: parsed.data.interestType,
            budgetRange: normalizedBudget,
            message: composedMessage,
            itemsJson: JSON.stringify(normalizedItems),
            status: isOfflineLoggedByStaff ? "CONTACTED" : "NEW",
            priority,
            responseDeadlineAt,
            firstRespondedAt: isOfflineLoggedByStaff ? now : null,
            receiptToken,
            assignedToId: assignedOwnerId,
          },
        });
          if(order)await tx.$executeRaw`INSERT INTO ModelOrder(code,stage,updated,filename,data) VALUES(${code},${stages[0]},${now.toISOString()},${order.filename},${order.data})`
          if(appointment)await tx.$executeRaw`INSERT INTO Consultation(code,slot,channel,state) VALUES(${code},${appointment.slot},${appointment.channel},'PENDING')`
          if(portalUser)await tx.$executeRaw`INSERT INTO PortalRequest(code,account) VALUES(${code},${portalUser.id})`
          return created
        })
        if(!createdLead)return duplicate()
        break;
      } catch (err) {
        if (attempt < maxAttempts && isRetryableDbError(err)) {
          await new Promise((r) => setTimeout(r, 15 + Math.floor(Math.random() * 35)));
          continue;
        }
        throw err;
      }
    }

    if (!createdLead) {
      return NextResponse.json(
        { error: "Hệ thống đang bận xử lý nhiều yêu cầu cùng lúc. Vui lòng thử lại." },
        { status: 503 }
      );
    }

    await notifySales(createdLead.code,!!appointment)
    const receiptUrl = `/xac-nhan-yeu-cau/${createdLead.code}?token=${receiptToken}`;

    // Email nội bộ cho người phụ trách và hộp thư kinh doanh; email xác nhận cho khách nếu có email.
    const interestLabel = INTEREST_LABELS[createdLead.interestType] || createdLead.interestType;
    const itemLines = normalizedItems.map((i: { sku?: string; name?: string; qty?: number }) => `${i.sku || ""} ${i.name || ""} × ${i.qty ?? 1}`.trim()).join("\n");
    const ownerEmail = assignedOwnerId
      ? (await prisma.user.findUnique({ where: { id: assignedOwnerId }, select: { email: true } }).catch(() => null))?.email
      : null;
    const staffMail = sendEmail({
      to: staffRecipients([ownerEmail]),
      subject: `[SM-LAB] Yêu cầu mới ${createdLead.code} · ${createdLead.contactName}`,
      replyTo: createdLead.email || undefined,
      html: emailLayout(
        `Yêu cầu mới ${createdLead.code}`,
        [
          ["Khách hàng", createdLead.contactName],
          ["Đơn vị", createdLead.organization],
          ["Điện thoại", createdLead.phone],
          ["Email", createdLead.email],
          ["Nhu cầu", interestLabel],
          ["Ngân sách", createdLead.budgetRange || ""],
          ["Thiết bị", itemLines],
          ["Nội dung", composedMessage],
          ["Phụ trách", assignedOwnerName],
          ["Hạn phản hồi", formatDateTimeVi(responseDeadlineAt)],
        ],
        `<p>Website vừa nhận một yêu cầu ${priority === "HIGH" ? "<strong>ưu tiên cao</strong> " : ""}cần liên hệ lại.</p>`,
        { label: "Mở trong trang quản trị", href: absoluteUrl(`/admin/leads?highlight=${encodeURIComponent(createdLead.code)}`) }
      ),
      text: `Yêu cầu mới ${createdLead.code}\n${createdLead.contactName} · ${createdLead.phone}\n${interestLabel}\nHạn phản hồi: ${formatDateTimeVi(responseDeadlineAt)}\n${absoluteUrl("/admin/leads?highlight=" + encodeURIComponent(createdLead.code))}`,
    });
    const customerMail = createdLead.email
      ? sendEmail({
          to: [createdLead.email],
          subject: `SM-LAB đã nhận yêu cầu ${createdLead.code}`,
          html: emailLayout(
            `Đã ghi nhận yêu cầu ${createdLead.code}`,
            [
              ["Mã yêu cầu", createdLead.code],
              ["Nhu cầu", interestLabel],
              ["Thiết bị", itemLines],
              ["Người phụ trách", assignedOwnerName],
              ["Hạn liên hệ lại", `Trước ${formatDateTimeVi(responseDeadlineAt)}`],
            ],
            `<p>Chào ${escapeHtml(createdLead.contactName)},</p><p>Cảm ơn anh/chị đã liên hệ SM-LAB. Kỹ sư phụ trách sẽ gọi lại qua số <strong>${escapeHtml(createdLead.phone)}</strong> trong giờ làm việc. Anh/chị có thể mở phiếu bên dưới để xem lại nội dung đã gửi.</p>`,
            { label: "Xem phiếu xác nhận", href: absoluteUrl(`/xac-nhan-yeu-cau/${createdLead.code}?token=${receiptToken}`) }
          ),
          text: `Chào ${createdLead.contactName},\nSM-LAB đã nhận yêu cầu ${createdLead.code}. Kỹ sư phụ trách (${assignedOwnerName}) sẽ liên hệ lại trước ${formatDateTimeVi(responseDeadlineAt)}.\nPhiếu xác nhận: ${absoluteUrl(`/xac-nhan-yeu-cau/${createdLead.code}?token=${receiptToken}`)}`,
        })
      : Promise.resolve(false);
    const [, customerMailed] = await Promise.all([staffMail, customerMail]);
    const confirmationSentAt = customerMailed ? new Date() : null;
    if (confirmationSentAt) {
      await prisma.lead.update({ where: { id: createdLead.id }, data: { confirmationSentAt } }).catch(() => {});
    }

    // 1. Notify responsible assignee immediately when a new request arrives
    await prisma.notification.create({
      data: {
        recipientId: assignedOwnerId,
        type: "NEW_LEAD",
        severity: priority === "HIGH" ? "WARNING" : "INFO",
        leadCode: createdLead.code,
        targetHref: `/admin/leads?highlight=${encodeURIComponent(createdLead.code)}`,
        title: `Yêu cầu mới ${createdLead.code} được giao cho ${assignedOwnerName}`,
        body: `${createdLead.contactName} (${createdLead.phone}) · ${
          INTEREST_LABELS[createdLead.interestType] || createdLead.interestType
        }${
          normalizedItems.length > 0 ? ` (${normalizedItems.length} mã thiết bị)` : ""
        } · Hạn phản hồi trước: ${formatDateTimeVi(responseDeadlineAt)}.`,
      },
    }).catch(()=>console.error("Lead notification failed",createdLead.code));

    // Update AUTO-01 execution counter if active
    await prisma.automationRule
      .updateMany({
        where: { code: "AUTO-01", isActive: true },
        data: { runCount: { increment: 1 }, lastRunAt: now },
      })
      .catch(() => {});

    // 2. Dispatch customer confirmation webhook if configured + log official confirmation dispatch
    const confirmationChannel = confirmationSentAt
      ? `Email tới ${createdLead.email} và phiếu trực tuyến kèm mã tra cứu`
      : "Phiếu xác nhận trực tuyến kèm mã tra cứu";

    if (process.env.CONFIRMATION_WEBHOOK_URL) {
      void fetch(process.env.CONFIRMATION_WEBHOOK_URL, {
        signal: AbortSignal.timeout(5000),
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: createdLead.code,
          receiptUrl,
          contactName: createdLead.contactName,
          email: createdLead.email,
          phone: createdLead.phone,
          assignedToName: assignedOwnerName,
          responseDeadlineAt: responseDeadlineAt.toISOString(),
          items: normalizedItems,
          message: composedMessage,
        }),
      }).then(r=>{if(!r.ok)console.warn("Confirmation webhook failed",r.status)}).catch(()=>console.warn("Confirmation webhook unavailable"));
    }

    await prisma.auditLog.create({
      data: {
        userId: session?.id || assignedOwnerId,
        actorName: session?.name || "Website smlabvn.com",
        action: "NEW_PUBLIC_RFQ",
        module: "M04 - Lead",
        targetId: createdLead.code,
        detail: `Tiếp nhận ${createdLead.code} từ ${createdLead.contactName} (${
          LEAD_SOURCE_LABELS[createdLead.source] || createdLead.source
        }) · Phụ trách: ${assignedOwnerName} · Hạn phản hồi: ${formatDateTimeVi(
          responseDeadlineAt
        )} · Đã cấp xác nhận (${confirmationChannel}).`,
        severity: "INFO",
      },
    }).catch(()=>console.error("Lead audit failed",createdLead.code));

    return NextResponse.json(
      {
        id: createdLead.id,
        code: createdLead.code,
        source: createdLead.source,
        itemCount: normalizedItems.length,
        createdAt: createdLead.createdAt.toISOString(),
        responseDeadlineAt: responseDeadlineAt.toISOString(),
        confirmationSentAt: confirmationSentAt?.toISOString() ?? null,
        confirmationChannel,
        receiptToken,
        receiptUrl,
        assignedToName: assignedOwnerName,
        assignedToTitle: assignedOwnerTitle,
        receivedContent: {
          contactName: createdLead.contactName,
          phone: createdLead.phone,
          organization: createdLead.organization,
          email: createdLead.email,
          interestLabel:
            INTEREST_LABELS[createdLead.interestType] || createdLead.interestType,
          budgetRange: createdLead.budgetRange || "Chưa xác định",
          message: createdLead.message,
          items: normalizedItems,
        },
        message: "Đã ghi nhận yêu cầu " + createdLead.code,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Lead create error:", err);
    return NextResponse.json(
      { error: "Không thể lưu yêu cầu lúc này do lỗi máy chủ. Vui lòng thử gửi lại sau ít giây." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = z
    .object({
      id: z.string().min(1),
      status: z.enum(["NEW", "CONTACTED", "QUALIFIED", "QUOTED", "WON", "LOST"]).optional(),
      priority: z.enum(["HIGH", "MEDIUM", "LOW"]).optional(),
      assignedToId: z.string().nullable().optional(),
      responseDeadlineAt: z.string().datetime().optional(),
      source: z.enum(VALID_SOURCES).optional(),
      lostCategory: z.enum(VALID_LOST_CATEGORIES).optional(),
      reason: z.string().trim().max(1000).optional(),
    })
    .safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Thông tin cập nhật không hợp lệ." }, { status: 400 });
  }

  const {
    id,
    status,
    priority,
    assignedToId,
    responseDeadlineAt,
    source,
    lostCategory,
    reason,
  } = parsed.data;

  const existing = await prisma.lead.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy yêu cầu." }, { status: 404 });
  }

  const targetStatus = status || existing.status;

  if (status === "LOST") {
    if (!lostCategory) {
      return NextResponse.json(
        { error: "Vui lòng chọn nhóm nguyên nhân chính khi khách không tiếp tục." },
        { status: 400 }
      );
    }
    if (!reason || reason.length < 3) {
      return NextResponse.json(
        { error: "Vui lòng ghi rõ chi tiết lý do khách không tiếp tục để cải thiện sản phẩm & tư vấn." },
        { status: 400 }
      );
    }
  }

  if (
    assignedToId === null &&
    !["WON", "LOST"].includes(targetStatus)
  ) {
    return NextResponse.json(
      { error: "Mỗi yêu cầu đang xử lý bắt buộc phải có người chịu trách nhiệm." },
      { status: 400 }
    );
  }

  let newAssignee: { id: string; name: string } | null = null;
  if (assignedToId) {
    newAssignee = await prisma.user.findFirst({
      where: { id: assignedToId, status: "ACTIVE" },
      select: { id: true, name: true },
    });
    if (!newAssignee) {
      return NextResponse.json({ error: "Người phụ trách không khả dụng." }, { status: 400 });
    }
  }

  const now = new Date();
  const shouldStampFirstResponse =
    status !== undefined && status !== "NEW" && !existing.firstRespondedAt;
  const shouldStampQualified =
    status !== undefined &&
    ["QUALIFIED", "QUOTED", "WON"].includes(status) &&
    !existing.qualifiedAt;

  const updated = await prisma.lead.update({
    where: { id },
    data: {
      ...(status ? { status } : {}),
      ...(priority ? { priority } : {}),
      ...(source ? { source } : {}),
      ...(assignedToId !== undefined ? { assignedToId } : {}),
      ...(responseDeadlineAt ? { responseDeadlineAt: new Date(responseDeadlineAt) } : {}),
      ...(shouldStampFirstResponse ? { firstRespondedAt: now } : {}),
      ...(shouldStampQualified ? { qualifiedAt: now } : {}),
      ...(status === "LOST" && lostCategory ? { lostCategory } : {}),
      ...(status === "LOST" && reason ? { lostReason: reason } : {}),
    },
    include: {
      assignedTo: { select: { name: true, code: true, title: true } },
    },
  });

  // Notify new assignee when ownership is transferred
  if (assignedToId && assignedToId !== existing.assignedToId && newAssignee) {
    await prisma.notification.create({
      data: {
        recipientId: newAssignee.id,
        type: "LEAD_ASSIGNED",
        severity: "INFO",
        leadCode: updated.code,
        targetHref: `/admin/leads?highlight=${encodeURIComponent(updated.code)}`,
        title: `${session.name} đã phân công yêu cầu ${updated.code} cho bạn`,
        body: `Khách hàng: ${updated.contactName} (${updated.phone}) · Hạn phản hồi: ${formatDateTimeVi(
          updated.responseDeadlineAt
        )}.`,
      },
    });
  }

  const lostCatLabel = lostCategory ? LOST_CATEGORY_MAP[lostCategory]?.label : "";

  await prisma.auditLog.create({
    data: {
      userId: session.id,
      actorName: session.name,
      action: "UPDATE_LEAD_STATUS",
      module: "M04 - Lead",
      targetId: updated.code,
      detail: `Cập nhật Lead ${updated.code} → ${updated.status}${
        shouldStampFirstResponse ? " · Đã ghi nhận phản hồi đầu tiên" : ""
      }${lostCatLabel ? ` · Nhóm lý do dừng: ${lostCatLabel}` : ""}${
        reason ? ` · Chi tiết: ${reason}` : ""
      }${assignedToId && newAssignee ? ` · Phụ trách: ${newAssignee.name}` : ""}`,
      severity: status === "LOST" ? "WARNING" : "INFO",
    },
  });

  return NextResponse.json(serializeData(updated));
}
