import {projects} from "./stem-projects"
import {difficulties,type Topic} from "./project-types"

const extras: [number,string,[string,number,number][]][]=[
  [0,"So sánh thêm nếp gấp tam giác và hình hộp với cùng khối lượng giấy.",[["Giấy A4",12,500],["Thước",1,10000],["Sách và đồng xu có sẵn",1,0]]],
  [2,"Gắn thước góc lên giá xoay, sau đó đo thêm ở hai khoảng cách chiếu sáng.",[["Pin mini",1,85000],["Đồng hồ đo điện",1,170000],["Điện trở tải",2,5000],["Đèn và giá đỡ",1,140000],["Thước đo góc",1,10000]]],
  [1,"Ghi thêm nhiệt độ phòng và đo độ ẩm đất để đối chiếu với khối lượng nước mất đi.",[["Cốc",3,5000],["Cân điện tử",1,120000],["Đất và vật liệu phủ",1,25000]]],
  [0,"Thêm vạch chia thể tích và thử các loại sợi bấc khác nhau.",[["Chậu và cốc tái sử dụng",1,0],["Dây cotton",2,5000],["Đất trồng",1,15000]]],
  [1,"Thêm núm điều chỉnh ngưỡng theo từng hoạt động của lớp.",[["Arduino Uno",1,180000],["Cảm biến âm thanh",1,35000],["LED và điện trở",3,3000],["Bảng cắm và dây nối",1,50000]]],
  [2,"Thêm đèn báo cho từng ô và kiểm tra khi nhiều xe ra vào cùng lúc.",[["ESP32",1,150000],["Cảm biến vật cản",3,35000],["Màn hình",1,95000],["Xe mô hình",3,45000],["Bìa, dây và phụ kiện",1,65000]]]
]
export const samples:Topic[]=projects.map((p,i)=>{
  const [difficulty,improvement,rows]=extras[i]
  return {...p,year:"2026–2027",difficulty:difficulties[difficulty],improvement,example:true,status:"PUBLISHED",
    parts:rows.map(([name,qty,price])=>({name,qty,price}))}
})
