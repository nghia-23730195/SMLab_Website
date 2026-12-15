# Kiểm tra vận hành SM-LAB

## Trước khi mở Admin trên máy chủ

- Cấu hình JWT_SECRET riêng cho từng môi trường. Giữ bí mật trong kho cấu hình máy chủ. Đổi khóa sẽ kết thúc các phiên cũ.
- Đổi mật khẩu cho các tài khoản từng sử dụng mật khẩu mẫu. Bản cập nhật không thay đổi mật khẩu đang lưu. Khi tạo dữ liệu mẫu cho cơ sở dữ liệu mới, đặt SEED_ADMIN_PASSWORD dài ít nhất 14 ký tự. Chỉ dùng bộ dữ liệu mẫu để thử nghiệm.
- Mỗi nhân viên bật MFA cần một khóa Base32 ngẫu nhiên riêng dài 32 ký tự, tạo bằng trình quản lý bí mật. Với mã NV-001, tên biến là ADMIN_TOTP_NV_001. Thay dấu gạch nối trong mã nhân viên bằng dấu gạch dưới.
- Nhập cùng khóa vào ứng dụng xác thực của người sở hữu qua kênh riêng. Chọn TOTP, SHA-1, 6 số, chu kỳ 30 giây. Đồng bộ giờ máy chủ và điện thoại. Khởi động lại dịch vụ sau khi cấu hình.
- Thử đăng nhập bằng tài khoản quản trị trên môi trường thử nghiệm trước khi chuyển sang production. Nếu thiếu khóa của tài khoản bật MFA, production từ chối đăng nhập. Máy chủ phát triển cho phép đăng nhập bằng mật khẩu khi chưa đặt khóa. Không chia sẻ máy chủ phát triển ra Internet.
- Giới hạn số lần thử và ghi nhớ mã đã dùng hiện chỉ áp dụng trong từng tiến trình. Khi chạy nhiều máy chủ, cần chuyển trạng thái này sang kho lưu trữ dùng chung.
- Chỉ SUPER_ADMIN và FINANCE_HR được xem trang nhân sự. Chỉ SUPER_ADMIN được quản lý Marketing.

## Kiểm tra sau thay đổi

1. Chạy `npm test` và `npm run typecheck`.
2. Kiểm tra trang chủ, tìm sản phẩm, tài nguyên, báo giá in 3D, đặt lịch và cổng khách hàng trên máy tính và điện thoại.
3. Kiểm tra phiếu xác nhận và trạng thái lịch bằng dữ liệu thử. Giữ kín liên kết phiếu có mã truy cập.
4. Chỉ cho phép gửi thông báo khi đã cấu hình đích nhận dự kiến. Biến CONFIRMATION_WEBHOOK_URL nhận thông tin liên hệ và liên kết phiếu. Telegram dùng TELEGRAM_BOT_TOKEN và TELEGRAM_CHAT_ID. Kiểm tra nhật ký khi gửi lỗi.
5. Bản demo công khai cần giữ danh sách đường dẫn cho phép, chặn yêu cầu ghi và không mở trang quản trị.

