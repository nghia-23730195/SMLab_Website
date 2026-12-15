export const tracks = {
  KHKT: "Khoa học kỹ thuật",
  STTTND: "Sáng tạo thanh thiếu niên, nhi đồng",
};

export type StemProject = {
  kind: keyof typeof tracks;
  code: string;
  level: string;
  title: string;
  field: string;
  description: string;
  materials: string;
  method: string;
  measure: string;
  figure: string;
  caption: string;
};

// Original diagrams use a shared 480 × 220 viewBox.
export const projects: StemProject[] = [
  {
    kind:"KHKT", code:"KHKT-01", level:"THCS", field:"Vật lý",
    title:"Nếp gấp và sức chịu tải của cầu giấy",
    description:"Khi giữ nguyên khổ giấy và chiều dài nhịp cầu, nếp gấp rộng bao nhiêu giúp cầu chịu được nhiều tải nhất?",
    materials:"Giấy A4 cùng định lượng, thước, hai chồng sách và các đồng xu giống nhau.",
    method:"Đặt hai chồng sách cách nhau 15 cm. So sánh giấy phẳng với giấy gấp quạt nếp 1 cm và 2 cm. Đặt từng xu ở giữa nhịp. Thử mỗi kiểu ba lần với giấy mới.",
    measure:"Ghi số xu lớn nhất cầu giữ được trong 3 giây trước khi chạm bàn. So sánh trung bình và khoảng dao động của ba lần đo.",
    caption:"Tải đặt giữa hai gối đỡ cách nhau 15 cm.",
    figure:'<path fill="#93c5df" d="M40 110h88v73H40zM352 110h88v73h-88z"/><path fill="#fff" d="M60 110l30-25 30 25 30-25 30 25 30-25 30 25 30-25 30 25 30-25 30 25 30-25 30 25"/><rect x="212" y="48" width="56" height="36" rx="8" fill="#ffbd58"/><path d="M212 60h56m-56 12h56M146 157h188m-177-9-11 9 11 9m166-18 11 9-11 9"/>'
  },
  {
    kind:"KHKT", code:"KHKT-02", level:"THPT", field:"Năng lượng",
    title:"Góc nghiêng của pin mặt trời",
    description:"Góc nghiêng của tấm pin mini ảnh hưởng thế nào đến công suất trên cùng một điện trở tải?",
    materials:"Pin mặt trời mini dùng cho học tập, điện trở tải phù hợp, đồng hồ đo điện áp, thước đo góc và đèn LED.",
    method:"Cố định đèn và tâm tấm pin. Thay đổi góc giữa pháp tuyến tấm pin và hướng tới đèn từ 0° đến 60°, mỗi bước 15°. Đo điện áp trên tải ba lần ở mỗi góc.",
    measure:"Tính công suất trên tải theo P = U²/R cho từng lần đo. Vẽ đồ thị công suất trung bình theo góc và nhận xét ảnh hưởng của ánh sáng nền.",
    caption:"Xoay tấm pin quanh tâm, giữ nguồn sáng cố định.",
    figure:'<circle cx="95" cy="54" r="28" fill="#ffbd58"/><path d="M140 55l82 42m-68-63 82 42m-110 1 82 42M293 114v69m-70 0h140"/><g transform="rotate(-25 293 114)"><rect x="183" y="72" width="220" height="84" rx="6" fill="#387cbd"/><path stroke="white" stroke-width="3" d="M238 75v78m55-78v78m55-78v78m-162-39h214"/></g>'
  },
  {
    kind:"KHKT", code:"KHKT-03", level:"THCS", field:"Môi trường",
    title:"Lớp phủ giữ ẩm cho đất",
    description:"Phủ lá khô hay sỏi giúp giảm lượng nước bay hơi khỏi đất tốt hơn trong cùng điều kiện?",
    materials:"Ba cốc cùng kích thước, đất, nước, lá khô, sỏi, cân điện tử và nhãn ghi mẫu.",
    method:"Chia đều đất và nước vào ba cốc. Để một cốc không phủ, hai cốc còn lại phủ lá khô hoặc sỏi dày 1 cm. Cân sau khi phủ và cùng giờ mỗi ngày trong năm ngày.",
    measure:"Tính khối lượng giảm so với ngày đầu của từng cốc. Lặp lại thí nghiệm với vị trí các cốc được hoán đổi để kiểm tra ảnh hưởng của vị trí.",
    caption:"Ba mẫu đối chứng, phủ lá và phủ sỏi.",
    figure:'<path fill="#cc9366" d="M32 85h106l-12 99H44zM187 85h106l-12 99h-82zM342 85h106l-12 99h-82z"/><path fill="#62c99f" d="M190 80q10-60 50 0-48 5-50 0m50 0q12-56 50-36-6 36-50 36"/><g fill="#bad1dd"><circle cx="363" cy="68" r="15"/><circle cx="397" cy="65" r="18"/><circle cx="431" cy="70" r="13"/></g><path d="M60 64V36m27 28V26m27 38V36" stroke="#3998da"/>'
  },
  {
    kind:"STTTND", code:"STTTND-01", level:"Tiểu học", field:"Tái chế",
    title:"Chậu cây tự tưới bằng dây bấc",
    description:"Tạo chậu cây tái sử dụng hộp nhựa, dẫn nước từ ngăn chứa lên đất để chăm cây trong những ngày nghỉ.",
    materials:"Chậu nhỏ có lỗ đáy, cốc trong suốt, dây cotton, đất, nước và thước.",
    method:"Luồn dây qua lỗ đáy chậu. Vùi một đầu trong đất và nhúng đầu kia vào cốc nước. Giữ đáy chậu cao hơn mặt nước. So sánh với chậu tương tự không có bấc.",
    measure:"Đánh dấu mực nước mỗi ngày và quan sát độ ẩm đất trong ba ngày. Thử thay số sợi bấc nếu đất quá khô hoặc quá ướt.",
    caption:"Dây cotton nối lớp đất với ngăn nước bên dưới.",
    figure:'<path fill="#8ad8fa" d="M159 138h162v63H159z"/><path fill="#df9968" d="M140 71h200l-20 56H160z"/><path stroke="#d58b1b" stroke-width="9" d="M218 94q44 19 20 58t34 32"/><path fill="#55c899" d="M240 70q-74-8-70-54 59 0 70 54 13-60 76-50-12 45-76 50Z"/>'
  },
  {
    kind:"STTTND", code:"STTTND-02", level:"THCS", field:"Điện tử và lập trình",
    title:"Đèn nhắc giữ yên lặng cho lớp học",
    description:"Thiết kế đèn báo ba mức để cả lớp tự điều chỉnh âm lượng khi đọc sách hoặc làm việc nhóm.",
    materials:"Arduino Uno, mô-đun cảm biến âm thanh có đầu ra analog, ba đèn LED, điện trở và bảng cắm thử.",
    method:"Đọc biên độ tín hiệu trong từng khoảng một giây. Ghi mức nền lúc lớp yên tĩnh và lúc thảo luận để chọn hai ngưỡng. Chỉ đổi màu khi vượt ngưỡng liên tục ba giây.",
    measure:"Ghi số lần báo nhầm trong mỗi phiên đọc sách 10 phút. Điều chỉnh thời gian chờ. Chỉ dùng mức tín hiệu tương đối, không lưu âm thanh.",
    caption:"Tín hiệu âm thanh được chuyển thành ba mức đèn.",
    figure:'<path d="M44 96v28m22-51v74m22-95v116m22-90v64m22-53v42m27-21h36l-9-9m9 9-9 9"/><rect x="218" y="54" width="95" height="112" fill="#59cebc" rx="10"/><rect x="243" y="89" width="45" height="42" fill="#174664"/><path d="M313 110h56"/><rect x="369" y="18" width="69" height="184" rx="24" fill="#173953"/><circle cx="404" cy="54" r="21" fill="#fc816b"/><circle cx="404" cy="110" r="21" fill="#ffd166"/><circle cx="404" cy="166" r="21" fill="#55d99b"/>'
  },
  {
    kind:"STTTND", code:"STTTND-03", level:"THPT", field:"Cơ khí và tự động hóa",
    title:"Bãi xe mini báo số chỗ trống",
    description:"Làm sa bàn giúp người dùng biết số vị trí còn trống mà không phải đi tìm từng chỗ.",
    materials:"Tấm bìa, ba xe mô hình, ba cảm biến vật cản, ESP32 và màn hình hiển thị.",
    method:"Chia sa bàn thành ba ô và đặt một cảm biến cho mỗi ô. Đọc trạng thái ổn định của từng cảm biến, cộng số ô trống rồi cập nhật màn hình.",
    measure:"Kiểm tra cả tám cách phân bố xe trên ba ô. Ghi số lần hiển thị đúng, độ trễ và các trường hợp cảm biến bị ảnh hưởng bởi màu xe.",
    caption:"Hai ô có xe, màn hình chỉ còn một chỗ trống.",
    figure:'<rect x="46" y="68" width="388" height="128" rx="9" fill="#d3e4ec"/><path d="M175 68v128m130-128v128"/><rect x="78" y="84" width="65" height="96" rx="20" fill="#ffbd58"/><rect x="336" y="84" width="65" height="96" rx="20" fill="#5ea3e5"/><path d="M90 111h40m-40 40h40m218-40h40m-40 40h40"/><rect x="202" y="12" width="76" height="43" rx="6" fill="#59cebc"/><path d="M233 30l10-7v20M218 133l15 15 32-34"/>'
  }
];
