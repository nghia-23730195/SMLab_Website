export interface SolutionWorkflowStep {
  stepNumber: string;
  phase: "Khảo sát" | "Đề xuất" | "Triển khai" | "Bàn giao";
  duration: string;
  workDetail: string;
  customerInput: string;
  stepOutput: string;
}

export interface SolutionFaqItem {
  topic: "Ngân sách" | "Tiến độ" | "Hỗ trợ";
  question: string;
  answer: string;
}

export interface SolutionDetailBlueprint {
  key: string;
  customerProblems: {
    title: string;
    detail: string;
  }[];
  scopeOfWork: string[];
  deliverables: string[];
  includedItems: string[];
  potentialExtraCosts: {
    item: string;
    condition: string;
  }[];
  workflowSteps: SolutionWorkflowStep[];
  faqs: SolutionFaqItem[];
}

const STEM_LAB_BLUEPRINT: SolutionDetailBlueprint = {
  key: "stem-lab",
  customerProblems: [
    {
      title: "Thiết bị rời rạc, thiếu giáo trình tiếng Việt đồng bộ",
      detail:
        "Nhiều đơn vị mua lẻ từng bộ học cụ theo đợt nhưng cổng kết nối không tương thích và thiếu kế hoạch bài dạy bám sát chương trình GDPT 2018, khiến giáo viên quá tải khi tự soạn bài.",
    },
    {
      title: "Lo ngại rủi ro an toàn điện trong giờ thực hành đông học sinh",
      detail:
        "Phòng học truyền thống bố trí ổ cắm điện lưới 220V ngay trên mặt bàn thí nghiệm hoặc sử dụng bộ nguồn không có bảo vệ chập tải, gây tâm lý e ngại khi cho học sinh tự đấu nối mạch.",
    },
    {
      title: "Khó bảo trì và thiếu linh kiện thay thế sau 1 – 2 học kỳ",
      detail:
        "Các bộ thiết bị nhập khẩu nguyên chiếc thường khóa kín phần mềm, giá đầu dò thay thế cao và thời gian chờ nhập phụ tùng kéo dài làm gián đoạn kế hoạch giảng dạy.",
    },
  ],
  scopeOfWork: [
    "Khảo sát kích thước phòng học, sĩ số học sinh/ca thực hành, hiện trạng bàn ghế, máy chiếu và hệ thống cấp điện hiện hữu.",
    "Thiết kế sơ đồ bố trí cụm bàn thực hành nhóm và lựa chọn danh mục thiết bị theo đúng cấp đào tạo (Tiểu học, THCS, THPT hoặc Đại học).",
    "Sản xuất, nạp sẵn chương trình kiểm thử và hiệu chuẩn đồng bộ toàn bộ lô thiết bị – đầu dò cảm biến tại xưởng kỹ thuật Hòa Lạc.",
    "Vận chuyển, lắp đặt hoàn chỉnh hệ thống thiết bị hạ áp an toàn (5V – 12V DC) tại trường và tổ chức tập huấn trực tiếp cùng tổ giáo viên bộ môn.",
  ],
  deliverables: [
    "Bản vẽ sơ đồ bố trí không gian phòng thực hành STEM & quy định an toàn điện học đường.",
    "Hệ thống thiết bị thực hành đồng bộ (bộ cảm biến Vật lý số, bộ KIT IoT, mô hình Robotics) kèm hộp bảo quản chống ẩm và tem mã định danh từng máy.",
    "Trọn bộ tài liệu hướng dẫn giảng dạy tiếng Việt (bài giảng giáo viên, phiếu thực hành học sinh) cùng phần mềm đo lường/mã nguồn mẫu.",
    "Biên bản nghiệm thu bàn giao, hồ sơ chứng từ thanh toán hợp lệ và chứng nhận bảo hành phần cứng chính hãng theo hợp đồng.",
  ],
  includedItems: [
    "Toàn bộ thiết bị chính, đầu dò cảm biến, cáp tín hiệu chống cắm ngược và bộ đổi nguồn hạ áp 5V – 12V DC có mạch tự ngắt quá dòng theo danh mục chốt.",
    "Vali hoặc khay bảo quản chia ngăn chống sốc cho từng bộ thiết bị thực hành nhóm.",
    "Bộ giáo trình thực hành tiếng Việt theo cấp học và quyền sử dụng giao diện phần mềm đo lường – vẽ đồ thị trực tuyến không thu phí thuê bao năm.",
    "Buổi tập huấn chuyển giao vận hành cho giáo viên bộ môn và chế độ bảo hành phần cứng theo hợp đồng tại xưởng SM-LAB Hà Nội.",
  ],
  potentialExtraCosts: [
    {
      item: "Cải tạo xây dựng cơ bản & nội thất phòng học",
      condition:
        "Chỉ phát sinh nếu nhà trường yêu cầu làm mới trần, sàn, vách trang trí, điều hòa, đi lại đường điện âm tường 220V hoặc đóng mới bàn ghế thí nghiệm.",
    },
    {
      item: "Thiết bị CNTT phổ thông (máy tính, máy chiếu, màn hình tương tác)",
      condition:
        "Không bắt buộc mua mới nếu phòng bộ môn của trường đã có sẵn máy chiếu và máy tính/máy tính bảng kết nối trình duyệt Web.",
    },
    {
      item: "Vận chuyển đường dài & công tác phí lắp đặt ngoại tỉnh xa",
      condition:
        "Miễn phí nội thành Hà Nội; với các tỉnh xa sẽ được tính minh bạch theo quãng đường thực tế và thông báo rõ trong báo giá trước khi ký kết.",
    },
    {
      item: "Gói vật tư tiêu hao mở rộng cho cả năm học hoặc cuộc thi riêng",
      condition:
        "Áp dụng khi đơn vị muốn mua dự phòng thêm nhiều cuộn nhựa in 3D, pin tiêu hao hoặc linh kiện rời để học sinh tự hàn lắp đề tài.",
    },
  ],
  workflowSteps: [
    {
      stepNumber: "01",
      phase: "Khảo sát",
      duration: "1 – 2 ngày làm việc",
      workDetail:
        "Trao đổi mục tiêu môn học, sĩ số lớp/ca thực hành, khung ngân sách dự kiến và khảo sát mặt bằng phòng học (trực tiếp hoặc qua bản vẽ/ảnh chụp).",
      customerInput: "Chia sẻ cấp đào tạo, quy mô học sinh và hiện trạng phòng dự kiến sử dụng.",
      stepOutput: "Phiếu ghi nhận yêu cầu đầu vào & định hướng quy mô cấu hình.",
    },
    {
      stepNumber: "02",
      phase: "Đề xuất",
      duration: "2 – 4 ngày làm việc",
      workDetail:
        "Xây dựng phương án danh mục thiết bị theo 1 – 2 mức ngân sách, lập bản vẽ gợi ý bố trí bàn thực hành và gửi bảng dự toán chi tiết.",
      customerInput: "Tổ chuyên môn & Ban Giám hiệu rà soát, điều chỉnh số lượng phù hợp thực tế.",
      stepOutput: "Hồ sơ đề xuất kỹ thuật, sơ đồ bố trí mặt bằng mẫu & báo giá chính thức.",
    },
    {
      stepNumber: "03",
      phase: "Triển khai",
      duration: "2 – 3 tuần",
      workDetail:
        "Lắp ráp, hiệu chuẩn cảm biến và chạy thử tải đồng bộ toàn bộ lô thiết bị tại xưởng SM-LAB; đóng gói, vận chuyển và lắp đặt tận phòng học.",
      customerInput: "Sắp xếp mặt bằng phòng trống và cử cán bộ tiếp nhận tại trường.",
      stepOutput: "Hệ thống thiết bị lắp đặt hoàn chỉnh, vượt qua bước kiểm tra an toàn nguồn điện.",
    },
    {
      stepNumber: "04",
      phase: "Bàn giao",
      duration: "1 – 2 ngày tại đơn vị",
      workDetail:
        "Tổ chức tập huấn trực tiếp cùng tổ giáo viên thực hiện các bài thí nghiệm mẫu, bàn giao giáo trình và đối chiếu danh mục từng mã serial.",
      customerInput: "Giáo viên bộ môn tham gia chạy thử bài giảng và ký biên bản nghiệm thu.",
      stepOutput: "Biên bản bàn giao nghiệm thu, hồ sơ thanh toán & kích hoạt bảo hành theo hợp đồng.",
    },
  ],
  faqs: [
    {
      topic: "Ngân sách",
      question:
        "Ngân sách của trường theo từng năm học có hạn, có thể chia lộ trình đầu tư phòng STEM thành nhiều giai đoạn không?",
      answer:
        "Hoàn toàn được. SM-LAB thiết kế cấu trúc mở theo từng cụm nhóm học sinh: giai đoạn đầu nhà trường có thể trang bị 6 – 10 bộ KIT cốt lõi khai thác ngay trên bàn học sẵn có; các học kỳ sau bổ sung thêm đầu dò chuyên sâu, cánh tay Robot hoặc máy in 3D mà vẫn đồng bộ hoàn toàn với giáo trình ban đầu.",
    },
    {
      topic: "Ngân sách",
      question:
        "Hồ sơ báo giá và thanh toán có đáp ứng quy trình chứng từ của trường công lập / dự án giáo dục không?",
      answer:
        "Có. Báo giá nêu rõ thông số kỹ thuật, xuất xứ chế tạo, thuế VAT theo quy định hiện hành và bàn giao đầy đủ hợp đồng, biên bản kiểm tra xuất xưởng, biên bản nghiệm thu bàn giao cùng hóa đơn điện tử hợp lệ.",
    },
    {
      topic: "Tiến độ",
      question:
        "Tổng thời gian từ lúc thống nhất cấu hình đến khi giáo viên có thể đứng lớp dạy tiết đầu tiên là bao lâu?",
      answer:
        "Trung bình từ 2 – 4 tuần cho một phòng thực hành tiêu chuẩn 20 – 35 học sinh. Với các đợt hội giảng hoặc khai giảng cần gấp, SM-LAB có thể bàn giao trước cơ số bộ KIT sẵn kho trong 3 – 5 ngày làm việc để giáo viên làm quen trước.",
    },
    {
      topic: "Hỗ trợ",
      question:
        "Sau khi bàn giao, nếu học sinh thao tác làm lệch cảm biến hoặc đứt dây nối thì được hỗ trợ như thế nào?",
      answer:
        "Kỹ sư SM-LAB tiếp nhận và hướng dẫn xử lý từ xa ngay trong 1 ngày làm việc. Lỗi linh kiện/bo mạch do nhà sản xuất được bảo hành miễn phí theo hợp đồng; các phụ kiện học sinh làm hư hỏng cơ học ngoài bảo hành luôn có sẵn linh kiện lẻ tại xưởng Hà Nội để thay thế nhanh theo giá vật tư thực tế.",
    },
  ],
};

