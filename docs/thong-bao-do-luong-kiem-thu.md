# Thông báo, đo lường và kiểm thử (mục 15–20)

Mọi tính năng dưới đây **tắt cho đến khi đặt biến môi trường**. Xem danh sách đầy đủ trong `.env.example`.

## 16. Thông báo

| Sự kiện | Kênh | Người nhận |
|---|---|---|
| Yêu cầu mới | Email | Người phụ trách + `SALES_NOTIFY_EMAIL` |
| Yêu cầu mới | Telegram | Nhóm `TELEGRAM_CHAT_ID` |
| Yêu cầu mới (có email khách) | Email xác nhận | Khách hàng |
| Sắp đến hạn phản hồi (≤ 2 giờ) | Email + Telegram | Người phụ trách |
| Quá hạn phản hồi (nhắc lại mỗi 4 giờ) | Email + Telegram | Người phụ trách + `SALES_NOTIFY_EMAIL` |

- Email gửi qua Resend (`RESEND_API_KEY`, `MAIL_FROM`). Cần xác minh tên miền gửi (SPF/DKIM) trên Resend, nếu không email dễ vào Spam.
- Trang cảm ơn chỉ ghi "Đã gửi email xác nhận" khi email thật sự gửi thành công. Thời điểm gửi lưu ở `Lead.confirmationSentAt`.
- Gửi lỗi không làm hỏng việc ghi nhận yêu cầu. Telegram lỗi được ghi vào Nhật ký với mã `TELEGRAM_FAILED`.
- Nhắc việc SLA:
  - Một máy chủ: `LEAD_SLA_SWEEP_MINUTES=15` (tự quét khi chạy `npm run start`).
  - Nhiều máy chủ hoặc serverless: để trống biến trên, đặt `CRON_SECRET` và gọi 15 phút/lần:
    `curl -H "Authorization: Bearer $CRON_SECRET" https://smlabvn.com/api/cron/lead-sla`
    Trên Windows có thể tạo Task Scheduler chạy lệnh `curl.exe` tương tự.

## 17. Liên hệ nhanh và bản đồ

- Trên điện thoại có thanh cố định ở cuối màn hình: **Gọi ngay** (hotline trong Quản trị Website), **Chat Zalo** (số Zalo trong Quản trị → Marketing), **Báo giá**.
- Trang Liên hệ có nút "Xem bản đồ" và "Chỉ đường" cho văn phòng và xưởng. Bản đồ chỉ tải khi khách bấm, nên không gửi dữ liệu tới Google khi mở trang.
- Địa chỉ hiện ghi "Khu vực …" nên Google Maps chỉ tìm được gần đúng. Đặt `NEXT_PUBLIC_MAP_OFFICE_QUERY` / `NEXT_PUBLIC_MAP_WORKSHOP_QUERY` bằng tên doanh nghiệp trên Google Maps hoặc tọa độ.

## 18. Đo lường

- **Plausible** (khuyên dùng): không cookie, không cần hỏi đồng ý. Đặt `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`.
- **Google Analytics 4**: đặt `NEXT_PUBLIC_GA_ID`. Khách sẽ thấy hộp "Đồng ý / Từ chối", và GA chỉ tải sau khi đồng ý. Nên cập nhật trang Chính sách dữ liệu, ghi rõ việc dùng GA.
- Sự kiện gửi đi (chỉ tên sự kiện, không có thông tin cá nhân): `product_view`, `quote_add`, `form_start`, `form_submit_success`, `contact_call_click`, `contact_zalo_click`, `contact_quote_click`, `web_vitals` (LCP, INP, CLS…).
- Số lượt bấm Gọi/Zalo/Báo giá cũng hiển thị trong Admin → Yêu cầu tư vấn, dưới phễu chuyển đổi.
- Search Console: đặt `GOOGLE_SITE_VERIFICATION` (chỉ phần `content` của thẻ meta), sau đó gửi `https://smlabvn.com/sitemap.xml`.
- Ảnh JPG lớn đã được nén lại (6,8 MB → 1,3 MB). Bản gốc lưu ở `.demo-smlab/image-originals/`, ngoài thư mục `public`.
  Riêng `sml-kit-iot01.png` (1,1 MB) là ảnh chụp lưu dạng PNG: nên tải lại bản JPG qua trang Quản trị sản phẩm.

## 19. Khả năng truy cập

- Kiểm tra tự động bằng axe (WCAG 2.1 AA) trên 18 trang: 0 lỗi.
- Đã sửa: độ tương phản màu `primary-tech` và nhãn xanh lá, thứ tự tiêu đề ở footer, ảnh có alt trùng chú thích, vai trò ARIA sai ở showroom 3D và trang Tìm ý tưởng.
- Đã thêm: tôn trọng thiết lập "Giảm chuyển động" của hệ điều hành.

## 15. Vùng chạm

- `globals.css` đảm bảo nút, ô nhập và liên kết đứng riêng cao tối thiểu 44px trên điện thoại và màn hình cảm ứng. Liên kết nằm trong đoạn văn được giữ nguyên.
- Test `e2e/mobile.spec.ts` sẽ báo lỗi nếu có nút mới nhỏ hơn 44px trên trang Sản phẩm.

## 20. Kiểm thử và CI

```bash
npm install                 # cài thêm @playwright/test, @axe-core/playwright
npm run test:e2e:install    # tải Chromium cho Playwright (một lần)
npm run build
npm run test:e2e            # tự chạy "npm run start" nếu chưa có máy chủ
# hoặc với máy chủ đang chạy:
E2E_BASE_URL=http://localhost:3000 npm run test:e2e
```

- 36 test: 13 trang công khai, 404, favicon/robots/sitemap, thiết lập bảo mật, tìm kiếm, danh sách báo giá, form liên hệ (trống / số sai / gửi hợp lệ), điện thoại (tràn ngang, thanh liên hệ nhanh, vùng chạm), axe trên 8 trang.
- Test "gửi hợp lệ" tạo một yêu cầu thật tên "Kiểm thử Tự động E2E …". **Không chạy E2E vào máy chủ production.**
- `.github/workflows/ci.yml` chạy typecheck, test đơn vị, build và E2E trên mỗi lần push hoặc pull request, với cơ sở dữ liệu riêng `prisma/ci.db`.
