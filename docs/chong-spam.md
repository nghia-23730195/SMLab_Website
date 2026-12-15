# Chống gửi biểu mẫu hàng loạt

Các yêu cầu POST tạo liên hệ, báo giá mô hình, đặt lịch và gửi tệp in 3D dùng chung 5 lượt trong 10 phút gần nhất cho mỗi IP. Biểu mẫu nhập lead thủ công trong Admin cũng gọi API này. Xem trước cục bộ không tạo yêu cầu. Khi bị giới hạn, API trả HTTP 429 và Retry-After tính theo giây.

Máy chủ cấp mã ký theo IP tại /api/form-ticket khi mở biểu mẫu. Mã có hiệu lực sau 3 giây và hết hạn sau 24 giờ. Các lượt qua kiểm tra mã và ô bẫy được tính trước khi xử lý nội dung, kể cả bản trùng hoặc nội dung không hợp lệ.

## Cấu hình

- Giữ JWT_SECRET ổn định trên các tiến trình dùng chung cơ sở dữ liệu. Khi đổi khóa, người dùng phải mở lại biểu mẫu và các dấu nhận dạng trước đó không còn khớp.
- Khi kết nối trực tiếp với Next.js, để trống FORM_PROXY. Khởi động lại máy chủ sau khi cập nhật instrumentation.
- Nếu chỉ nhận lưu lượng từ Cloudflare, đặt FORM_PROXY=cloudflare để lấy CF-Connecting-IP. Chỉ dùng khi máy chủ gốc không nhận kết nối trực tiếp từ Internet.
- Nếu dùng reverse proxy nội bộ, đặt FORM_PROXY=forwarded khi proxy cuối cùng ghi IP khách vào phần tử cuối X-Forwarded-For. Cấu hình proxy ghi đè giá trị do khách gửi. Nếu thiếu IP hợp lệ, các yêu cầu đó dùng chung một hạn mức.
- Các tiến trình phải dùng cùng tệp SQLite. Không dùng bộ đếm này cho nhiều máy chủ có cơ sở dữ liệu riêng.
- Chạy npm test để kiểm tra giới hạn, thời gian chờ và việc xử lý trùng.

## Yêu cầu trùng

Hệ thống đối chiếu số điện thoại đã chuẩn hóa, nội dung, cấu hình, lịch hẹn và dữ liệu tệp nếu có. Bản trùng nhận HTTP 409 với duplicate=true. Hồ sơ đầu tiên được giữ nguyên, không tạo thêm công việc, gửi lại thông báo hay cấp lại liên kết tra cứu riêng tư. Thời hạn tính từ lần tạo đầu tiên.

FormHit và FormSubmission lưu dấu băm và thời điểm. Dữ liệu hết hạn được dọn trong lần gửi hợp lệ tiếp theo. Chỉ các yêu cầu được ghi nhận sau khi cập nhật mới có dấu đối chiếu.

Chưa bật Turnstile. Nếu vẫn ghi nhận spam sau khi triển khai, hãy bổ sung bước xác minh phía máy chủ trước khi nhận hồ sơ.

