---
name: "SMLab OS — Hệ thống Thiết kế Thống nhất"
description: "Hệ thống thiết kế công nghiệp tối giản, chính xác và thống nhất cho Website doanh nghiệp SMLab (smlabvn.com) và Nền tảng Quản trị Nội bộ SMLab OS (admin.smlabvn.com)."
---

## Overview

SMLab OS phục vụ đồng thời hai môi trường: Website giới thiệu doanh nghiệp và danh mục sản phẩm công khai (`smlabvn.com`) và Nền tảng Quản trị Doanh nghiệp Nội bộ (`admin.smlabvn.com`). Thiết kế mang phong cách **Corporate Technology & Industrial Minimalist** — sạch sẽ, chuẩn mực kỹ thuật, phân cấp thông tin rõ ràng, ưu tiên khả năng đọc dữ liệu mật độ cao và độ tin cậy tuyệt đối.

- **Đối tượng mục tiêu:** Trường học, trung tâm STEM, trường đại học, đối tác doanh nghiệp, tổ chức nghiên cứu (trên Website công khai) và Ban giám đốc, Kỹ sư R&D, Quản lý dự án, Nhân viên kinh doanh, Kho vận, Kế toán (trên Hệ thống quản trị nội bộ).
- **Nguyên tắc cốt lõi:** Nền trắng tinh khiết (`#FFFFFF`) kết hợp nền trang xám lạnh nhẹ (`#F8FAFC`), viền mảnh (`#E2E8F0`), bóng đổ tiết chế, không sử dụng glassmorphism hay hiệu ứng phát sáng dư thừa.

## Colors

Bảng màu được xây dựng từ sắc xanh công nghệ đặc trưng của SM-LAB (`#09658F`), kết hợp các sắc độ xanh kỹ thuật và hệ thống màu ngữ nghĩa chuẩn WCAG AA.

- **Primary (`#09658F`) & Deep Blue (`#084361`):** Màu nhận diện thương hiệu cốt lõi của SM-LAB, dùng cho nút hành động chính, thanh điều hướng chủ đạo và trạng thái kích hoạt.
- **Technology Blue (`#007BB5`) & Accent Blue (`#2196C4`):** Dùng cho liên kết, điểm nhấn kỹ thuật, biểu đồ và trạng thái tương tác.
- **Light Blue (`#EAF5FA`):** Nền nhấn nhẹ cho thẻ nổi bật, mục đang chọn trong sidebar và vùng thông tin kỹ thuật.
- **Màu ngữ nghĩa:** Chỉ sử dụng cho trạng thái hệ thống (Thành công, Cảnh báo, Lỗi, Thông tin), không dùng để trang trí.

```yaml
colors:
  primary: "#09658F"
  on-primary: "#FFFFFF"
  primary-deep: "#084361"
  on-primary-deep: "#FFFFFF"
  primary-tech: "#007BB5"
  on-primary-tech: "#FFFFFF"
  accent: "#2196C4"
  on-accent: "#0F172A"
  primary-container: "#EAF5FA"
  on-primary-container: "#084361"
  surface: "#FFFFFF"
  on-surface: "#0F172A"
  surface-canvas: "#F8FAFC"
  on-surface-canvas: "#0F172A"
  surface-subtle: "#F1F5F9"
  on-surface-subtle: "#475569"
  on-surface-muted: "#64748B"
  outline: "#E2E8F0"
  outline-strong: "#CBD5E1"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-brand: "#16A34A"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-brand: "#D97706"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  error: "#DC2626"
  on-error: "#FFFFFF"
  error-container: "#FEE2E2"
  on-error-container: "#7F1D1D"
  info: "#0369A1"
  on-info: "#FFFFFF"
  info-brand: "#0284C7"
  info-container: "#E0F2FE"
  on-info-container: "#0C4A6E"
```

## Typography

Hệ thống sử dụng **Be Vietnam Pro** cho toàn bộ tiêu đề (hỗ trợ hoàn hảo dấu tiếng Việt ở kích thước lớn và đậm), **Inter** cho giao diện và nội dung văn bản dài, và **JetBrains Mono** cho mã dự án, SKU linh kiện, số serial và thông số kỹ thuật.

