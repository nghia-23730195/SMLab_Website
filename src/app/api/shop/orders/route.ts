import { canWrite } from "@/lib/staff-guard";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { vietnamPhone } from "@/lib/vietnam-phone";
import { alreadySubmitted, claim, clean, duplicate, fingerprint, guardForm } from "@/lib/form-guard";
import { pickResponsibleAssignee } from "@/lib/lead-sla-server";
import { formatVnd } from "@/lib/format";
import { MAX_CART_LINES, MAX_LINE_QTY, ORDER_STATUS_LABELS, PAYMENT_METHODS, SHIPPING_METHODS } from "@/lib/shop";
import { allocateOrderCode, ensureShopColumns, findOrCreateRetailCustomer, orderToken, priceCart } from "@/lib/shop-server";
import { absoluteUrl, emailLayout, escapeHtml, sendEmail, sendTelegram, staffRecipients } from "@/lib/outbound";

export const dynamic = "force-dynamic";

const orderSchema = z
  .object({
    contactName: z.string().trim().min(2, "Vui lòng nhập họ tên.").max(120),
    phone: vietnamPhone,
    email: z.union([z.literal(""), z.string().trim().email("Email chưa đúng định dạng.").max(160)]).default(""),
    organization: z.string().trim().max(160).default(""),
    shippingMethod: z.enum(Object.keys(SHIPPING_METHODS) as [keyof typeof SHIPPING_METHODS]),
    address: z.string().trim().max(400).default(""),
    paymentMethod: z.enum(Object.keys(PAYMENT_METHODS) as [keyof typeof PAYMENT_METHODS]),
    note: z.string().trim().max(1000).default(""),
    items: z
      .array(z.object({ sku: z.string().trim().min(1).max(80), qty: z.number().int().min(1).max(MAX_LINE_QTY) }))
      .min(1, "Giỏ hàng đang trống.")
      .max(MAX_CART_LINES),
  })
  .refine((d) => d.shippingMethod !== "DELIVERY" || d.address.length >= 10, {
    path: ["address"],
    message: "Vui lòng nhập địa chỉ giao hàng đầy đủ (số nhà, đường, phường/xã, tỉnh/thành).",
  });

function lineText(l: { sku: string; name: string; qty: number; unit: string; lineTotalVnd: number; backorder: boolean }) {
  return `${l.qty} × ${l.name} (${l.sku}) = ${formatVnd(l.lineTotalVnd)}${l.backorder ? " · đặt trước" : ""}`;
}

