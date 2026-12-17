// Quy tắc dùng chung cho cửa hàng (linh kiện, mô hình STEM, bộ KIT).
// File này không truy cập cơ sở dữ liệu, dùng được ở cả trình duyệt và máy chủ.

/** Các danh mục được bán trực tiếp có giá trên website. Các danh mục khác vẫn đi theo luồng báo giá. */
export const SHOP_CATEGORIES = ["COMPONENT", "STEM_MODEL", "STEM_KIT"] as const;

export const COMPONENT_GROUPS = [
  { key: "MCU", label: "Vi điều khiển & bo mạch", icon: "memory" },
  { key: "SENSOR", label: "Cảm biến", icon: "sensors" },
  { key: "MOTOR", label: "Động cơ & truyền động", icon: "settings" },
  { key: "POWER", label: "Nguồn & pin", icon: "battery_charging_full" },
  { key: "DISPLAY", label: "Màn hình & LED", icon: "tv" },
  { key: "COMM", label: "Module truyền thông", icon: "wifi" },
  { key: "PASSIVE", label: "Linh kiện thụ động", icon: "electrical_services" },
  { key: "WIRE", label: "Dây, jack & breadboard", icon: "cable" },
  { key: "MECH", label: "Cơ khí & khung", icon: "construction" },
  { key: "TOOL", label: "Dụng cụ", icon: "handyman" },
] as const;

export type ComponentGroup = (typeof COMPONENT_GROUPS)[number]["key"];
export const COMPONENT_GROUP_LABELS: Record<string, string> = Object.fromEntries(COMPONENT_GROUPS.map((g) => [g.key, g.label]));

export function isShopCategory(category: string) {
  return (SHOP_CATEGORIES as readonly string[]).includes(category);
}

/** Sản phẩm đặt mua trực tiếp được khi thuộc danh mục cửa hàng, đã xuất bản và có giá. */
export function isPurchasable(p: { category: string; priceVnd: number; status?: string }) {
  return isShopCategory(p.category) && p.priceVnd > 0 && (p.status === undefined || p.status === "PUBLISHED");
}

export type StockState = "IN_STOCK" | "LOW" | "OUT";

export function stockState(stockQty: number, minStockQty = 5): StockState {
  if (stockQty <= 0) return "OUT";
  if (stockQty <= Math.max(1, Math.min(minStockQty, 10))) return "LOW";
  return "IN_STOCK";
}

export const STOCK_LABELS: Record<StockState, string> = {
  IN_STOCK: "Còn hàng",
  LOW: "Sắp hết",
  OUT: "Hết hàng · nhận đặt trước",
};

export const SHIPPING_METHODS = {
  PICKUP_WORKSHOP: "Nhận tại xưởng Hòa Lạc",
  PICKUP_OFFICE: "Nhận tại văn phòng (theo lịch hẹn)",
  DELIVERY: "Giao hàng tận nơi",
} as const;

export const PAYMENT_METHODS = {
  COD: "Thanh toán khi nhận hàng (COD)",
  BANK_TRANSFER: "Chuyển khoản ngân hàng",
} as const;

export const ORDER_STATUS_FLOW = ["PENDING", "CONFIRMED", "READY_TO_SHIP", "DELIVERED"] as const;

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  IN_PRODUCTION: "Đang chuẩn bị",
  READY_TO_SHIP: "Đang giao / chờ nhận",
  DELIVERED: "Đã giao",
  CANCELLED: "Đã hủy",
};

export const MAX_LINE_QTY = 999;
export const MAX_CART_LINES = 60;

/** Bỏ dấu tiếng Việt để tìm kiếm không dấu. */
export function foldVietnamese(value: string) {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
}
