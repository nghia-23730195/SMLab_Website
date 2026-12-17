# Vận hành xưởng in 3D

Vào **Admin → Xưởng in 3D** bằng tài khoản kỹ thuật có quyền M19 hoặc quản trị viên. Trong bản thử trên máy, mở **Xưởng in 3D** ở trang chọn chế độ.

## Chuẩn bị

1. Mở **Cuộn nhựa → Nhập cuộn**. Mỗi cuộn có mã riêng, vật liệu, màu, số gram còn lại và giá nhập một kg. Dùng cùng tên máy cho mọi lệnh của một máy.
2. Kiểm tra các lệnh từ website bằng **Xem yêu cầu và tệp từ website**. Đối chiếu màu khách chọn với cuộn. Với khách qua Zalo hoặc Facebook, tạo lệnh thủ công và ghi mã đơn vào tên chi tiết.
3. Dùng kết quả từ phần mềm cắt lớp để nhập tổng số gram kể cả hỗ trợ và tổng thời gian in. Lệnh đã chạy từ phiên bản trước cần gắn cuộn trước khi chốt. Số dư đầu của cuộn phải tính cả lượng lệnh đó đã dùng nếu chưa ghi nhận vào kho.

## Xếp hàng

- Chọn máy, người phụ trách, cuộn, số gram, số phút, chi phí giờ máy gồm điện và mức ưu tiên. Mỗi lệnh dùng một cuộn.
- Nhựa khả dụng bằng số gram thực còn trừ lượng giữ cho lệnh chưa chốt. Bỏ phân công để giải phóng phần giữ của lệnh đang chờ.
- Hàng đợi từng máy ưu tiên lệnh gấp, rồi cao, rồi thường. Cùng mức xử lý lệnh tạo trước. Trước khi bấm **Bắt đầu in**, kiểm tra máy và cuộn thực tế. Website chỉ ghi nhận trạng thái.
- Cập nhật tiến độ từ 0 đến 99%. Hệ thống ghi 100% khi chốt thành công.

## Chốt lệnh

Nhập lượng nhựa thực dùng, phút chạy thực, phí phát sinh và giá bán phân bổ cho lệnh. Nếu một đơn có nhiều lệnh, tránh nhập lại toàn bộ giá bán ở mỗi lệnh. Lệnh lỗi cần ghi lý do và được tính doanh thu bằng 0. Chốt xong không thể sửa từ giao diện này.

Chi phí = gram × giá mỗi kg / 1.000 + phút × chi phí giờ máy / 60 + phí khác. Làm tròn đến đồng.

Lãi gộp = giá bán phân bổ − chi phí. Ví dụ 125 g nhựa giá 240.000 đ/kg, chạy 90 phút với chi phí 12.000 đ/giờ và 5.000 đ phí khác có chi phí 53.000 đ. Giá bán 85.000 đ cho lãi gộp 32.000 đ.

Tổng hợp chỉ gồm các lệnh đã chốt bằng chức năng này. Sổ cuộn nhựa theo dõi riêng tại xưởng. Dữ liệu không tự đồng bộ với kho linh kiện, sổ thu tiền hay máy in.