export async function POST(req: Request) {
  const blocked = await guardForm(req);
  if (blocked) return blocked;
  const parsed = orderSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ error: issue?.message || "Thông tin đặt hàng chưa hợp lệ.", field: issue?.path.join(".") }, { status: 400 });
  }
  const d = parsed.data;
  await ensureShopColumns();

  const { lines, unavailable, subtotal } = await priceCart(d.items);
  if (unavailable.length) {
    return NextResponse.json({ error: `Một số mã hiện không còn bán: ${unavailable.join(", ")}. Vui lòng xóa khỏi giỏ rồi đặt lại.`, unavailable }, { status: 409 });
  }

  const key = fingerprint(d.phone, ["shop", d.shippingMethod, clean(d.address), lines.map((l) => [l.sku, l.qty]).sort()]);
  if (await alreadySubmitted(key)) return duplicate();

  const owner = await pickResponsibleAssignee("PRODUCT");
  const token = orderToken();
  const shippingAddress = d.shippingMethod === "DELIVERY" ? d.address : SHIPPING_METHODS[d.shippingMethod];
  // Ngày giao dự kiến: 2 ngày làm việc nếu đủ hàng, 7 ngày nếu có hàng đặt trước.
  const deliveryDate = new Date(Date.now() + (lines.some((l) => l.backorder) ? 7 : 2) * 86_400_000);

  let order;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      order = await prisma.$transaction(async (tx) => {
        const code = await allocateOrderCode(tx);
        if (!(await claim(tx, key, code))) return null;
        const customer = await findOrCreateRetailCustomer(tx, {
          name: d.contactName, phone: d.phone, email: d.email, organization: d.organization, address: d.address,
        });
        return tx.salesOrder.create({
          data: {
            code, customerId: customer.id, status: "PENDING", channel: "WEB_SHOP",
            contactName: d.contactName, contactPhone: d.phone, contactEmail: d.email || null,
            shippingMethod: d.shippingMethod, shippingAddress, paymentMethod: d.paymentMethod,
            subtotalVnd: BigInt(subtotal), totalVnd: BigInt(subtotal), note: d.note || null,
            accessToken: token, deliveryDate, itemsJson: JSON.stringify(lines),
          },
        });
      });
      break;
    } catch (err) {
      if (attempt === 4) throw err;
      await new Promise((r) => setTimeout(r, 20 + Math.random() * 40));
    }
  }
  if (!order) return duplicate();

  const orderUrl = absoluteUrl(`/don-hang/${order.code}?token=${token}`);
  const adminUrl = absoluteUrl(`/admin/orders?highlight=${encodeURIComponent(order.code)}`);
  const itemsText = lines.map(lineText).join("\n");

  await prisma.notification.create({
    data: {
      recipientId: owner?.id ?? null, type: "NEW_ORDER", severity: "WARNING", targetHref: `/admin/orders?highlight=${encodeURIComponent(order.code)}`,
      title: `Đơn hàng mới ${order.code} · ${formatVnd(subtotal)}`,
      body: `${d.contactName} (${d.phone}) · ${lines.length} mã hàng · ${PAYMENT_METHODS[d.paymentMethod]} · ${SHIPPING_METHODS[d.shippingMethod]}`,
    },
  }).catch(() => console.error("Order notification failed", order.code));
  await prisma.auditLog.create({
    data: { actorName: "Website", action: "NEW_WEB_ORDER", module: "M10 - Đơn hàng", targetId: order.code, detail: `Đơn ${order.code} · ${formatVnd(subtotal)} · ${d.contactName}`, severity: "INFO" },
  }).catch(() => {});

  const rows: [string, string][] = [
    ["Mã đơn", order.code], ["Sản phẩm", itemsText], ["Tạm tính", formatVnd(subtotal)],
    ["Nhận hàng", shippingAddress], ["Thanh toán", PAYMENT_METHODS[d.paymentMethod]], ["Ghi chú", d.note],
  ];
  const [, customerMailed] = await Promise.all([
    sendEmail({
      to: staffRecipients([owner?.email]),
      subject: `[SM-LAB] Đơn hàng mới ${order.code} · ${formatVnd(subtotal)}`,
      replyTo: d.email || undefined,
      html: emailLayout(`Đơn hàng mới ${order.code}`, [["Khách", `${d.contactName} · ${d.phone}${d.email ? " · " + d.email : ""}`], ["Đơn vị", d.organization], ...rows], "<p>Vui lòng gọi xác nhận đơn và báo phí giao hàng (nếu có).</p>", { label: "Mở đơn hàng", href: adminUrl }),
      text: `Đơn hàng mới ${order.code}\n${d.contactName} · ${d.phone}\n${itemsText}\nTạm tính: ${formatVnd(subtotal)}\n${adminUrl}`,
    }),
    d.email
      ? sendEmail({
          to: [d.email],
          subject: `SM-LAB đã nhận đơn hàng ${order.code}`,
          html: emailLayout(`Đã nhận đơn hàng ${order.code}`, rows, `<p>Chào ${escapeHtml(d.contactName)},</p><p>Cảm ơn bạn đã đặt hàng. Nhân viên SM-LAB sẽ gọi số <strong>${escapeHtml(d.phone)}</strong> để xác nhận đơn${d.paymentMethod === "BANK_TRANSFER" ? " và gửi thông tin chuyển khoản" : ""}. Phí giao hàng (nếu có) được báo khi xác nhận.</p>`, { label: "Theo dõi đơn hàng", href: orderUrl }),
          text: `SM-LAB đã nhận đơn ${order.code}.\n${itemsText}\nTạm tính: ${formatVnd(subtotal)}\nTheo dõi: ${orderUrl}`,
        })
      : Promise.resolve(false),
    sendTelegram(`SM-LAB · 🛒 Đơn hàng mới ${order.code} · ${formatVnd(subtotal)} · ${lines.length} mã hàng\n${adminUrl}`),
  ]);

  return NextResponse.json(
    {
      code: order.code, token, orderUrl: `/don-hang/${order.code}?token=${token}`,
      subtotalVnd: subtotal, lines, emailed: customerMailed,
      shippingLabel: SHIPPING_METHODS[d.shippingMethod], paymentLabel: PAYMENT_METHODS[d.paymentMethod],
    },
    { status: 201 }
  );
}

