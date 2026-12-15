import type { PrismaClient } from "@prisma/client"

const products = [
  ["01","diem-tua","Điểm tựa bập bênh cân bằng","Tiểu học","36 × 40 × 22","Khám phá nguyên lý đòn bẩy bằng cách thay đổi khoảng cách từ đồng xu đến điểm tựa.","Thước 30 cm và ba đồng xu giống nhau"],
  ["02","mat-phang-nghieng","Đường dốc thử ma sát","THCS","120 × 50 × 52","So sánh quãng đường trượt của cùng một vật trên các bề mặt khác nhau ở góc nghiêng cố định.","Tẩy nhỏ, giấy, vải, băng dính và thước"],
  ["03","cau-vom","Cầu vòm parabol","THPT","120 × 25 × 40","Đo độ cao vòm cầu tại các điểm đối xứng và đối chiếu với đồ thị hàm bậc hai. Nhịp vòm 100 mm, cao 32 mm.","Thước và giấy ô ly"]
]

export async function addStemProducts(db: PrismaClient) {
  return db.$transaction(products.map(([code,id,title,level,size,summary,extra])=>{
    const sku = "SML-STEM-MH"+code
    return db.product.upsert({
      where:{sku}, update:{},
      create:{
        sku, slug:"mo-hinh-stem-"+id, name:"Mô hình STEM – "+title,
        category:"STEM_MODEL", unit:"Mô hình", status:"PUBLISHED",
        imageUrl:"/stem/"+id+".png", summary,
        description:summary+" Học cụ in 3D dành cho "+level+". Chuẩn bị thêm cho buổi thực hành (không kèm theo) — "+extra+".",
        specsJson:JSON.stringify({"Dài × rộng × cao":size+" mm","Cấp học":level,"Phương pháp chế tạo":"In 3D"}),
        audienceJson:JSON.stringify({audiences:[level],applications:["Thực hành STEM trên lớp"],benefits:[summary]}),
        packageItemsJson:JSON.stringify({standard:[{name:title,qty:"01",note:"Mô hình in 3D"}]}),
        fulfillmentJson:JSON.stringify({leadTime:"Xác nhận thời gian gia công theo số lượng",installation:"Đặt mô hình trên bàn phẳng.",training:"Xem hướng dẫn thực hành trong thư viện tài nguyên STEM.",warrantyScope:"Điều kiện bảo hành được xác nhận trong báo giá."})
      }
    })
  }))
}