const INDUSTRIAL_IOT_BLUEPRINT: SolutionDetailBlueprint = {
  key: "industrial-iot",
  customerProblems: [
    {
      title: "Thiết bị ngoại nhập khóa cứng giao thức, không đẩy được về máy chủ nội bộ",
      detail:
        "Nhiều bộ thu thập dữ liệu thương mại buộc doanh nghiệp dùng Cloud đóng của hãng với phí duy trì hàng năm và không cho sửa bảng thanh ghi Modbus theo đồng hồ/PLC cũ tại xưởng.",
    },
    {
      title: "Treo thiết bị và sai lệch tín hiệu do nhiễu điện từ trong tủ điện công nghiệp",
      detail:
        "Môi trường gần biến tần, động cơ công suất lớn dễ gây xung nhiễu trên đường dây RS485 nếu phần cứng không được thiết kế cách ly quang và bảo vệ xung áp chuẩn công nghiệp.",
    },
    {
      title: "Mất dữ liệu giám sát khi mạng Internet / Wi-Fi nhà xưởng gián đoạn",
      detail:
        "Các mạch tự chế phổ thông không có cơ chế lưu đệm cục bộ, dẫn tới đứt quãng lịch sử tiêu thụ điện năng và nhiệt ẩm kho lạnh khi đường truyền mạng chập chờn.",
    },
  ],
  scopeOfWork: [
    "Khảo sát danh mục đồng hồ đo điện năng, biến tần, PLC hoặc cảm biến môi trường hiện có tại nhà máy cùng hạ tầng mạng (LAN / Wi-Fi / vùng phủ LoRa / 4G).",
    "Cấu hình phần cứng Gateway IoT SML-GW400, lập bản đồ thanh ghi Modbus RTU/TCP và thiết lập kênh truyền mã hóa MQTTs / REST API về máy chủ doanh nghiệp.",
    "Lắp ráp, đo kiểm cách ly quang và chạy thử tải liên tục (burn-in 48 giờ) cho toàn bộ lô thiết bị tại xưởng kỹ thuật SM-LAB trước khi xuất xưởng.",
    "Hỗ trợ đấu nối lên thanh DIN tủ điện hiện trường, kiểm chứng luồng dữ liệu thời gian thực, kịch bản lưu đệm mất mạng và hướng dẫn đội ngũ cơ điện vận hành.",
  ],
  deliverables: [
    "Tổ hợp thiết bị Gateway công nghiệp SML-GW400 vỏ nhôm gắn DIN-Rail 35mm kèm ăng-ten, cầu đấu rời và biên bản đo kiểm từng mã serial.",
    "Firmware đã cấu hình đúng bảng thanh ghi thiết bị hiện trường, hỗ trợ bộ nhớ đệm tự đồng bộ bù khi có mạng trở lại.",
    "Tài liệu sơ đồ đấu nối tủ điện, đặc tả gói tin JSON/MQTTs và hướng dẫn cấu hình tích hợp về hệ thống quản lý của nhà máy.",
    "Biên bản nghiệm thu chạy tải thực tế và chế độ bảo hành phần cứng chính hãng theo hợp đồng cho bộ Gateway trung tâm.",
  ],
  includedItems: [
    "Phần cứng Gateway SML-GW400 vỏ nhôm chuẩn công nghiệp tích hợp mạch cách ly quang RS485, cầu đấu tín hiệu và ăng-ten tiêu chuẩn.",
    "Cấu hình sẵn giao thức Modbus RTU/TCP và MQTTs/HTTP theo danh sách thanh ghi thiết bị đã thống nhất trong phạm vi khảo sát.",
    "Quyền kiểm thử xuất xưởng 48 giờ liên tục và hỗ trợ kỹ thuật tích hợp luồng dữ liệu với đội ngũ CNTT của doanh nghiệp.",
    "Bảo hành phần cứng theo hợp đồng đối với bộ điều khiển Gateway trung tâm và cập nhật bản vá firmware bảo mật miễn phí.",
  ],
  potentialExtraCosts: [
    {
      item: "Thi công kéo cáp tín hiệu RS485 chống nhiễu & ống luồn dây xuyên xưởng",
      condition:
        "Chỉ phát sinh khi nhà máy chưa có sẵn đường cáp tín hiệu nối từ các tủ điện phân tán về vị trí đặt Gateway (hoặc đội cơ điện nhà máy có thể tự kéo theo sơ đồ SM-LAB cung cấp).",
    },
    {
      item: "Trang bị bổ sung đồng hồ đo điện đa năng / biến dòng (CT) / cảm biến mới",
      condition:
        "Áp dụng nếu tủ điện cũ của nhà máy mới chỉ có đồng hồ kim cơ học, chưa có cổng truyền thông số RS485 Modbus.",
    },
    {
      item: "Module 4G LTE công nghiệp & cước thuê bao SIM dữ liệu hàng năm",
      condition:
        "Chỉ cần dùng cho các trạm quan trắc ngoài trời không có mạng LAN Ethernet hoặc Wi-Fi nội bộ.",
    },
    {
      item: "Phát triển phần mềm Dashboard / báo cáo chuyên sâu theo nghiệp vụ riêng",
      condition:
        "Tùy chọn thêm nếu doanh nghiệp chưa có sẵn phần mềm SCADA/MES/Server nhận dữ liệu và muốn SM-LAB xây dựng trọn gói giao diện giám sát.",
    },
  ],
  workflowSteps: [
    {
      stepNumber: "01",
      phase: "Khảo sát",
      duration: "1 – 3 ngày làm việc",
      workDetail:
        "Thu thập mã hiệu đồng hồ đo/PLC/cảm biến cần đọc, khoảng cách giữa các tủ điện, phương thức truyền thông mong muốn và kiến trúc máy chủ nhận dữ liệu.",
      customerInput: "Cung cấp danh sách mã thiết bị tủ điện (hoặc ảnh chụp nhãn máy) và yêu cầu tần suất lấy mẫu.",
      stepOutput: "Bản đánh giá khả năng tương thích giao thức & sơ đồ kiến trúc kết nối sơ bộ.",
    },
    {
      stepNumber: "02",
      phase: "Đề xuất",
      duration: "2 – 4 ngày làm việc",
      workDetail:
        "Đề xuất số lượng cụm Gateway tối ưu, phương án đi dây RS485 hoặc thu phát không dây LoRaWAN và bảng dự toán tách rõ phần cứng – dịch vụ cấu hình.",
      customerInput: "Bộ phận Cơ điện & CNTT doanh nghiệp xác nhận kiến trúc mạng và phạm vi phân giao.",
      stepOutput: "Đề xuất kỹ thuật chi tiết, lộ trình triển khai không dừng máy & báo giá chính thức.",
    },
    {
      stepNumber: "03",
      phase: "Triển khai",
      duration: "1 – 3 tuần",
      workDetail:
        "Chuẩn bị phần cứng, nạp cấu hình thanh ghi riêng, chạy kiểm thử chịu tải 48 giờ tại xưởng SM-LAB và phối hợp lắp đặt lên thanh DIN tủ điện nhà máy.",
      customerInput: "Bố trí khung giờ mở tủ điện an toàn và cấp thông tin kết nối máy chủ/Broker nhận tin.",
      stepOutput: "Hệ thống Gateway vận hành ổn định, đẩy dữ liệu chính xác theo thời gian thực.",
    },
    {
      stepNumber: "04",
      phase: "Bàn giao",
      duration: "1 – 2 ngày nghiệm thu",
      workDetail:
        "Kiểm chứng kịch bản mất mạng tự lưu đệm, đối chiếu độ chính xác số đo với màn hình tại tủ, bàn giao tài liệu tích hợp và hướng dẫn vận hành.",
      customerInput: "Kỹ sư nhà máy đối chiếu dữ liệu đầu cuối và ký biên bản nghiệm thu.",
      stepOutput: "Hồ sơ hoàn công kỹ thuật, tài liệu cấu hình & kích hoạt bảo hành theo hợp đồng.",
    },
  ],
  faqs: [
    {
      topic: "Ngân sách",
      question:
        "Doanh nghiệp có thể lắp thử nghiệm (Pilot) 1 – 2 tủ điện trước khi quyết định triển khai cho toàn nhà máy không?",
      answer:
        "Rất khuyến khích. SM-LAB hỗ trợ cung cấp gói thử nghiệm từ 1 – 3 bộ Gateway SML-GW400 để đội ngũ kỹ thuật nhà máy kiểm chứng thực tế độ ổn định chống nhiễu và luồng dữ liệu MQTTs trong 2 – 4 tuần trước khi nhân rộng.",
    },
    {
      topic: "Tiến độ",
      question:
        "Việc lắp đặt Gateway vào tủ điện hiện hữu có làm gián đoạn dây chuyền sản xuất lâu không?",
      answer:
        "Thiết bị được cấu hình và nạp sẵn toàn bộ bảng thanh ghi tại xưởng SM-LAB trước khi mang tới hiện trường. Thời gian gá lên thanh DIN 35mm và đấu 2 dây tín hiệu RS485 chỉ mất khoảng 15 – 30 phút cho mỗi điểm đo vào ca nghỉ chuyển giao.",
    },
    {
      topic: "Tiến độ",
      question:
        "Nếu nhà máy cần thiết kế biến thể bo mạch riêng thay vì dùng cấu hình Gateway tiêu chuẩn thì mất bao lâu?",
      answer:
        "Với các yêu cầu tùy biến thêm cổng I/O, cảm biến chuyên dụng hoặc kích thước vỏ riêng, đội ngũ R&D SM-LAB thực hiện thiết kế và chế tạo nguyên mẫu vòng đầu trong 2 – 5 tuần.",
    },
    {
      topic: "Hỗ trợ",
      question:
        "Khi nhà máy bổ sung thêm đồng hồ đo mới trên cùng tuyến RS485 thì có tự cấu hình thêm được không?",
      answer:
        "Hoàn toàn chủ động. SM-LAB bàn giao đầy đủ hướng dẫn cấu hình thanh ghi để kỹ sư nhà máy tự thêm thiết bị mới, đồng thời đội ngũ kỹ sư R&D tại Hà Nội luôn sẵn sàng hỗ trợ từ xa trong 1 ngày làm việc.",
    },
  ],
};

