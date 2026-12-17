# Đưa linh kiện từ kho lên website SM-LAB

## Tạo bản nháp

1. Đăng nhập Admin bằng tài khoản có quyền ghi sản phẩm M07. Mở **Sản phẩm & Dịch vụ PIM** và chọn **Thêm sản phẩm mới**.
2. Trong **Tạo bản nháp từ kho linh kiện**, chọn mã SKU chưa có trong danh mục. Biểu mẫu sẽ điền mã, tên và giá vốn. Khi đổi mã, nhập lại các thông tin dành riêng cho sản phẩm.
3. Chọn nhóm linh kiện, nhập giá bán đã được duyệt và số lượng dành cho website. Kiểm tra đơn vị tính. Số lượng mặc định là 0 để tránh mở bán nhầm.
4. Thêm mô tả và ảnh đúng sản phẩm, rồi lưu bản nháp. Kiểm tra lại trong Admin trước khi xuất bản.
5. Sau khi xuất bản, kiểm tra tên, giá, số lượng và nút mua trên trang Linh kiện. Với dữ liệu kho mẫu, chỉ thử trên môi trường kiểm thử.

## Phân công và đối soát

| Người phụ trách | Việc cần làm |
|---|---|
| Kho | Xác nhận đơn vị tính và số lượng có thể bán. Ghi nhận phần đã phân bổ để tránh bán trùng giữa các kênh. |
| Kinh doanh | Xác nhận giá bán, thuế, thời gian giao và điều kiện bảo hành. |
| Quản trị sản phẩm | Đối chiếu giá, ảnh, mô tả và số lượng trước khi xuất bản. |
| Xử lý đơn hàng | Khi xác nhận hoặc hủy đơn, đối chiếu tồn website với kho thực tế. |

Giá vốn chỉ dùng nội bộ. Số lượng của sản phẩm bán trên website và số lượng trong kho vật tư là hai trường riêng. Chọn mã từ kho giúp điền dữ liệu ban đầu. Thao tác này chưa đồng bộ tự động các lần nhập, xuất và điều chỉnh kho sau đó.

Khi chưa có linh kiện được công bố, khách có thể nhập mã và số lượng để chuyển sang trang liên hệ. Yêu cầu chỉ được ghi nhận sau khi gửi biểu mẫu thành công.
