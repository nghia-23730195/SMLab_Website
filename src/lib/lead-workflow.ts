export interface LostCategoryMeta {
  code: string;
  label: string;
  targetTeam: string;
  improvementAction: string;
}

export const LOST_REASON_CATEGORIES: LostCategoryMeta[] = [
  {
    code: "BUDGET_MISMATCH",
    label: "Ngân sách chưa phù hợp / Chờ dự toán kỳ sau",
    targetTeam: "Tư vấn & Cấu hình giải pháp",
    improvementAction:
      "Đề xuất phương án chia giai đoạn đầu tư theo mô-đun hoặc gói thuê thiết bị thực hành theo học kỳ.",
  },
  {
    code: "MISSING_FEATURE_SPEC",
    label: "Thiếu tính năng / Thông số sản phẩm chưa đáp ứng",
    targetTeam: "Sản phẩm & Nghiên cứu R&D",
    improvementAction:
      "Tổng hợp thông số khách cần vào danh sách cải tiến phần cứng/đầu dò hoặc chuyển sang chào gói R&D tùy biến.",
  },
  {
    code: "LEAD_TIME_URGENT",
    label: "Tiến độ cung ứng / gia công chưa kịp mốc khách cần gấp",
    targetTeam: "Sản xuất & Kế hoạch tồn kho",
    improvementAction:
      "Bổ sung định mức tồn kho an toàn cho các bộ KIT cốt lõi và linh kiện bán dẫn có thời gian nhập dài.",
  },
  {
    code: "COMPETITOR_CHOSEN",
    label: "Khách chọn phương án / nhà cung cấp khác",
    targetTeam: "Kinh doanh & Định vị sản phẩm",
    improvementAction:
      "Làm rõ lợi thế chủ động linh kiện bảo trì tại Hà Nội, mở mã nguồn và giáo trình tiếng Việt ngay từ bước đề xuất đầu.",
  },
  {
    code: "SLOW_RESPONSE",
    label: "Phản hồi tư vấn hoặc gửi báo giá chậm hơn kỳ vọng",
    targetTeam: "Vận hành Kinh doanh",
    improvementAction:
      "Siết chặt nhắc việc trước hạn phản hồi SLA và phân công kỹ sư dự phòng khi người phụ trách đi công tác lắp đặt.",
  },
  {
    code: "PROJECT_POSTPONED",
    label: "Đơn vị tạm hoãn / thay đổi kế hoạch triển khai",
    targetTeam: "Chăm sóc Khách hàng",
    improvementAction:
      "Đặt lịch hỏi thăm lại trước kỳ lập kế hoạch năm học hoặc quý ngân sách tiếp theo của đơn vị.",
  },
  {
    code: "UNREACHABLE_INVALID",
    label: "Không liên lạc được / Sai số điện thoại",
    targetTeam: "Tiếp nhận Yêu cầu",
    improvementAction:
      "Gửi email đối chiếu (nếu có) và duy trì phiếu xác nhận trực tuyến để khách chủ động kiểm tra lại thông tin đã nhập.",
  },
];

export const LOST_CATEGORY_MAP: Record<string, LostCategoryMeta> = Object.fromEntries(
  LOST_REASON_CATEGORIES.map((c) => [c.code, c])
);

export const VALID_LOST_CATEGORIES = [
  "BUDGET_MISMATCH",
  "MISSING_FEATURE_SPEC",
  "LEAD_TIME_URGENT",
  "COMPETITOR_CHOSEN",
  "SLOW_RESPONSE",
  "PROJECT_POSTPONED",
  "UNREACHABLE_INVALID",
] as const;

export type LostCategoryCode = (typeof VALID_LOST_CATEGORIES)[number];

import {deadlineMs as getDeadlineMs} from "./business-hours";
export {calculateResponseDeadline} from "./business-hours";

export function formatDateTimeVi(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return "—";
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

export type DeadlineStatusKind =
  | "OVERDUE"
  | "DUE_SOON"
  | "ON_TRACK"
  | "RESPONDED_ON_TIME"
  | "RESPONDED_LATE"
  | "NO_DEADLINE";

export interface DeadlineEvaluation {
  kind: DeadlineStatusKind;
  diffHours: number;
  badgeText: string;
}

function fmtHoursShort(hours: number): string {
  const absMins = Math.max(1, Math.round(Math.abs(hours) * 60));
  if (absMins < 60) return `${absMins} phút`;
  const absHours = Math.abs(hours);
  if (absHours < 24) return `${absHours.toFixed(1)} giờ`;
  return `${(absHours / 24).toFixed(1)} ngày`;
}

export function evaluateLeadDeadline(
  lead: {
    status: string;
    createdAt: string | Date;
    priority?: string;
    responseDeadlineAt?: string | Date | null;
    firstRespondedAt?: string | Date | null;
  },
  nowMs = Date.now()
): DeadlineEvaluation {
  const deadlineMs = getDeadlineMs(lead);

  if (lead.firstRespondedAt || lead.status !== "NEW") {
    const respondedMs = lead.firstRespondedAt
      ? new Date(lead.firstRespondedAt).getTime()
      : nowMs;
    const responseElapsedHours =
      (respondedMs - new Date(lead.createdAt).getTime()) / 3600_000;
    if (respondedMs <= deadlineMs) {
      return {
        kind: "RESPONDED_ON_TIME",
        diffHours: (deadlineMs - respondedMs) / 3600_000,
        badgeText: `Đúng hạn (${fmtHoursShort(responseElapsedHours)})`,
      };
    }
    return {
      kind: "RESPONDED_LATE",
      diffHours: (respondedMs - deadlineMs) / 3600_000,
      badgeText: `Phản hồi trễ ${fmtHoursShort((respondedMs - deadlineMs) / 3600_000)}`,
    };
  }

  const remainingHours = (deadlineMs - nowMs) / 3600_000;
  if (remainingHours < 0) {
    return {
      kind: "OVERDUE",
      diffHours: Math.abs(remainingHours),
      badgeText: `Quá hạn ${fmtHoursShort(remainingHours)}`,
    };
  }
  if (remainingHours <= 4) {
    return {
      kind: "DUE_SOON",
      diffHours: remainingHours,
      badgeText: `Sắp đến hạn (còn ${fmtHoursShort(remainingHours)})`,
    };
  }
  return {
    kind: "ON_TRACK",
    diffHours: remainingHours,
    badgeText: `Còn ${fmtHoursShort(remainingHours)}`,
  };
}