const CUSTOM_RD_3D_BLUEPRINT: SolutionDetailBlueprint = {
  key: "custom-rd-3d",
  customerProblems: [
    {
      title: "Khoảng trống từ mạch thử nghiệm (Breadboard) lên sản phẩm hoàn chỉnh",
      detail:
        "Nhiều dự án chạy tốt trên bàn thí nghiệm nhưng khi đưa vào vận hành thực tế lại gặp lỗi nhiễu nguồn, quá nhiệt hoặc thiếu vỏ cơ khí bảo vệ đạt độ bền lắp đặt.",
    },
    {
      title: "Chi phí mở khuôn ép nhựa quá cao cho giai đoạn thử nghiệm & lô nhỏ",
      detail:
        "Đầu tư khuôn thép hàng chục đến hàng trăm triệu đồng ngay từ đầu rất rủi ro khi kiểu dáng bo mạch và vị trí cổng kết nối vẫn còn cần tinh chỉnh qua thực tế sử dụng.",
    },
    {
      title: "Làm việc rời rạc với nhiều bên gia công gây lệch dung sai lắp ghép",
      detail:
        "Thuê một bên vẽ mạch và một bên in 3D phổ thông không hiểu kết cấu cơ điện tử thường dẫn đến vỏ hộp cong vênh, lệch trụ bắt vít hoặc gãy lẫy ngàm khi siết ốc.",
    },
  ],
  scopeOfWork: [
    "Phân tích bài toán kỹ thuật, thông số điện áp/dòng tải, điều kiện nhiệt độ môi trường và kích thước không gian lắp đặt thực tế (ký NDA bảo mật nếu khách yêu cầu).",
    "Thiết kế đồng bộ sơ đồ nguyên lý, mạch in nhiều lớp, lập trình firmware nhúng VÀ/HOẶC dựng mô hình vỏ cơ khí 3D CAD (.STEP) khớp chính xác với bo mạch.",
    "Chế tạo nguyên mẫu tại xưởng Hòa Lạc: hàn lắp linh kiện điện tử, gia công vỏ trên máy in 3D FDM kỹ thuật (PETG, ABS, PA-CF) hoặc SLA Resin và đóng sẵn tán ren đồng.",
    "Đo kiểm tín hiệu trên máy hiện sóng, kiểm tra dung sai cơ khí bằng thước cặp điện tử và chạy thử tải liên tục (burn-in 48 giờ) trước khi bàn giao.",
  ],
  deliverables: [
    "Bộ nguyên mẫu hoàn chỉnh (hoặc lô sản phẩm thử nghiệm 5 – 100 chiếc) đã lắp ghép khít mạch – vỏ và vượt qua bài kiểm tra tải thực tế.",
    "Hồ sơ kỹ thuật gốc theo thỏa thuận: bản vẽ mạch in sản xuất (Gerber, danh mục linh kiện), mô hình cơ khí 3D (.STEP / .STL) và mã nguồn điều khiển.",
    "Phiếu kết quả đo kiểm thông mạch, kiểm tra kích thước lắp ghép chính và hướng dẫn vận hành/tích hợp.",
    "Thống nhất thời gian nghiệm thu kích thước cơ khí (với chi tiết gia công In 3D) và bảo hành kỹ thuật theo điều khoản hợp đồng R&D.",
  ],
  includedItems: [
    "Chi phí kỹ sư rà soát đề bài, tư vấn chọn linh kiện sẵn nguồn cung và vật liệu nhựa kỹ thuật phù hợp nhiệt độ/cơ tính.",
    "Gia công tạo mẫu phần cứng, xử lý hậu kỳ làm sạch chi tiết in 3D, đóng tán ren đồng nhiệt (nếu có trong thiết kế) và lắp thử hoàn chỉnh.",
    "Đo kiểm thông số điện tử cơ bản, chạy thử tải tại xưởng SM-LAB và 01 vòng tinh chỉnh nhỏ tối ưu độ khít lắp ghép.",
    "Bảo mật toàn bộ tệp bản vẽ CAD/mạch in và ý tưởng sản phẩm của khách hàng trong hệ thống nội bộ.",
  ],
  potentialExtraCosts: [
    {
      item: "Thay đổi đề bài kỹ thuật sau khi đã chốt thiết kế & đặt gia công mạch/vỏ",
      condition:
        "Nếu khách hàng bổ sung tính năng mới làm thay đổi kích thước bo mạch hoặc phải vẽ lại vỏ cơ khí từ đầu, phần phát sinh sẽ được báo giá bổ sung trước khi thực hiện.",
    },
    {
      item: "Linh kiện bán dẫn đặc chủng hiếm hoặc cảm biến chuyên ngành đắt tiền",
      condition:
        "Được tách riêng minh bạch theo hóa đơn nhà phân phối linh kiện chính hãng hoặc khách hàng có thể tự cấp phôi cảm biến đầu vào.",
    },
    {
      item: "Phí đo kiểm chứng nhận tại phòng thử nghiệm độc lập bên thứ ba",
      condition:
        "Chỉ áp dụng khi doanh nghiệp cần cấp giấy chứng nhận hợp chuẩn/hợp quy thương mại hoặc kiểm định EMC phòng đo quốc gia.",
    },
    {
      item: "Gia công kim loại CNC phức tạp hoặc mở khuôn ép nhựa sản xuất hàng vạn sản phẩm",
      condition:
        "Sau khi nghiệm thu xong lô vỏ In 3D thử nghiệm, nếu chuyển sang mở khuôn ép hàng loạt sẽ được lập dự toán riêng cho giai đoạn sản xuất đại trà.",
    },
  ],
  workflowSteps: [
    {
      stepNumber: "01",
      phase: "Khảo sát",
      duration: "1 – 2 ngày làm việc",
      workDetail:
        "Tiếp nhận tệp 3D sẵn có (.STEP/.STL), bo mạch mẫu hoặc bản mô tả yêu cầu chức năng; thống nhất yêu cầu bảo mật thông tin (NDA) và tiêu chí nghiệm thu.",
      customerInput: "Gửi mô tả mục tiêu sử dụng, kích thước bao mong muốn hoặc file thiết kế ban đầu.",
      stepOutput: "Biên bản làm rõ thông số kỹ thuật đầu vào & phân định phạm vi.",
    },
    {
      stepNumber: "02",
      phase: "Đề xuất",
      duration: "1 – 2 ngày (In 3D) · 2 – 5 ngày (R&D)",
      workDetail:
        "Đề xuất kiến trúc mạch – vật liệu gia công (PLA+, PETG, ABS, PA-CF, Resin), chia mốc bàn giao theo từng giai đoạn và lập báo giá chi tiết.",
      customerInput: "Xác nhận phương án vật liệu, số lượng mẫu cần làm và mốc tiến độ.",
      stepOutput: "Bảng báo giá theo chặng & kế hoạch tiến độ chế tạo nguyên mẫu.",
    },
    {
      stepNumber: "03",
      phase: "Triển khai",
      duration: "1 – 3 ngày (In 3D) · 2 – 5 tuần (R&D mạch)",
      workDetail:
        "Thực hiện thiết kế CAD/mạch in, lập trình nhúng, gia công trực tiếp tại xưởng SM-LAB Hòa Lạc, lắp ráp hoàn thiện và đo kiểm hiện sóng/thử tải.",
      customerInput: "Nghiệm thu bản vẽ 3D/sơ đồ khối giữa kỳ trước khi chốt gia công lô thử nghiệm.",
      stepOutput: "Nguyên mẫu vật lý hoàn chỉnh đã kiểm tra thông mạch và độ khít cơ khí.",
    },
    {
      stepNumber: "04",
      phase: "Bàn giao",
      duration: "1 – 3 ngày nghiệm thu",
      workDetail:
        "Trình diễn vận hành thực tế, bàn giao sản phẩm mẫu kèm bộ hồ sơ thiết kế gốc (.STEP, Gerber, mã nguồn) và hướng dẫn chuyển giao sản xuất lô tiếp theo.",
      customerInput: "Kiểm tra đối chiếu theo tiêu chí đầu ra và ký biên bản bàn giao.",
      stepOutput: "Sản phẩm mẫu, bộ hồ sơ kỹ thuật sản xuất & cam kết đồng hành kỹ thuật.",
    },
  ],
  faqs: [
    {
      topic: "Ngân sách",
      question:
        "Chi phí thiết kế R&D phần cứng và gia công mẫu được thanh toán một lần hay chia theo tiến độ?",
      answer:
        "Với đơn gia công In 3D nhỏ từ file có sẵn, chi phí rất gọn nhẹ theo khối lượng vật liệu và giờ máy. Với dự án R&D thiết kế mạch – vỏ mới, ngân sách được chia thành 2 – 3 đợt gắn với từng mốc kết quả rõ ràng (chốt thiết kế sơ bộ → bàn giao nguyên mẫu chạy thử → nghiệm thu hồ sơ hoàn chỉnh) giúp khách hàng kiểm soát chặt rủi ro.",
    },
    {
      topic: "Tiến độ",
      question:
        "Đặt gia công vỏ hộp In 3D kỹ thuật hoặc lô nhỏ 20 – 50 bộ mất bao nhiêu ngày?",
      answer:
        "Nếu bạn đã có sẵn file .STEP/.STL chuẩn, mẫu lẻ bàn giao chỉ trong 1 – 3 ngày làm việc. Nếu cần kỹ sư SM-LAB đo bo mạch dựng lại file 3D CAD hoặc gia công hoàn thiện lô 20 – 100 chi tiết kèm đóng tán ren đồng, thời gian dự kiến từ 3 – 7 ngày làm việc.",
    },
    {
      topic: "Hỗ trợ",
      question:
        "Quyền sở hữu bản vẽ 3D CAD, sơ đồ mạch và mã nguồn sau dự án thuộc về ai?",
      answer:
        "Theo đúng phạm vi hợp đồng thiết kế theo yêu cầu, khi hoàn tất nghiệm thu và thanh toán, toàn bộ tệp thiết kế gốc được bàn giao theo thỏa thuận để doanh nghiệp chủ động sản xuất các lô tiếp theo tại SM-LAB hoặc bất kỳ nhà máy nào.",
    },
    {
      topic: "Hỗ trợ",
      question:
        "Nếu chi tiết gia công In 3D lắp vào bo mạch bị cấn hoặc sai lệch kích thước so với bản vẽ chốt thì xử lý thế nào?",
      answer:
        "Trong vòng 07 ngày nghiệm thu kể từ khi nhận hàng, mọi sai lệch kích thước lắp ghép hoặc khuyết tật lớp in so với bản vẽ đã thống nhất đều được xưởng SM-LAB gia công bù lại hoàn toàn miễn phí.",
    },
  ],
};

export function getSolutionDetailBlueprint(
  slug: string,
  category?: string
): SolutionDetailBlueprint {
  if (
    slug === "truong-hoc" ||
    slug.includes("phong-lab-stem") ||
    slug.includes("vat-ly") ||
    slug.includes("robot") ||
    category?.includes("STEM") ||
    category?.includes("Giáo dục")
  ) {
    return STEM_LAB_BLUEPRINT;
  }

  if (
    slug === "doanh-nghiep" ||
    slug.includes("iot-nha-may") ||
    slug.includes("nang-luong") ||
    slug.includes("gw400") ||
    category?.includes("IoT")
  ) {
    return INDUSTRIAL_IOT_BLUEPRINT;
  }

  if (
    slug === "khach-dat-gia-cong" ||
    slug.includes("in-3d") ||
    slug.includes("rd") ||
    slug.includes("thiet-ke-mach") ||
    category?.includes("R&D") ||
    category?.includes("In 3D")
  ) {
    return CUSTOM_RD_3D_BLUEPRINT;
  }

  return STEM_LAB_BLUEPRINT;
}
