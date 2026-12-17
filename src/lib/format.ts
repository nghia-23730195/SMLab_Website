export function formatVnd(amount: number | bigint | null | undefined): string {
  const n = Number(amount ?? 0);
  return new Intl.NumberFormat("vi-VN").format(n) + " ₫";
}

export function formatVndCompact(amount: number | bigint | null | undefined): string {
  const n = Number(amount ?? 0);
  if (Math.abs(n) >= 1_000_000_000) {
    return (n / 1_000_000_000).toFixed(2).replace(".", ",") + " tỷ ₫";
  }
  if (Math.abs(n) >= 1_000_000) {
    return (n / 1_000_000).toFixed(1).replace(".", ",") + " tr ₫";
  }
  return formatVnd(n);
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export const CATEGORY_LABELS: Record<string, string> = {
  STEM_KIT: "Bộ KIT STEM",
  STEM_MODEL: "Mô hình STEM",
  COMPONENT: "Linh kiện điện tử",
  IOT_MODULE: "Điện tử & IoT",
  ROBOTICS: "Robotics & AI",
  LAB_EQUIPMENT: "Thiết bị phòng lab",
  "3D_SERVICE": "Thiết kế và in 3D",
  SOFTWARE: "Phần mềm & Điều khiển",
};

export const STATUS_META: Record<string, { label: string; tone: "success" | "warning" | "error" | "info" | "neutral" }> = {
  ACTIVE: { label: "Đang hoạt động", tone: "success" },
  PUBLISHED: { label: "Đã xuất bản", tone: "success" },
  COMPLETED: { label: "Hoàn thành", tone: "success" },
  APPROVED: { label: "Đã phê duyệt", tone: "success" },
  PASSED: { label: "Đạt chuẩn QC", tone: "success" },
  PAID: { label: "Đã thanh toán", tone: "success" },
  DELIVERED: { label: "Đã giao hàng", tone: "success" },
  RECEIVED: { label: "Đã nhập kho", tone: "success" },
  RELEASED: { label: "Đã phát hành", tone: "success" },
  ON_TRACK: { label: "Đúng tiến độ", tone: "success" },
  WON: { label: "Đã chốt", tone: "success" },

  NEW: { label: "Mới tiếp nhận", tone: "info" },
  CONTACTED: { label: "Đã liên hệ", tone: "info" },
  QUALIFIED: { label: "Đủ điều kiện", tone: "info" },
  QUOTED: { label: "Đã báo giá", tone: "info" },
  SENT: { label: "Đã gửi khách", tone: "info" },
  CONFIRMED: { label: "Đã xác nhận", tone: "info" },
  IN_PRODUCTION: { label: "Đang sản xuất", tone: "info" },
  PRINTING: { label: "Đang in 3D", tone: "info" },
  ASSEMBLY: { label: "Đang lắp ráp", tone: "info" },
  QC_TESTING: { label: "Đang kiểm định QC", tone: "info" },
  ORDERED: { label: "Đã đặt hàng", tone: "info" },
  READY_TO_SHIP: { label: "Sẵn sàng giao", tone: "info" },

  PENDING: { label: "Chờ xử lý", tone: "warning" },
  UNPAID: { label: "Chưa thanh toán", tone: "warning" },
  REFUNDED: { label: "Đã hoàn tiền", tone: "neutral" },
  DRAFT: { label: "Bản nháp", tone: "neutral" },
  QUEUED: { label: "Chờ in", tone: "warning" },
  IN_REVIEW: { label: "Đang thẩm định", tone: "warning" },
  AT_RISK: { label: "Cần chú ý", tone: "warning" },
  EXPIRING_SOON: { label: "Sắp hết hạn", tone: "warning" },
  PROSPECT: { label: "Tiềm năng", tone: "warning" },
  PARTIAL: { label: "Giao một phần", tone: "warning" },
  PLANNED: { label: "Đã lập kế hoạch", tone: "neutral" },

  DELAYED: { label: "Chậm tiến độ", tone: "error" },
  OVERDUE: { label: "Quá hạn", tone: "error" },
  FAILED: { label: "Lỗi / Không đạt", tone: "error" },
  REJECTED: { label: "Từ chối", tone: "error" },
  CANCELLED: { label: "Đã hủy", tone: "error" },
  EXPIRED: { label: "Hết hạn", tone: "error" },
  REWORK: { label: "Cần sửa lại", tone: "error" },
  INACTIVE: { label: "Ngừng hoạt động", tone: "neutral" },
  ARCHIVED: { label: "Lưu trữ", tone: "neutral" },
};
