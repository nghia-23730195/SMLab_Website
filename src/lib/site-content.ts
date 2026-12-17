export const defaults = {
  "blocks": {
    "hero": {
      "title": "Mô hình STEM, in 3D và linh kiện cho dự án của bạn",
      "description": "SM-LAB làm mô hình STEM, in 3D theo file và bán linh kiện điện tử cho học sinh, giáo viên và người làm dự án. Cần ý tưởng hay hướng dẫn, kỹ sư SM-LAB tư vấn từ đầu đến khi mô hình chạy được."
    },
    "journeys": {
      "title": "Giải pháp cho trường học và doanh nghiệp",
      "description": "Ngoài mô hình và linh kiện, SM-LAB vẫn nhận trang bị phòng Lab STEM, thiết bị IoT và thiết kế mạch theo dự án."
    },
    "products": {
      "title": "Mô hình STEM và sản phẩm nổi bật",
      "description": "Mô hình có file in 3D, bộ tự lắp và linh kiện đi kèm. Xem 3D, giá và đặt mua trực tiếp."
    },
    "workshop": {
      "title": "Xưởng in 3D và lắp ráp của SM-LAB",
      "description": "Máy in 3D, bàn hàn lắp ráp và kỹ sư điện tử trực tiếp in, lắp và chạy thử mô hình trước khi giao."
    },
    "projects": {
      "title": "Ví dụ mô hình và dự án đã làm",
      "description": "Một số mô hình, đề tài và dự án SM-LAB đã thực hiện cùng học sinh, giáo viên và đơn vị."
    },
    "contact": {
      "title": "Cần tư vấn làm mô hình hoặc chọn linh kiện?",
      "description": "Để lại họ tên và số điện thoại, hoặc đặt lịch 30 phút với kỹ sư SM-LAB để trao đổi đề tài, linh kiện và chi phí."
    }
  },
  "order": [
    "hero",
    "products",
    "workshop",
    "projects",
    "journeys",
    "contact"
  ],
  "eyebrow": "Cho học sinh · giáo viên · maker",
  "cta": "Xem mô hình STEM",
  "href": "/san-pham",
  "image": "",
  "alt": "",
  "note": "Mua linh kiện có giá sẵn · Báo giá in 3D ngay khi tải file",
  "tagline": "Mô hình STEM · In 3D · Linh kiện điện tử",
  "exploreTitle": "Khám phá",
  "supportTitle": "Chính sách và hỗ trợ",
  "menu": [
    {
      "href": "/san-pham",
      "label": "Mô hình STEM"
    },
    {
      "href": "/in-3d",
      "label": "In 3D"
    },
    {
      "href": "/tu-van-mo-hinh",
      "label": "Tư vấn mô hình"
    },
    {
      "href": "/linh-kien",
      "label": "Linh kiện"
    },
    {
      "href": "/giai-phap",
      "label": "Giải pháp"
    },
    {
      "href": "/gioi-thieu",
      "label": "Giới thiệu"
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
      "href": "/san-pham",
      "label": "Mô hình STEM và bộ KIT"
    },
    {
      "href": "/linh-kien",
      "label": "Linh kiện điện tử"
    },
    {
      "href": "/in-3d",
      "label": "Báo giá và tra cứu in 3D"
    },
    {
      "href": "/tu-van-mo-hinh",
      "label": "Tư vấn làm mô hình"
    },
    {
      "href": "/giai-phap",
      "label": "Giải pháp cho trường, doanh nghiệp"
    },
    {
      "href": "/dich-vu",
      "label": "Dịch vụ thiết kế"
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