```yaml
typography:
  display-lg:
    fontFamily: "Be Vietnam Pro"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 52px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Be Vietnam Pro"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Be Vietnam Pro"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Be Vietnam Pro"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.15px
  headline-sm:
    fontFamily: "Be Vietnam Pro"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Áp dụng lưới **12 cột** với bước nhảy chuẩn **4px / 8px**:
- **Website công khai (`smlabvn.com`):** Độ rộng nội dung tối đa `1280px`, căn giữa, khoảng đệm ngang `24px` (desktop) và `16px` (mobile), khoảng cách giữa các phân vùng lớn là `64px–80px`.
- **Hệ thống quản trị (`admin.smlabvn.com`):** Thanh điều hướng bên trái có thể thu gọn (`260px` mở rộng / `72px` thu gọn), thanh tiêu đề cố định trên cùng cao `64px`, vùng làm việc co giãn linh hoạt với mật độ dữ liệu gọn gàng (`16px`–`24px` padding).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

Sử dụng chiến lược **Low-contrast outlines & Subtle tonal layering**:
- Phân tách các khối nội dung bằng nền trắng (`#FFFFFF`) đặt trên nền tổng thể `#F8FAFC` kết hợp đường viền mảnh `1px solid #E2E8F0`.
- Bóng đổ chỉ dùng rất nhẹ cho menu thả xuống, hộp thoại (modal) và ngăn kéo (drawer). Tuyệt đối không dùng bóng đổ dày, viền phát sáng hay hiệu ứng kính mờ (glassmorphism).

## Shapes

Ngôn ngữ hình khối **Industrial Minimalist** với bo góc vừa phải, sắc nét, tránh bo tròn quá mức:
- Nút bấm và ô nhập liệu: `6px` (`DEFAULT`).
- Thẻ nội dung và bảng dữ liệu: `8px` (`md`).
- Hộp thoại và khối nổi bật lớn: `12px` (`lg`).
- Nhãn trạng thái (pill badge) và ảnh đại diện: `9999px` (`full`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Chuyển động nhanh, dứt khoát và chuẩn xác như thiết bị kỹ thuật. Không sử dụng hoạt ảnh trang trí hay lặp vô hạn. Tôn trọng `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Ngôn ngữ:** 100% tiếng Việt chuyên nghiệp, chuẩn xác thuật ngữ kỹ thuật, giáo dục STEM và quản trị doanh nghiệp.
- **Định dạng dữ liệu:** Ngày tháng `DD/MM/YYYY`, tiền tệ `VND` (chỉ hiển thị nội bộ), múi giờ `Asia/Ho_Chi_Minh`, đơn vị đo lường hệ mét, số liệu trong bảng và thẻ KPI dùng `tabular-nums`.
- **Nhãn hành động:** Bắt đầu bằng động từ cụ thể (*"Yêu cầu báo giá"*, *"Xem chi tiết"*, *"Tạo dự án mới"*, *"Xuất báo cáo"*).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`

## Do's and Don'ts

- **BẮT BUỘC (Do):**
  - Bảo toàn nguyên bản logo SM-LAB dạng ngang (biểu tượng vi mạch bo góc kết hợp bóng đèn tròn màu xanh `#09658F` + chữ `SM-LAB`). Dùng biểu tượng vi mạch đơn giản khi sidebar thu gọn.
  - Website công khai chỉ có đúng **7 nhóm điều hướng chính** (*Trang chủ, Giới thiệu, Sản phẩm, Dịch vụ, Giải pháp, Tài nguyên, Liên hệ*) và Trang chủ có đúng **8 phần nội dung chính**.
  - Đánh dấu rõ ràng mọi dữ liệu mẫu là *"Dữ liệu minh họa"*.
- **TUYỆT ĐỐI CẤM (Don't):**
  - Không hiển thị giá bán, giá nhập, tỷ lệ giảm giá, nút "Mua ngay", giỏ hàng thanh toán trực tuyến trên Website công khai.
  - Không tạo đăng nhập khách hàng, đăng ký khách hàng, cổng thông tin khách hàng hay vai trò `CUSTOMER`.
  - Không công khai tiến độ dự án nội bộ, hợp đồng nội bộ, tài chính nội bộ, BOM hay mã nguồn kỹ thuật ra ngoài.
  - Không dùng gradient rực rỡ, glassmorphism (`backdrop-blur`), hoặc bo góc quá lớn.
