# Hoàn thiện website sau các mục 1–3

## Đã triển khai

- Mục 4: giữ các phần sản phẩm đã có; thêm metadata riêng và truyền ngữ cảnh khi xem sản phẩm.
- Mục 5, 12: email/đơn vị/mô tả không bắt buộc, ngân sách chưa xác định, gợi ý theo loại nhu cầu, bước xem lại, ghi chú và số lượng trực tiếp, lưu bản yêu cầu sau gửi. Giỏ không ghi đè trước khi khôi phục localStorage.
- Mục 6, 10: trang bảo hành dùng cấu hình hiện có; trang mô tả sử dụng dữ liệu; trang bài viết có URL riêng, in/lưu PDF; các CTA mang theo ngữ cảnh. Quy trình và FAQ dịch vụ.
- Mục 7: metadata/canonical/Open Graph, sitemap chỉ chứa nội dung đã xuất bản, robots và noindex quản trị. NEXT_PUBLIC_SITE_URL mặc định https://smlabvn.com.
- Mục 9: giữ phân nhóm khách hàng đã có ở trang chủ; chuyển nhu cầu cụ thể từ dịch vụ/giải pháp sang form.
- Mục 11: tìm không dấu, URL giữ từ khóa/danh mục, trạng thái không có kết quả có đường thoát.
- Mục 13: bản xác nhận tại website và bản tải về; phân công người phụ trách, yêu cầu lý do khi LOST, lỗi cập nhật hiển thị rõ; tự làm mới lead mỗi phút khi tab đang mở.
- Mục 14: nội dung mới mặc định bản nháp; kiểm tra tối thiểu trước khi xuất bản; xem trước nội dung dưới đường dẫn quản trị có xác thực.
- Mục 15: thống kê sự kiện xem sản phẩm/thêm báo giá/bắt đầu form, số lead website và lead đủ điều kiện trong 30 ngày. Sự kiện không lưu thông tin liên hệ hoặc định danh trình duyệt. Đây là số lượt, chưa phải conversion theo người dùng duy nhất.

## Phần cần dữ liệu hoặc quyết định vận hành

- Email xác nhận, thông báo nhân viên qua email và lịch nhắc tự động: chưa kết nối dịch vụ gửi thư; không tuyên bố đã gửi email.
- Hạn phản hồi và lịch nghỉ phải được chủ doanh nghiệp chốt trước khi triển khai SLA tự động; hiện chưa có cảnh báo quá hạn hoặc đo thời gian phản hồi.
- Bộ lọc cấp học/ứng dụng cần chuẩn hóa taxonomy từ dữ liệu sản phẩm. Hiện có danh mục và từ khóa.
- Xem trước quản trị là bản đọc nội dung chính, không phải bản sao toàn bộ giao diện công khai. Chưa bổ sung quy trình duyệt nhiều cấp hoặc phân công biên tập theo người.
- Ảnh, video, chứng nhận, số liệu dự án và điều kiện thương mại phải do doanh nghiệp xác minh. Không tự tạo chứng cứ.
- Trang sử dụng dữ liệu mô tả chức năng đã triển khai, chưa thay thế bộ chính sách pháp lý hoàn chỉnh do doanh nghiệp xác nhận.
- Chưa có đo Core Web Vitals thực địa, kiểm tra đầy đủ thiết bị và kiểm toán accessibility.

## Tiêu chí nghiệm thu và trách nhiệm đề xuất

| Hạng mục | Tiêu chí | Vai trò phụ trách |
| --- | --- | --- |
| Báo giá | Ngữ cảnh, số lượng và ghi chú đến đúng lead; lỗi vẫn giữ dữ liệu | Kỹ thuật |
| Sản phẩm | Ảnh, thành phần, thông số, tài liệu và bảo hành đã kiểm chứng | Phụ trách sản phẩm |
| Lead | Có người nhận, ghi nhận trạng thái và lý do không tiếp tục | Kinh doanh |
| Nội dung | Đọc bản xem trước trước khi xuất bản; rà soát thông tin hàng tháng | Biên tập |
| Hiệu quả | Định nghĩa QUALIFIED: có nhu cầu phù hợp, liên hệ được, có bước tiếp theo | PM + Kinh doanh |

Không đặt mục tiêu tăng trưởng giả định. Thu thập mốc ban đầu trong 30 ngày, sau đó thống nhất mục tiêu số lead đủ điều kiện, tỷ lệ báo giá và hợp đồng theo nhóm nhu cầu.

## Kiểm tra

- `npx tsx --test tests/website.test.ts`
- `npx tsc --noEmit`
- `npm run build`
- Kiểm tra bằng trình duyệt: tìm không dấu, quay lại danh mục, giỏ sau reload, form có ngữ cảnh, xem lại và gửi, lỗi không mất dữ liệu, trang chính sách và tài nguyên.

Tài liệu API SEO đã đối chiếu: https://nextjs.org/docs/app/api-reference/functions/generate-metadata và https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap.