// ── Quản trị: cập nhật trạng thái, thanh toán, phí giao ──────────────────────
const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["PENDING", "CONFIRMED", "IN_PRODUCTION", "READY_TO_SHIP", "DELIVERED", "CANCELLED"]).optional(),
  paymentStatus: z.enum(["UNPAID", "PAID", "REFUNDED"]).optional(),
  shippingFeeVnd: z.number().int().min(0).max(100_000_000).optional(),
});

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  if (!["SUPER_ADMIN", "SALES"].includes(session.roleCode) || !await canWrite(session,"m10:write",req)) return NextResponse.json({ error: "Không có quyền cập nhật đơn hàng" }, { status: 403 });
  if (process.env.NEXT_PUBLIC_DEMO_READONLY === "1") return NextResponse.json({ error: "Bản demo chỉ xem" }, { status: 403 });
  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Dữ liệu cập nhật không hợp lệ" }, { status: 400 });
  await ensureShopColumns();
  const { id, status, paymentStatus, shippingFeeVnd } = parsed.data;

  const result = await prisma.$transaction(async (tx) => {
    const current = await tx.salesOrder.findUnique({ where: { id } });
    if (!current || current.channel==="CRM") return null;
    const lines = JSON.parse(current.itemsJson || "[]") as { sku: string; qty: number }[];
    let stockApplied = current.stockApplied;
    // Trừ kho khi xác nhận đơn web; hoàn kho nếu hủy sau khi đã trừ.
    if (current.channel === "WEB_SHOP" && status && status !== "CANCELLED" && status !== "PENDING" && !stockApplied) {
      for (const l of lines) await tx.$executeRaw`UPDATE Product SET stockQty = MAX(0, stockQty - ${l.qty}) WHERE sku = ${l.sku}`;
      stockApplied = true;
    }
    if (status === "CANCELLED" && stockApplied) {
      for (const l of lines) await tx.$executeRaw`UPDATE Product SET stockQty = stockQty + ${l.qty} WHERE sku = ${l.sku}`;
      stockApplied = false;
    }
    const fee = shippingFeeVnd !== undefined ? BigInt(shippingFeeVnd) : current.shippingFeeVnd;
    const updated = await tx.salesOrder.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(paymentStatus ? { paymentStatus } : {}),
        shippingFeeVnd: fee,
        totalVnd: (current.channel === "WEB_SHOP" ? current.subtotalVnd : current.totalVnd - current.shippingFeeVnd) + fee,
        stockApplied,
      },
    });
    await tx.auditLog.create({
      data: {
        userId: session.id, actorName: session.name, action: "UPDATE_ORDER", module: "M10 - Đơn hàng", targetId: updated.code, severity: "INFO",
        detail: [status && `Trạng thái: ${ORDER_STATUS_LABELS[status] || status}`, paymentStatus && `Thanh toán: ${paymentStatus}`, shippingFeeVnd !== undefined && `Phí giao: ${formatVnd(shippingFeeVnd)}`].filter(Boolean).join(" · "),
      },
    });
    return { before: current, after: updated };
  });
  if (!result) return NextResponse.json({ error: "Không tìm thấy đơn hàng" }, { status: 404 });

  const { before, after } = result;
  if (status && status !== before.status && after.contactEmail && ["CONFIRMED", "READY_TO_SHIP", "DELIVERED", "CANCELLED"].includes(status)) {
    const link = absoluteUrl(`/don-hang/${after.code}?token=${after.accessToken}`);
    await sendEmail({
      to: [after.contactEmail],
      subject: `Đơn hàng ${after.code}: ${ORDER_STATUS_LABELS[status]}`,
      html: emailLayout(`Đơn hàng ${after.code}: ${ORDER_STATUS_LABELS[status]}`, [["Tổng tiền", formatVnd(after.totalVnd)], ["Nhận hàng", after.shippingAddress]], `<p>Đơn hàng của bạn vừa được cập nhật trạng thái <strong>${escapeHtml(ORDER_STATUS_LABELS[status])}</strong>.</p>`, { label: "Xem đơn hàng", href: link }),
      text: `Đơn hàng ${after.code}: ${ORDER_STATUS_LABELS[status]}\nTổng tiền: ${formatVnd(after.totalVnd)}\n${link}`,
    });
  }
  return NextResponse.json({ ok: true, id: after.id, status: after.status, paymentStatus: after.paymentStatus, shippingFeeVnd: Number(after.shippingFeeVnd), totalVnd: Number(after.totalVnd) });
}
