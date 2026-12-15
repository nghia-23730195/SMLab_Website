export const defaults = {
  "blocks": {
    "hero": {
      "title": "Phòng lab STEM, thiết bị thực hành và giải pháp chế tạo công nghệ trọn gói",
      "description": "SM-LAB giúp trường phổ thông, đại học triển khai đồng bộ phòng học STEM kèm giáo trình, đồng thời hỗ trợ doanh nghiệp thiết kế mạch điện tử, thiết bị IoT và gia công in 3D theo yêu cầu thực tế."
    },
    "journeys": {
      "title": "Chọn giải pháp theo nhu cầu",
      "description": "Mỗi nhóm khách hàng được thiết kế sẵn gói giải pháp, hồ sơ dự án tham khảo và kênh tiếp nhận kỹ thuật riêng biệt."
    },
    "products": {
      "title": "Thiết bị và bộ kit tiêu biểu",
      "description": "Hình minh họa các bộ KIT thực hành, thiết bị thí nghiệm và mô-đun công nghiệp do SM-LAB thiết kế, chế tạo."
    },
    "workshop": {
      "title": "Xưởng chế tạo, đội ngũ kỹ sư và hoạt động triển khai",
      "description": "Trực tiếp thiết kế mạch điện tử, gia công vỏ cơ khí in 3D, đo kiểm xuất xưởng và đồng hành lắp đặt – tập huấn tại đơn vị."
    },
    "projects": {
      "title": "Ví dụ triển khai theo nhu cầu",
      "description": "Các ví dụ minh họa cách lựa chọn thiết bị và giải pháp cho trường phổ thông, đại học và doanh nghiệp."
    },
    "contact": {
      "title": "Bạn cần dự toán phòng lab STEM hoặc đặt thiết kế thiết bị cho đơn vị?",
      "description": "Chỉ cần để lại họ tên và số điện thoại. Kỹ sư SM-LAB sẽ liên hệ trong 1 ngày làm việc để trao đổi nhu cầu và gửi báo giá phù hợp."
    }
  },
  "order": [
    "hero",
    "journeys",
    "products",
    "workshop",
    "projects",
    "contact"
  ],
  "eyebrow": "Dành cho trường học · trung tâm STEM · doanh nghiệp kỹ thuật",
  "cta": "Nhận tư vấn & báo giá",
  "href": "/lien-he",
  "image": "",
  "alt": "",
  "note": "Liên hệ xác nhận trong 1 ngày làm việc · Báo giá theo cấu hình thực tế",
  "tagline": "Nghiên cứu & Chế tạo Thiết bị STEM · IoT · In 3D",
  "exploreTitle": "Khám phá",
  "supportTitle": "Chính sách và hỗ trợ",
  "menu": [
    {
      "href": "/",
      "label": "Trang chủ"
    },
    {
      "href": "/gioi-thieu",
      "label": "Giới thiệu"
    },
    {
      "href": "/san-pham",
      "label": "Sản phẩm"
    },
    {
      "href": "/dich-vu",
      "label": "Dịch vụ"
    },
    {
      "href": "/giai-phap",
      "label": "Giải pháp"
    },
    {
      "href": "/tai-nguyen",
      "label": "Tài nguyên"
    },
    {
      "href": "/lien-he",
      "label": "Liên hệ"
    }
  ],
  "explore": [
    {
      "href": "/gioi-thieu",
      "label": "Giới thiệu và xưởng"
    },
    {
      "href": "/san-pham",
      "label": "Danh mục thiết bị"
    },
    {
      "href": "/giai-phap",
      "label": "Giải pháp và dự án"
    },
    {
      "href": "/dich-vu",
      "label": "Dịch vụ thiết kế và in 3D"
    },
    {
      "href": "/in-3d",
      "label": "Báo giá và tra cứu in 3D"
    }
  ],
  "support": [
    {
      "href": "/tai-nguyen",
      "label": "Thư viện tài nguyên & tài liệu"
    },
    {
      "href": "/bao-hanh",
      "label": "Chính sách bảo hành & hỗ trợ"
    },
    {
      "href": "/lien-he",
      "label": "Nhận tư vấn & báo giá"
    },
    {
      "href": "/chinh-sach-du-lieu",
      "label": "Chính sách bảo mật & sử dụng dữ liệu"
    }
  ]
}
export type SiteContent=typeof defaults
export type BlockId=keyof SiteContent["blocks"]
