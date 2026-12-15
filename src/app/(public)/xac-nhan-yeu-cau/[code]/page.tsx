import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {booking} from "@/lib/marketing"
import {slotLabel,bookingLabels} from "@/lib/appointments"
import {deadlineMs} from "@/lib/business-hours"
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getSiteSettings } from "@/lib/site-settings";
import { formatDateTimeVi } from "@/lib/lead-workflow";
import { PrintDocButton } from "@/components/PrintDocButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Phiếu xác nhận tiếp nhận yêu cầu | SM-LAB",
  robots: { index: false, follow: false },
};

const INTEREST_TITLES: Record<string, string> = {
  PRODUCT: "Thiết bị & Bộ KIT STEM",
  SOLUTION: "Phòng Lab STEM trọn gói",
  SERVICE: "In 3D, Cơ khí CAD & Bảo trì",
  CUSTOM_RD: "Thiết kế Mạch & Chế tạo riêng",
  UNSURE: "Tư vấn định hướng giải pháp phù hợp",
};

interface ReceiptItem {
  sku: string;
  name: string;
  qty: number;
  note?: string;
}

export default async function RequestConfirmationReceiptPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const [{ code }, { token }, session, settings] = await Promise.all([
    params,
    searchParams,
    getSession(),
    getSiteSettings(),
  ]);

  const lead = await prisma.lead.findUnique({
    where: { code },
    include: {
      assignedTo: { select: { name: true, title: true, email: true } },
    },
  });

  if (!lead) notFound();

  const authorizedByToken =
    Boolean(token) && Boolean(lead.receiptToken) && token === lead.receiptToken;
  const authorizedByStaff = Boolean(session);

  if (!authorizedByToken && !authorizedByStaff) {
    notFound();
  }

  const {orderStage}=await import("@/lib/model-orders")
  const appointment=await booking(code)
  const order=await orderStage(code)
  let items: ReceiptItem[] = [];
  try {
    const parsed = JSON.parse(lead.itemsJson || "[]");
    if (Array.isArray(parsed)) items = parsed;
  } catch {
    // ignore malformed json
  }

  return (
    <div className="max-w-4xl mx-auto px-gutter-md lg:px-gutter-lg py-10 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/lien-he"
          className="inline-flex items-center gap-1.5 text-label-lg text-primary font-medium hover:underline"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-title-sm">
            arrow_back
          </span>
          Quay lại trang Tư vấn &amp; Báo giá
        </Link>
        <PrintDocButton />
      </div>

      <article className="bg-surface border border-outline rounded-lg p-6 lg:p-8 flex flex-col gap-6 print:border-0 print:p-0">
        {/* Header */}
        <header className="border-b border-outline pb-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm text-success font-semibold">
              Phiếu tiếp nhận yêu cầu
            </span>
            <h1 className="font-headline text-headline-md text-on-surface">
              Đã ghi nhận yêu cầu <span className="font-mono text-primary">{lead.code}</span>
            </h1>{appointment&&<p className="my-3 font-semibold">Lịch tư vấn · {slotLabel(appointment.slot)} · {appointment.channel} · {bookingLabels[appointment.state]}</p>}
            {order&&<section className="my-3 rounded-lg p-4 bg-primary-container">
              <h2 className="font-semibold">Tiến độ mô hình STEM · {order.stage}</h2>
              <p>Cập nhật {formatDateTimeVi(new Date(order.updated))}. Tải lại trang để xem tiến độ mới nhất.</p>
              <p>Giữ riêng liên kết này để tra cứu. Chi phí dự toán chờ kỹ sư xác nhận.</p>
            </section>}
            <p className="text-body-sm text-on-surface-subtle">
              Thời điểm ghi nhận: <strong>{formatDateTimeVi(lead.createdAt)}</strong>
              {lead.email
                ? ` · Email liên hệ ${lead.email}`
                : " · Đã cấp phiếu xác nhận trực tuyến"}
            </p>
          </div>

          <div className="text-body-sm text-on-surface-muted sm:text-right shrink-0">
            <p className="font-semibold text-on-surface">{settings.companyName}</p>
            <p>{settings.domain}</p>
            <p className="font-mono">{settings.hotline}</p>
            <p>{settings.email}</p>
          </div>
        </header>

        {/* Responsible Person & Response Deadline */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-body-sm">
          <div className="p-4 rounded-md bg-primary-container/40 border border-primary/25 flex flex-col gap-1">
            <span className="text-label-sm text-primary font-semibold">
              Người chịu trách nhiệm xử lý
            </span>
            <strong className="font-title text-title-md text-on-surface">
              {lead.assignedTo?.name || "Bộ phận Tư vấn Kỹ thuật SM-LAB"}
            </strong>
            <span className="text-on-surface-subtle">
              {lead.assignedTo?.title || "Kỹ sư Tư vấn & Dự toán Giải pháp"}
            </span>
          </div>

          <div className="p-4 rounded-md bg-surface-canvas border border-outline flex flex-col gap-1">
            <span className="text-label-sm text-on-surface-muted font-semibold">
              Hạn phản hồi đầu tiên
            </span>
            <strong className="font-mono text-title-md text-primary">
              Trước {formatDateTimeVi(new Date(deadlineMs(lead)))}
            </strong>
            <span className="text-on-surface-subtle">
              Khung giờ làm việc: {settings.workingHours}
            </span>
          </div>
        </section>

        {/* Echoed Customer & Request Details */}
        <section className="flex flex-col gap-3">
          <h2 className="font-title text-title-md text-on-surface">
            1. Thông tin người gửi và nội dung đã tiếp nhận
          </h2>
          <div className="border border-outline rounded-md divide-y divide-outline text-body-sm">
            <div className="grid grid-cols-1 sm:grid-cols-12 px-4 py-2.5 gap-1">
              <span className="sm:col-span-4 text-on-surface-muted">Họ và tên</span>
              <strong className="sm:col-span-8 text-on-surface">{lead.contactName}</strong>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 px-4 py-2.5 gap-1">
              <span className="sm:col-span-4 text-on-surface-muted">Số điện thoại liên hệ</span>
              <strong className="sm:col-span-8 font-mono text-on-surface">{lead.phone}</strong>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 px-4 py-2.5 gap-1">
              <span className="sm:col-span-4 text-on-surface-muted">Đơn vị / Trường học</span>
              <span className="sm:col-span-8 text-on-surface">{lead.organization}</span>
            </div>
            {lead.email && (
              <div className="grid grid-cols-1 sm:grid-cols-12 px-4 py-2.5 gap-1">
                <span className="sm:col-span-4 text-on-surface-muted">Email nhận báo giá</span>
                <span className="sm:col-span-8 text-on-surface">{lead.email}</span>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-12 px-4 py-2.5 gap-1">
              <span className="sm:col-span-4 text-on-surface-muted">Nhóm nhu cầu</span>
              <strong className="sm:col-span-8 text-on-surface">
                {INTEREST_TITLES[lead.interestType] || lead.interestType}
              </strong>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 px-4 py-2.5 gap-1">
              <span className="sm:col-span-4 text-on-surface-muted">Dự kiến ngân sách</span>
              <span className="sm:col-span-8 text-on-surface">
                {lead.budgetRange || "Chưa xác định"}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 px-4 py-2.5 gap-1">
              <span className="sm:col-span-4 text-on-surface-muted">Chi tiết yêu cầu</span>
              <span className="sm:col-span-8 text-on-surface whitespace-pre-line">
                {lead.message}
              </span>
            </div>
          </div>
        </section>

        {/* Echoed Requested Items */}
        <section className="flex flex-col gap-3">
          <h2 className="font-title text-title-md text-on-surface">
            2. Danh sách thiết bị / hạng mục đính kèm ({items.length} mã)
          </h2>
          {items.length === 0 ? (
            <p className="p-4 rounded-md bg-surface-canvas border border-outline text-body-sm text-on-surface-subtle">
              Yêu cầu tư vấn theo nhu cầu (chưa chọn sẵn mã thiết bị cụ thể — kỹ sư phụ trách sẽ gợi ý danh mục phù hợp khi liên hệ).
            </p>
          ) : (
            <div className="border border-outline rounded-md divide-y divide-outline text-body-sm">
              {items.map((it) => (
                <div key={it.sku} className="p-4 flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium text-on-surface">
                      <span className="font-mono text-primary font-semibold">{it.sku}</span> ·{" "}
                      {it.name}
                    </span>
                    <span className="font-mono font-semibold text-on-surface shrink-0">
                      Số lượng: {it.qty}
                    </span>
                  </div>
                  {it.note && (
                    <p className="text-label-md text-on-surface-subtle">
                      Ghi chú riêng: <em>{it.note}</em>
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Footer Note */}
        <footer className="p-4 rounded-md bg-surface-canvas border border-outline text-label-md text-on-surface-subtle flex flex-col gap-1">
          <p>
            <strong className="text-on-surface">Lưu ý đối chiếu:</strong> Khi cần bổ sung thông tin, thay đổi cấu hình hoặc kiểm tra tiến độ báo giá, Quý khách vui lòng đọc mã yêu cầu{" "}
            <strong className="font-mono text-primary">{lead.code}</strong> qua Hotline{" "}
            <strong className="font-mono text-on-surface">{settings.hotline}</strong> hoặc Email{" "}
            <strong className="text-on-surface">{settings.email}</strong>.
          </p>
        </footer>
      </article>
    </div>
  );
}
