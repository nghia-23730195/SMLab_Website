"use client";

import {PhoneInput} from "@/components/PhoneInput"
import {useFormGuard} from "@/components/useFormGuard"
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ContactMap } from "@/components/ContactMap";
import { stemTopic } from "@/components/StemConsultation";

const stemConfig = {
  sectionTitle: "Ý tưởng mô hình STEM",
  fieldALabel: "Cấp học",
  fieldAOptions: ["Chưa xác định", "Tiểu học", "THCS", "THPT", "Cao đẳng / Đại học", "CLB STEM"],
  fieldBLabel: "Bạn cần hỗ trợ phần nào?",
  fieldBOptions: ["Chưa xác định", "Chọn đề tài và nguyên lý", "Thiết kế và in 3D", "Lắp mạch và lập trình Arduino / ESP32", "Hướng dẫn lắp ráp và thử nghiệm", "Làm mẫu và dự toán chi phí"],
  noteLabel: "Ý tưởng, số lượng và thời điểm cần mô hình",
  notePlaceholder: "Ví dụ: Lớp 8 muốn làm 5 mô hình tưới cây tự động dùng cảm biến độ ẩm cho ngày hội STEM tháng tới.",
};
import {
  readViewedContext,
  type InterestTypeKey,
  type ViewedContext,
} from "@/components/ViewContextTracker";
import { useQuoteCart } from "@/components/QuoteCartContext";
import { trackEvent } from "@/lib/analytics";
import { readLeadAttribution } from "@/lib/attribution";
import { formatDateTimeVi } from "@/lib/lead-workflow";

interface ContactInfo {
  companyName: string;
  officeAddress: string;
  workshopAddress: string;
  hotline: string;
  email: string;
  supportEmail: string;
  workingHours: string;
  contactVerificationMsg: string;
}

interface SuccessResult {
  code: string;
  contactName: string;
  organization: string;
  email: string;
  phone: string;
  interestType: InterestTypeKey;
  budgetRange: string;
  submittedMessage: string;
  submittedItems: { sku: string; name: string; qty: number; note?: string }[];
  itemCount: number;
  createdAt?: string;
  responseDeadlineAt?: string;
  receiptUrl?: string;
  assignedToName?: string;
  assignedToTitle?: string;
  confirmationSentAt?: string | null;
}

interface ErrorState {
  message: string;
  kind: "validation" | "network" | "server" | "duplicate" | "limited";
  hint: string;
}

const INTEREST_OPTIONS: {
  key: InterestTypeKey;
  title: string;
  subtitle: string;
  icon: string;
  slaNote: string;
}[] = [
  {
    key: "PRODUCT",
    title: "Thiết bị và bộ kit STEM",
    subtitle: "Báo giá bộ KIT IoT, Robotics, thiết bị thí nghiệm",
    icon: "memory",
    slaNote: "Gửi báo giá chi tiết trong 1 – 2 ngày làm việc",
  },
  {
    key: "SOLUTION",
    title: "Phòng lab STEM trọn gói",
    subtitle: "Tư vấn mặt bằng, cấu hình đồng bộ & tập huấn",
    icon: "school",
    slaNote: "Khảo sát sơ bộ & gửi đề xuất cấu hình trong 2 – 4 ngày làm việc",
  },
  {
    key: "SERVICE",
    title: "In 3D, cơ khí CAD và bảo trì",
    subtitle: "Gia công mẫu in 3D, thuê thiết bị, hiệu chuẩn",
    icon: "view_in_ar",
    slaNote: "Rà soát file 3D & phản hồi báo giá trong 1 – 2 ngày làm việc",
  },
  {
    key: "CUSTOM_RD",
    title: "Thiết kế mạch và chế tạo riêng",
    subtitle: "Phát triển phần cứng, hệ thống nhúng theo bài toán",
    icon: "developer_board",
    slaNote: "Đánh giá yêu cầu kỹ thuật & phản hồi phương án trong 2 – 5 ngày làm việc",
  },
  {
    key: "UNSURE",
    title: "Cần tư vấn chọn giải pháp",
    subtitle: "Chưa rõ cấu hình phù hợp — nhờ kỹ sư SM-LAB phân tích & gợi ý hướng đi",
    icon: "help",
    slaNote: "Kỹ sư gọi trao đổi nhu cầu trong 1 ngày làm việc & gợi ý lộ trình phù hợp",
  },
];

const ADAPTIVE_CONFIG: Record<
  InterestTypeKey,
  {
    sectionTitle: string;
    fieldALabel: string;
    fieldAOptions: string[];
    fieldBLabel: string;
    fieldBOptions?: string[];
    fieldBPlaceholder?: string;
    noteLabel: string;
    notePlaceholder: string;
  }
> = {
  PRODUCT: {
    sectionTitle: "Thông tin gợi ý cho nhu cầu Thiết bị & Bộ KIT (không bắt buộc)",
    fieldALabel: "Đối tượng / Cấp sử dụng",
    fieldAOptions: [
      "Chưa xác định",
      "Trường THCS / THPT",
      "Trường Đại học / Cao đẳng",
      "Trung tâm / CLB STEM",
      "Doanh nghiệp / Phòng R&D",
    ],
    fieldBLabel: "Số lượng hoặc thời điểm dự kiến cần",
    fieldBPlaceholder: "Ví dụ: 2 bộ dùng thử hoặc 20 bộ cho học kỳ tới...",
    noteLabel: "Ghi chú thêm về cấu hình / phụ kiện (không bắt buộc)",
    notePlaceholder: "Ví dụ: Cần kèm bộ cảm biến mở rộng, tài liệu hướng dẫn hoặc xuất hóa đơn VAT...",
  },
  SOLUTION: {
    sectionTitle: "Thông tin gợi ý cho nhu cầu Phòng Lab STEM (không bắt buộc)",
    fieldALabel: "Cấp đào tạo / Mô hình phòng",
    fieldAOptions: [
      "Chưa xác định",
      "Phòng STEM Tiểu học / THCS",
      "Phòng Lab Vật lý – IoT THPT",
      "Phòng thí nghiệm Đại học / Nghiên cứu",
      "Trung tâm đào tạo kỹ năng STEM",
    ],
    fieldBLabel: "Quy mô phòng học & hiện trạng",
    fieldBOptions: [
      "Chưa xác định (cần kỹ sư tư vấn thêm)",
      "1 phòng tiêu chuẩn (20 – 35 học sinh/ca)",
      "Phòng quy mô lớn (trên 35 học sinh/ca)",
      "Nâng cấp, bổ sung trên phòng học sẵn có",
      "Triển khai từ 2 phòng thực hành trở lên",
    ],
    noteLabel: "Ghi chú thêm về mặt bằng hoặc tiến độ khai giảng (không bắt buộc)",
    notePlaceholder: "Ví dụ: Phòng rộng khoảng 60m², dự kiến đưa vào dạy trong quý tới...",
  },
  SERVICE: {
    sectionTitle: "Thông tin gợi ý cho Gia công In 3D & Dịch vụ kỹ thuật (không bắt buộc)",
    fieldALabel: "Tình trạng tệp thiết kế / hạng mục",
    fieldAOptions: [
      "Đã có file 3D (STEP / STL) sẵn sàng gia công",
      "Chưa có file 3D — cần thiết kế từ mẫu / bản vẽ",
      "Cần thuê thiết bị theo học kỳ",
      "Cần bảo trì / hiệu chuẩn thiết bị đang dùng",
    ],
    fieldBLabel: "Vật liệu & số lượng chi tiết dự kiến",
    fieldBPlaceholder: "Ví dụ: 15 vỏ hộp nhựa PETG chịu nhiệt hoặc 5 khớp PA-CF...",
    noteLabel: "Yêu cầu kỹ thuật hoặc dung sai cần lưu ý (không bắt buộc)",
    notePlaceholder: "Ví dụ: Cần đóng sẵn tán ren đồng M3, giao trước thứ Sáu...",
  },
  CUSTOM_RD: {
    sectionTitle: "Thông tin gợi ý cho Thiết kế Mạch & Chế tạo theo yêu cầu (không bắt buộc)",
    fieldALabel: "Giai đoạn hiện tại của dự án",
    fieldAOptions: [
      "Mới có ý tưởng / đề bài kỹ thuật",
      "Đã có sơ đồ khối hoặc nguyên mẫu thử nghiệm",
      "Cần tối ưu mạch & vỏ để sản xuất lô nhỏ",
    ],
    fieldBLabel: "Phạm vi cần SM-LAB thực hiện",
    fieldBOptions: [
      "Trọn gói mạch điện tử + phần mềm nhúng + vỏ 3D",
      "Thiết kế mạch in & lập trình điều khiển",
      "Thiết kế vỏ cơ khí & gia công lô thử nghiệm",
      "Đo kiểm, cải tiến thiết bị hiện có",
    ],
    noteLabel: "Mô tả ngắn bài toán hoặc thông số đầu ra mong muốn (không bắt buộc)",
    notePlaceholder: "Ví dụ: Thiết bị đọc cảm biến RS485 gửi dữ liệu qua 4G/LoRa, chạy nguồn 24V...",
  },
  UNSURE: {
    sectionTitle: "Thông tin gợi ý để kỹ sư tư vấn hướng đi phù hợp (không bắt buộc)",
    fieldALabel: "Bạn đang tìm hiểu cho nhóm đơn vị nào?",
    fieldAOptions: [
      "Trường học / Cơ sở đào tạo STEM",
      "Doanh nghiệp sản xuất / Nhà máy",
      "Khách đặt gia công vỏ In 3D / Cơ khí / Mạch mẫu",
      "Nhóm nghiên cứu / Dự án cá nhân",
      "Khác — sẽ trao đổi trực tiếp khi gọi điện",
    ],
    fieldBLabel: "Mục tiêu chính bạn đang muốn thực hiện",
    fieldBPlaceholder: "Ví dụ: Muốn mở lớp thực hành cho 30 học sinh hoặc cần làm thử vỏ thiết bị mới...",
    noteLabel: "Chia sẻ thêm bất kỳ băn khoăn nào của bạn (không bắt buộc)",
    notePlaceholder: "Bạn không cần dùng thuật ngữ kỹ thuật — chỉ cần mô tả kết quả mong muốn...",
  },
};

function isValidInterest(val: string | null | undefined): val is InterestTypeKey {
  return (
    val === "PRODUCT" ||
    val === "SOLUTION" ||
    val === "SERVICE" ||
    val === "CUSTOM_RD" ||
    val === "UNSURE"
  );
}

function QuoteItemQtyInput({
  sku,
  name,
  qty,
  onUpdateQty,
}: {
  sku: string;
  name: string;
  qty: number;
  onUpdateQty: (sku: string, nextQty: number) => void;
}) {
  const [draft, setDraft] = useState(String(qty));

  useEffect(() => {
    setDraft(String(qty));
  }, [qty]);

  return (
    <input
      aria-label={`Số lượng ${name}`}
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      value={draft}
      onChange={(e) => {
        const digits = e.target.value.replace(/[^0-9]/g, "");
        setDraft(digits);
        const parsed = parseInt(digits, 10);
        if (Number.isFinite(parsed) && parsed >= 1) {
          onUpdateQty(sku, Math.min(10000, parsed));
        }
      }}
      onBlur={() => {
        const parsed = parseInt(draft, 10);
        const safe = Number.isFinite(parsed) && parsed >= 1 ? Math.min(10000, parsed) : 1;
        setDraft(String(safe));
        onUpdateQty(sku, safe);
      }}
      className="w-16 h-7 rounded border border-outline-strong bg-surface text-center font-mono text-mono-sm tabular-nums px-1 focus:border-primary focus:ring-1 focus:ring-primary"
    />
  );
}

export default function ContactPage() {
  const { items, totalCount, addItem, updateQty, updateNote, removeItem, clearCart } =
    useQuoteCart();

  const guard=useFormGuard()
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");

  const [interestType, setInterestType] = useState<InterestTypeKey>("PRODUCT");
  const [budgetRange, setBudgetRange] = useState("Chưa xác định");
  const [adaptiveFieldA, setAdaptiveFieldA] = useState(ADAPTIVE_CONFIG.PRODUCT.fieldAOptions[0]);
  const [adaptiveFieldB, setAdaptiveFieldB] = useState("");
  const [message, setMessage] = useState("");
  const [showReviewModal, setShowReviewModal] = useState(false);

  const [sourceLabel, setSourceLabel] = useState("");
  const [autoDetectedReason, setAutoDetectedReason] = useState("");
  const [recentViewedProduct, setRecentViewedProduct] = useState<ViewedContext | null>(null);

  const [receipt, setReceipt] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [errorState, setErrorState] = useState<ErrorState | null>(null);
  const [successResult, setSuccessResult] = useState<SuccessResult | null>(null);

  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    companyName: "Công ty Công nghệ SM-LAB",
    officeAddress:
      "Khu vực Thanh Xuân, TP. Hà Nội (Văn phòng tư vấn & trưng bày mẫu thiết bị — tiếp khách theo lịch hẹn)",
    workshopAddress:
      "Khu vực Hòa Lạc, TP. Hà Nội (Xưởng nghiên cứu điện tử, lắp ráp & tạo mẫu In 3D)",
    hotline: "024 3888 6868",
    email: "contact@smlabvn.com",
    supportEmail: "kythuat@smlabvn.com",
    workingHours: "Thứ 2 – Thứ 7 · 08:00 – 17:30",
    contactVerificationMsg:
      "Thông tin liên hệ được quản lý tập trung từ hệ thống Quản trị Website. Mọi báo giá và lịch hẹn chính thức đều xác nhận qua tên miền @smlabvn.com.",
  });

  const statusBoxRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const radioRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const manualInterestChangeRef = useRef(false);
  const explicitUrlInterestRef = useRef(false);
  const trackedStartRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsOffline(!navigator.onLine);
    const onOffline = () => setIsOffline(true);
    const onOnline = () => setIsOffline(false);
    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
    };
  }, []);

  useEffect(() => {
    if (!showReviewModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowReviewModal(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showReviewModal]);

  const isStem = interestType === "CUSTOM_RD" && sourceLabel.startsWith(stemTopic);
  const activeAdaptive: typeof ADAPTIVE_CONFIG[InterestTypeKey] = isStem ? stemConfig : ADAPTIVE_CONFIG[interestType];
  const applyInterestDefaults = (nextType: InterestTypeKey, stem = false) => {
    setInterestType(nextType);
    const cfg = stem ? stemConfig : ADAPTIVE_CONFIG[nextType];
    setAdaptiveFieldA(cfg.fieldAOptions[0] || "");
    setAdaptiveFieldB(cfg.fieldBOptions ? cfg.fieldBOptions[0] : "");
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramInterest = params.get("nhu-cau") || params.get("interest");
    const paramSource = params.get("muc") || params.get("source") || "";
    const viewed = readViewedContext();
    const freshViewed =
      viewed && Date.now() - viewed.updatedAt < 30 * 60 * 1000 ? viewed : null;

    if (freshViewed?.sku) {
      setRecentViewedProduct(freshViewed);
    }

    if (isValidInterest(paramInterest)) {
      explicitUrlInterestRef.current = true;
      applyInterestDefaults(paramInterest, paramInterest === "CUSTOM_RD" && paramSource.startsWith(stemTopic));
      if (paramSource) {
        setSourceLabel(paramSource);
        setAutoDetectedReason(`Đã chọn sẵn theo mục bạn vừa nhấn: ${paramSource}`);
      }
    } else if (paramSource) {
      if (freshViewed) {
        applyInterestDefaults(freshViewed.interestType);
      }
      setSourceLabel(paramSource);
      setAutoDetectedReason(`Đã ghi nhận nội dung bạn vừa chọn: ${paramSource}`);
    } else if (freshViewed) {
      applyInterestDefaults(freshViewed.interestType);
      setSourceLabel(freshViewed.label);
      setAutoDetectedReason(`Đã tự động chọn theo nội dung bạn vừa xem: ${freshViewed.label}`);
    }

    fetch("/api/site-settings", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.companyName) setContactInfo(data);
      })
      .catch(() => {});
  }, []);

  // Sync interestType with QuoteCart items if no explicit URL param or manual user override
  useEffect(() => {
    if (manualInterestChangeRef.current || explicitUrlInterestRef.current) return;
    if (items.length > 0) {
      const all3dService = items.every((i) => i.category === "3D_SERVICE");
      const inferred: InterestTypeKey = all3dService ? "SERVICE" : "PRODUCT";
      applyInterestDefaults(inferred);
      const names = items.map((i) => i.name).join(", ");
      setSourceLabel(names);
      setAutoDetectedReason(
        `Đã tự động chọn theo ${items.length} mục trong danh sách báo giá của bạn`
      );
    }
  }, [items]);

  const handleManualInterestSelect = (nextType: InterestTypeKey) => {
    if (nextType === interestType) return;
    if (isStem) { setSourceLabel(""); setAutoDetectedReason(""); }
    manualInterestChangeRef.current = true;
    applyInterestDefaults(nextType);
  };

  const handleFirstInteraction = () => {
    if (!trackedStartRef.current) {
      trackedStartRef.current = true;
      trackEvent("form_start");
    }
  };

  const buildContextSummary = (): string => {
    const cfg = activeAdaptive;
    const parts: string[] = [];
    if (adaptiveFieldA && adaptiveFieldA !== "Chưa xác định" && !adaptiveFieldA.startsWith("Chưa xác định")) {
      parts.push(`${cfg.fieldALabel}: ${adaptiveFieldA}`);
    }
    if (adaptiveFieldB && adaptiveFieldB.trim() && !adaptiveFieldB.startsWith("Chưa xác định")) {
      parts.push(`${cfg.fieldBLabel}: ${adaptiveFieldB.trim()}`);
    }
    return parts.join(" · ");
  };

  const submitRequest = async () => {
    if (formRef.current && !formRef.current.reportValidity()) return;
    if (process.env.NEXT_PUBLIC_DEMO_READONLY === "1") { setShowReviewModal(true); return; }
    setErrorState(null);
    setSubmitting(true);
    const contextSummary = buildContextSummary();
    const attribution = readLeadAttribution();

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { ...guard.headers(), "Content-Type": "application/json" },
        body: JSON.stringify({
          contactName,
          organization,
          email,
          phone,
          interestType,
          budgetRange,
          sourceLabel,
          contextSummary,
          message,
          attribution: attribution
            ? {
                source: attribution.source,
                utmSource: attribution.utmSource,
                utmMedium: attribution.utmMedium,
                utmCampaign: attribution.utmCampaign,
                landingPath: attribution.landingPath,
                referrerHost: attribution.referrerHost,
              }
            : undefined,
          items: items.map((i) => ({ sku: i.sku, name: i.name, qty: i.qty, note: i.note })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const isValidation = res.status >= 400 && res.status < 500;
        setErrorState({
          kind: data.duplicate ? "duplicate" : res.status===429 ? "limited" : isValidation ? "validation" : "server",
          message: data.error || "Không thể gửi yêu cầu lúc này.",
          hint: data.duplicate || res.status===429 || res.status===403 ? "" : isValidation
            ? "Vui lòng kiểm tra lại Họ tên và Số điện thoại (hoặc danh sách thiết bị bên phải), sau đó nhấn \"Thử gửi lại ngay\"."
            : "Máy chủ đang bận tạm thời. Thông tin bạn đã nhập và danh sách thiết bị vẫn được giữ nguyên — hãy nhấn \"Thử gửi lại ngay\" sau vài giây.",
        });
        statusBoxRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else {
        trackEvent("form_submit_success");
        const activeOption = INTEREST_OPTIONS.find((o) => o.key === interestType);
        const snapshotItems = items.map((i) => ({
          sku: i.sku,
          name: i.name,
          qty: i.qty,
          note: i.note,
        }));
        const submittedMsgText =
          data?.receivedContent?.message ||
          [sourceLabel ? `[Quan tâm từ: ${sourceLabel}]` : "", contextSummary, message.trim()]
            .filter(Boolean)
            .join(" · ") ||
          activeOption?.title ||
          "Yêu cầu tư vấn";

        setSuccessResult({
          code: data.code,
          contactName,
          organization,
          email,
          phone: data.receivedContent?.phone ?? phone,
          interestType,
          budgetRange,
          submittedMessage: submittedMsgText,
          submittedItems: snapshotItems,
          itemCount: typeof data.itemCount === "number" ? data.itemCount : items.length,
          createdAt: data.createdAt,
          responseDeadlineAt: data.responseDeadlineAt,
          receiptUrl: data.receiptUrl,
          assignedToName: data.assignedToName,
          assignedToTitle: data.assignedToTitle,
          confirmationSentAt: data.confirmationSentAt ?? null,
        });
        setReceipt(
          [
            `PHIẾU TIẾP NHẬN YÊU CẦU — SM-LAB (smlabvn.com)`,
            `Mã yêu cầu: ${data.code}`,
            `Thời điểm ghi nhận: ${formatDateTimeVi(data.createdAt || new Date())}`,
            data.assignedToName ? `Người phụ trách tiếp nhận: ${data.assignedToName}` : "",
            data.responseDeadlineAt
              ? `Hạn phản hồi đầu tiên: ${formatDateTimeVi(data.responseDeadlineAt)}`
              : "",
            `Người liên hệ: ${contactName}`,
            `Số điện thoại: ${phone}`,
            `Đơn vị: ${organization || "Chưa cung cấp"}`,
            `Email: ${email || "Chưa cung cấp"}`,
            `Nhóm nhu cầu: ${activeOption?.title || interestType}`,
            sourceLabel ? `Nội dung quan tâm: ${sourceLabel}` : "",
            contextSummary ? `Thông tin chi tiết: ${contextSummary}` : "",
            `Dự kiến ngân sách: ${budgetRange}`,
            message ? `Ghi chú: ${message}` : "",
            ...snapshotItems.map(
              (i) => `${i.sku} · ${i.name} × ${i.qty}${i.note ? ` — ${i.note}` : ""}`
            ),
          ]
            .filter(Boolean)
            .join("\n")
        );
        clearCart();
        setContactName("");
        setPhone("");
        setOrganization("");
        setEmail("");
        setMessage("");
        setAdaptiveFieldB(activeAdaptive.fieldBOptions?.[0] || "");
        statusBoxRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    } catch {
      setErrorState({
        kind: "network",
        message: "Không thể kết nối tới máy chủ SM-LAB.",
        hint: "Vui lòng kiểm tra kết nối mạng Internet. Toàn bộ thông tin đã nhập và danh sách thiết bị vẫn được giữ nguyên để bạn nhấn \"Thử gửi lại ngay\".",
      });
      statusBoxRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitRequest();
  };

  const activeInterestMeta = isStem ? {...INTEREST_OPTIONS.find(o=>o.key==="CUSTOM_RD")!, title:stemTopic} :
    INTEREST_OPTIONS.find((o) => o.key === interestType) || INTEREST_OPTIONS[0];
  const isQuoteMode = items.length > 0;
  const submitButtonLabel = isQuoteMode ? "Yêu cầu báo giá" : "Gửi yêu cầu tư vấn";

  const canQuickAttachViewedProduct =
    recentViewedProduct?.sku &&
    !items.some((i) => i.sku === recentViewedProduct.sku);

  return (
    <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-10 flex flex-col gap-8">
      <div className="max-w-3xl">
        <span className="font-label text-label-md text-primary-tech">
          Tư vấn kỹ thuật &amp; báo giá
        </span>
        <h1 className="font-headline text-headline-lg text-on-surface mt-1">
          {isStem ? stemTopic : isQuoteMode
            ? "Yêu cầu báo giá thiết bị và cấu hình dự án"
            : "Gửi yêu cầu tư vấn giải pháp và báo giá"}
        </h1><a className="inline-block text-primary underline my-3" href="/dat-lich">Đặt lịch tư vấn kỹ thuật →</a>
        {process.env.NEXT_PUBLIC_DEMO_READONLY === "1" && <p className="mt-3 rounded-lg bg-primary-container p-3">Bản demo chỉ cho xem trước yêu cầu. Vui lòng dùng dữ liệu mẫu.</p>}
        <p className="text-body-md text-on-surface-subtle mt-1">
          Ở lần liên hệ đầu tiên, bạn chỉ cần để lại <strong>Họ và tên</strong> và{" "}
          <strong>Số điện thoại</strong>. Kỹ sư SM-LAB sẽ gọi lại trong giờ làm việc để trao đổi chi tiết các thông số còn lại.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN — SIMPLIFIED ADAPTIVE FORM */}
        <div
          ref={statusBoxRef}
          className="lg:col-span-7 bg-surface border border-outline rounded-lg p-6 lg:p-8"
        >
          {successResult ? (
            <div
              role="status"
              aria-live="polite"
              className="bg-success-container border border-success/40 rounded-md p-6 flex flex-col gap-4"
            >
              <div className="flex items-start gap-3 text-on-success-container">
                <span aria-hidden="true" className="material-symbols-outlined text-headline-md shrink-0">
                  check_circle
                </span>
                <div>
                  <h2 className="font-headline text-headline-sm">
                    Đã ghi nhận yêu cầu {successResult.code}
                  </h2>
                  <p className="text-body-sm mt-1">
                    Cảm ơn <strong>{successResult.contactName}</strong>
                    {successResult.organization ? ` (${successResult.organization})` : ""}.{" "}
                    {successResult.confirmationSentAt && successResult.email
                      ? <>Đã gửi email xác nhận tới <strong>{successResult.email}</strong> (kiểm tra cả hộp thư Spam). </>
                      : null}
                    Hãy lưu mã yêu cầu và liên kết phiếu để tra cứu khi cần.
                  </p>
                </div>
              </div>

              {/* Key Tracking Metadata: Code, Responsible Person, Response Deadline */}
              <div className="bg-surface border border-outline rounded-md p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-body-sm">
                <div>
                  <span className="text-label-sm text-on-surface-muted block">Mã yêu cầu</span>
                  <strong className="font-mono text-mono-md text-primary">
                    {successResult.code}
                  </strong>
                  <span className="text-label-sm text-on-surface-muted block mt-0.5">
                    {formatDateTimeVi(successResult.createdAt)}
                  </span>
                </div>
                <div>
                  <span className="text-label-sm text-on-surface-muted block">Người phụ trách xử lý</span>
                  <strong className="text-on-surface block">
                    {successResult.assignedToName || "Bộ phận Tư vấn Kỹ thuật"}
                  </strong>
                </div>
                <div>
                  <span className="text-label-sm text-on-surface-muted block">Hạn phản hồi đầu tiên</span>
                  <strong className="font-mono text-primary block">
                    {successResult.responseDeadlineAt
                      ? `Trước ${formatDateTimeVi(successResult.responseDeadlineAt)}`
                      : "Trong 1 ngày làm việc"}
                  </strong>
                  <span className="text-label-sm text-on-surface-subtle block mt-0.5">
                    SĐT: {successResult.phone}
                  </span>
                </div>
              </div>

              {/* COMPLETE RECEIVED CONTENT CONFIRMATION (VISIBLE IMMEDIATELY) */}
              <div className="bg-surface border border-outline rounded-md p-4 flex flex-col gap-3 text-body-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline pb-2">
                  <h3 className="font-title text-title-sm text-on-surface">
                    Nội dung đã ghi nhận
                  </h3>
                  {successResult.receiptUrl && (
                    <Link
                      href={successResult.receiptUrl}
                      className="inline-flex items-center gap-1 text-label-md text-primary font-semibold hover:underline"
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-title-sm">
                        receipt_long
                      </span>
                      Mở Phiếu xác nhận riêng &amp; In PDF →
                    </Link>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-label-md">
                  <p className="text-on-surface-subtle">
                    <strong className="text-on-surface">Liên hệ:</strong>{" "}
                    {successResult.contactName} ·{" "}
                    <span className="font-mono">{successResult.phone}</span>
                    {successResult.email ? ` · ${successResult.email}` : ""}
                  </p>
                  <p className="text-on-surface-subtle">
                    <strong className="text-on-surface">Hạng mục &amp; Ngân sách:</strong>{" "}
                    {INTEREST_OPTIONS.find((o) => o.key === successResult.interestType)?.title} ·{" "}
                    {successResult.budgetRange}
                  </p>
                </div>

                <p className="text-label-md text-on-surface-subtle">
                  <strong className="text-on-surface">Chi tiết ghi nhận:</strong>{" "}
                  {successResult.submittedMessage}
                </p>

                {successResult.submittedItems.length > 0 && (
                  <div className="border border-outline rounded divide-y divide-outline bg-surface-canvas">
                    {successResult.submittedItems.map((it) => (
                      <div key={it.sku} className="px-3 py-2 flex flex-col gap-0.5 text-label-md">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-on-surface">
                            <span className="font-mono text-primary">{it.sku}</span> · {it.name}
                          </span>
                          <span className="font-mono font-semibold text-on-surface shrink-0">
                            × {it.qty}
                          </span>
                        </div>
                        {it.note && (
                          <span className="text-label-sm text-on-surface-subtle italic">
                            Ghi chú: {it.note}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* CLEAR NEXT STEPS & REALISTIC OPERATIONAL TIMELINE */}
              <div className="bg-surface border border-outline rounded-md p-4 flex flex-col gap-2 text-body-sm text-on-surface">
                <h3 className="font-title text-title-sm text-on-surface">
                  Các bước tiếp theo
                </h3>
                <ol className="list-decimal pl-5 flex flex-col gap-1 text-on-surface-subtle">
                  <li>
                    <strong className="text-on-surface">Liên hệ xác nhận trước hạn phản hồi</strong> (khung giờ{" "}
                    {contactInfo.workingHours}): Người phụ trách gọi điện xác nhận nhu cầu và thông số chi tiết.
                  </li>
                  <li>
                    <strong className="text-on-surface">Gửi báo giá / đề xuất kỹ thuật:</strong>{" "}
                    1 – 2 ngày làm việc với thiết bị danh mục; 2 – 5 ngày làm việc với phòng Lab STEM, In 3D theo file hoặc R&amp;D.
                  </li>
                </ol>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {successResult.receiptUrl && (
                  <Link
                    href={successResult.receiptUrl}
                    className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-deep text-label-lg font-semibold inline-flex items-center gap-1.5"
                  >
                    <span aria-hidden="true" className="material-symbols-outlined text-title-sm">
                      print
                    </span>
                    Xem &amp; In Phiếu xác nhận (PDF)
                  </Link>
                )}
                <button
                  type="button"
                  className="px-4 py-2 rounded border border-outline-strong bg-surface text-primary hover:bg-primary-container text-label-md font-semibold"
                  onClick={() => {
                    const url = URL.createObjectURL(
                      new Blob([receipt], { type: "text/plain;charset=utf-8" })
                    );
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${successResult.code}.txt`;
                    a.click();
                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                  }}
                >
                  Tải bản lưu (.txt)
                </button>
                <button
                  type="button"
                  onClick={() => setSuccessResult(null)}
                  className="px-4 py-2 rounded border border-outline bg-surface text-on-surface hover:bg-surface-subtle text-label-md font-medium"
                >
                  Gửi yêu cầu khác
                </button>
              </div>
            </div>
          ) : (
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              onFocus={handleFirstInteraction}
              className="flex flex-col gap-5"
            >
              {guard.field}
              {/* Auto-selected context banner based on recently viewed product/service */}
              {autoDetectedReason && (
                <div className="rounded-md bg-primary-container/70 border border-primary/25 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-body-sm">
                  <div className="flex items-start gap-2 text-on-primary-container">
                    <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-md shrink-0 mt-0.5">
                      auto_awesome
                    </span>
                    <span>{autoDetectedReason}</span>
                  </div>
                  {canQuickAttachViewedProduct && recentViewedProduct && (
                    <button
                      type="button"
                      onClick={() =>
                        addItem({
                          sku: recentViewedProduct.sku!,
                          name: recentViewedProduct.label,
                          category: recentViewedProduct.category || "STEM_KIT",
                        })
                      }
                      className="px-3 py-1 rounded bg-surface border border-primary text-primary hover:bg-primary hover:text-on-primary text-label-sm font-medium whitespace-nowrap transition-colors"
                    >
                      + Đính kèm vào báo giá
                    </button>
                  )}
                </div>
              )}

              {errorState && (
                <div
                  role="alert"
                  aria-live="assertive"
                  className="p-4 rounded-md bg-error-container border border-error/40 text-on-error-container flex flex-col gap-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    <span aria-hidden="true" className="material-symbols-outlined text-title-lg shrink-0 mt-0.5">
                      error
                    </span>
                    <div className="flex-1">
                      <p className="font-title text-title-sm">
                        {errorState.kind === "duplicate" ? "Yêu cầu đã được ghi nhận"
                          : errorState.kind === "limited" ? "Đã đạt giới hạn gửi"
                          : errorState.kind === "validation"
                          ? "Thông tin liên hệ cần kiểm tra lại"
                          : errorState.kind === "network"
                            ? "Mất kết nối khi gửi yêu cầu"
                            : "Chưa thể gửi yêu cầu lúc này"}
                      </p>
                      <p className="text-body-sm font-medium mt-0.5">{errorState.message}</p>
                      <p className="text-body-sm opacity-90 mt-1">{errorState.hint}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1 pl-8">
                    {errorState.hint && <button
                      type="button"
                      disabled={submitting}
                      onClick={() => submitRequest()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-error text-on-error hover:opacity-90 disabled:opacity-60 text-label-md font-medium"
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-title-sm">refresh</span>
                      {submitting ? "Đang thử lại..." : "Thử gửi lại ngay"}
                    </button>}
                    <button
                      type="button"
                      onClick={() => setErrorState(null)}
                      className="px-3 py-1.5 rounded border border-error/40 bg-surface text-on-surface text-label-md hover:bg-surface-subtle"
                    >
                      Đóng thông báo
                    </button>
                    <span className="text-label-sm ml-auto">
                      Hoặc gọi nhanh: <strong className="font-mono">{contactInfo.hotline}</strong>
                    </span>
                  </div>
                </div>
              )}

              {isOffline && (
                <div
                  role="status"
                  aria-live="polite"
                  className="p-3.5 rounded-md bg-warning/15 border border-warning/50 text-on-surface text-body-sm flex items-start gap-2.5"
                >
                  <span className="material-symbols-outlined text-warning text-title-lg shrink-0 mt-0.5" aria-hidden="true">
                    wifi_off
                  </span>
                  <span>
                    Thiết bị của bạn đang tạm mất kết nối Internet. Bạn vẫn có thể điền sẵn thông tin — danh sách báo giá được giữ nguyên trên trình duyệt để gửi ngay khi có mạng trở lại.
                  </span>
                </div>
              )}

              {/* STEP 1 — NHÓM NHU CẦU (AUTO-SELECTED, CLICKABLE & ARROW-KEY NAVIGABLE) */}
              <div className="flex flex-col gap-2">
                <span id="interest-group-label" className="font-label text-label-md font-semibold text-on-surface">
                  1. Bạn đang cần tư vấn về nhóm nhu cầu nào?
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="interest-group-label"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                >
                  {INTEREST_OPTIONS.map((opt, idx) => {
                    const selected = interestType === opt.key;
                    return (
                      <button
                        key={opt.key}
                        ref={(el) => {
                          radioRefs.current[idx] = el;
                        }}
                        type="button"
                        role="radio"
                        tabIndex={selected ? 0 : -1}
                        aria-checked={selected}
                        onClick={() => handleManualInterestSelect(opt.key)}
                        onKeyDown={(e) => {
                          if (
                            e.key === "ArrowRight" ||
                            e.key === "ArrowDown" ||
                            e.key === "ArrowLeft" ||
                            e.key === "ArrowUp"
                          ) {
                            e.preventDefault();
                            const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
                            const nextIdx =
                              (idx + dir + INTEREST_OPTIONS.length) % INTEREST_OPTIONS.length;
                            handleManualInterestSelect(INTEREST_OPTIONS[nextIdx].key);
                            radioRefs.current[nextIdx]?.focus();
                          }
                        }}
                        className={`p-3 rounded-md border text-left flex items-start gap-2.5 transition-colors ${
                          opt.key === "UNSURE" ? "sm:col-span-2 " : ""
                        }${
                          selected
                            ? "border-primary bg-primary-container/60 ring-1 ring-primary"
                            : "border-outline bg-surface-canvas hover:border-outline-strong"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`material-symbols-outlined text-title-lg shrink-0 mt-0.5 ${
                            selected ? "text-primary" : "text-on-surface-muted"
                          }`}
                        >
                          {opt.icon}
                        </span>
                        <div className="min-w-0">
                          <span className="font-title text-title-sm text-on-surface block">
                            {isStem && opt.key==="CUSTOM_RD" ? stemTopic : opt.title}
                          </span>
                          <span className="text-label-sm text-on-surface-subtle block mt-0.5">
                            {isStem && opt.key==="CUSTOM_RD" ? "Chọn đề tài, thiết kế, lắp ráp và thử nghiệm" : opt.subtitle}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* STEP 2 — MINIMAL REQUIRED CONTACT FIELDS (ONLY NAME + PHONE REQUIRED) */}
              <div className="flex flex-col gap-3 pt-1">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md font-semibold text-on-surface">
                    2. Thông tin liên hệ của bạn
                  </span>
                  <span className="text-label-sm text-on-surface-muted">
                    Chỉ bắt buộc mục có dấu (*)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label htmlFor="lead-contact-name" className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface">
                      Họ và tên <span className="text-error" aria-hidden="true">*</span>
                    </span>
                    <input
                      id="lead-contact-name"
                      name="contactName"
                      required
                      aria-required="true"
                      autoComplete="name"
                      minLength={2}
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Nguyễn Văn A"
                      className="rounded border border-outline-strong px-3 py-2 text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </label>

                  <label htmlFor="lead-phone" className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface">
                      Số điện thoại <span className="text-error" aria-hidden="true">*</span>
                    </span>
                    <PhoneInput
                      id="lead-phone"
                      aria-required="true"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="09xx xxx xxx"
                      className="rounded border border-outline-strong px-3 py-2 text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label htmlFor="lead-organization" className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface-subtle">
                      Trường học / Đơn vị (không bắt buộc)
                    </span>
                    <input
                      id="lead-organization"
                      name="organization"
                      autoComplete="organization"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Trường THPT ... / Công ty ..."
                      className="rounded border border-outline px-3 py-2 text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </label>

                  <label htmlFor="lead-email" className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface-subtle">
                      Email nhận báo giá (không bắt buộc)
                    </span>
                    <input
                      id="lead-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ten@donvi.edu.vn"
                      className="rounded border border-outline px-3 py-2 text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </label>
                </div>
              </div>

              {/* STEP 3 — ADAPTIVE QUESTIONS BY NEED GROUP + BUDGET "CHƯA XÁC ĐỊNH" */}
              <div className="bg-surface-canvas border border-outline rounded-md p-4 flex flex-col gap-4">
                <span className="font-label text-label-md font-semibold text-on-surface">
                  3. {activeAdaptive.sectionTitle}
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label htmlFor="lead-adaptive-a" className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface-subtle">
                      {activeAdaptive.fieldALabel}
                    </span>
                    <select
                      id="lead-adaptive-a"
                      name="adaptiveFieldA"
                      value={adaptiveFieldA}
                      onChange={(e) => setAdaptiveFieldA(e.target.value)}
                      className="rounded border border-outline-strong bg-surface px-3 py-2 text-body-sm focus:border-primary focus:ring-1 focus:ring-primary"
                    >
                      {activeAdaptive.fieldAOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label htmlFor="lead-budget-range" className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface-subtle">
                      Dự kiến ngân sách
                    </span>
                    <select
                      id="lead-budget-range"
                      name="budgetRange"
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      className="rounded border border-outline-strong bg-surface px-3 py-2 text-body-sm focus:border-primary focus:ring-1 focus:ring-primary"
                    >
                      <option value="Chưa xác định">Chưa xác định</option>
                      <option value="Dưới 20 triệu VND">Dưới 20 triệu VND</option>
                      <option value="20 – 100 triệu VND">20 – 100 triệu VND</option>
                      <option value="100 – 300 triệu VND">100 – 300 triệu VND</option>
                      <option value="300 – 500 triệu VND">300 – 500 triệu VND</option>
                      <option value="Trên 500 triệu VND">Trên 500 triệu VND</option>
                    </select>
                  </label>
                </div>

                <label htmlFor="lead-adaptive-b" className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface-subtle">
                    {activeAdaptive.fieldBLabel}
                  </span>
                  {activeAdaptive.fieldBOptions ? (
                    <select
                      id="lead-adaptive-b"
                      name="adaptiveFieldB"
                      value={adaptiveFieldB}
                      onChange={(e) => setAdaptiveFieldB(e.target.value)}
                      className="rounded border border-outline-strong bg-surface px-3 py-2 text-body-sm focus:border-primary focus:ring-1 focus:ring-primary"
                    >
                      {activeAdaptive.fieldBOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id="lead-adaptive-b"
                      name="adaptiveFieldB"
                      value={adaptiveFieldB}
                      onChange={(e) => setAdaptiveFieldB(e.target.value)}
                      placeholder={activeAdaptive.fieldBPlaceholder}
                      className="rounded border border-outline-strong bg-surface px-3 py-2 text-body-sm focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  )}
                </label>

                <label htmlFor="lead-message" className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface-subtle">
                    {activeAdaptive.noteLabel}
                  </span>
                  <textarea
                    id="lead-message"
                    name="message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={activeAdaptive.notePlaceholder}
                    className="rounded border border-outline-strong bg-surface px-3 py-2 text-body-sm focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>
              </div>

              {/* STEP 4 — XEM LẠI TOÀN BỘ YÊU CẦU TRƯỚC KHI GỬI */}
              <div
                id="xem-lai-yeu-cau"
                className="rounded-md border border-primary/35 bg-primary-container/25 p-4 flex flex-col gap-3 text-body-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-primary/20 pb-2.5">
                  <div className="flex items-center gap-1.5 font-title text-title-sm text-on-surface">
                    <span
                      aria-hidden="true"
                      className="material-symbols-outlined text-primary text-title-md"
                    >
                      fact_check
                    </span>
                    <span>4. Xem lại toàn bộ yêu cầu trước khi gửi</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowReviewModal(true)}
                    className="text-label-md text-primary font-semibold underline hover:text-primary-deep"
                  >
                    Mở bảng xem lại chi tiết
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-label-md">
                  <div className="p-2.5 rounded bg-surface border border-outline">
                    <span className="text-on-surface-muted block">Người liên hệ &amp; SĐT</span>
                    <strong className="text-on-surface">
                      {contactName.trim() || "Chưa nhập họ tên"} ·{" "}
                      <span className="font-mono">{phone.trim() || "Chưa nhập SĐT"}</span>
                    </strong>
                    {(organization.trim() || email.trim()) && (
                      <span className="text-on-surface-subtle block mt-0.5 truncate">
                        {[organization.trim(), email.trim()].filter(Boolean).join(" · ")}
                      </span>
                    )}
                  </div>

                  <div className="p-2.5 rounded bg-surface border border-outline">
                    <span className="text-on-surface-muted block">Nhóm nhu cầu &amp; Ngân sách</span>
                    <strong className="text-on-surface">{activeInterestMeta.title}</strong>
                    <span className="text-on-surface-subtle block mt-0.5">
                      Ngân sách: {budgetRange}
                    </span>
                  </div>
                </div>

                {items.length > 0 ? (
                  <div className="p-3 rounded bg-surface border border-outline flex flex-col gap-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-label-md">
                      <strong className="text-on-surface">
                        Danh sách thiết bị đính kèm ({items.length} mã · tổng {totalCount} đơn vị):
                      </strong>
                      <a
                        href="#danh-sach-bao-gia"
                        className="text-primary font-medium hover:underline"
                      >
                        Sửa số lượng / ghi chú →
                      </a>
                    </div>
                    <ul className="divide-y divide-outline text-label-md">
                      {items.map((it) => (
                        <li key={it.sku} className="py-1.5 flex flex-col gap-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-on-surface font-medium">
                              <span className="font-mono text-primary">{it.sku}</span> · {it.name}
                            </span>
                            <span className="font-mono font-semibold text-on-surface shrink-0">
                              × {it.qty}
                            </span>
                          </div>
                          {it.note && (
                            <span className="text-label-sm text-on-surface-subtle italic">
                              Ghi chú: {it.note}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="text-label-md text-on-surface-subtle">
                    <strong>Thiết bị đính kèm:</strong> Chưa chọn mã cụ thể (gửi yêu cầu tư vấn chung theo nhóm nhu cầu ở trên).
                  </p>
                )}

                {(buildContextSummary() || message.trim()) && (
                  <div className="p-2.5 rounded bg-surface border border-outline text-label-md text-on-surface-subtle">
                    <strong className="text-on-surface">Chi tiết &amp; ghi chú bổ sung:</strong>{" "}
                    {[buildContextSummary(), message.trim()].filter(Boolean).join(" · ")}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-3 pt-1">
                {/* TRANSPARENT DATA USAGE DISCLOSURE RIGHT ON THE FORM */}
                <div className="p-3.5 rounded-md bg-surface-canvas border border-outline flex flex-col gap-1.5 text-label-md text-on-surface-subtle">
                  <div className="flex items-center gap-1.5 text-on-surface font-semibold">
                    <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-sm">
                      lock
                    </span>
                    <span>Thông tin sử dụng dữ liệu bạn gửi qua biểu mẫu</span>
                  </div>
                  <p>
                    Họ tên, số điện thoại, email và nội dung yêu cầu của bạn chỉ được dùng để kỹ sư/tư vấn viên SM-LAB liên hệ xác nhận nhu cầu, gửi báo giá, chuyển tài liệu kỹ thuật hoặc hỗ trợ bảo hành theo đúng đề nghị.
                  </p>
                  <p className="text-on-surface-muted">
                    Dữ liệu lưu nội bộ theo phân quyền phụ trách, <strong>tuyệt đối không bán hoặc chia sẻ cho bên thứ ba phục vụ quảng cáo</strong>. Bạn có thể yêu cầu kiểm tra, sửa hoặc xóa bất kỳ lúc nào qua mã yêu cầu (<span className="font-mono">LD-YYYY-XXX</span>).
                  </p>
                  <Link href="/chinh-sach-du-lieu" className="underline text-primary font-medium w-fit">
                    Xem chi tiết Chính sách bảo mật &amp; sử dụng dữ liệu →
                  </Link>
                </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="py-3.5 px-6 rounded bg-primary text-on-primary hover:bg-primary-deep disabled:opacity-60 font-label text-label-lg font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    {submitting ? (
                      <>
                        <span className="material-symbols-outlined text-title-md animate-spin" aria-hidden="true">
                          progress_activity
                        </span>
                        Đang gửi yêu cầu...
                      </>
                    ) : (
                      <>
                        <span>{process.env.NEXT_PUBLIC_DEMO_READONLY === "1" ? "Xem trước yêu cầu" : submitButtonLabel}</span>
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">send</span>
                      </>
                    )}
                  </button>

                {showReviewModal && (
                  <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="review-modal-title"
                    className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-4"
                  >
                    <div className="bg-surface border border-outline rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 flex flex-col gap-4 shadow-xl">
                      <div className="flex items-center justify-between border-b border-outline pb-3">
                        <h3 id="review-modal-title" className="font-headline text-headline-sm text-on-surface">
                          Kiểm tra toàn bộ yêu cầu trước khi gửi
                        </h3>
                        <button
                          type="button"
                          onClick={() => setShowReviewModal(false)}
                          aria-label="Đóng bảng xem lại"
                          className="px-2.5 py-1 rounded border border-outline text-label-md text-on-surface-subtle hover:text-on-surface"
                        >
                          Đóng ✕
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm">
                        <div className="p-3 rounded bg-surface-canvas border border-outline">
                          <span className="text-label-sm text-on-surface-muted block">Họ tên &amp; Điện thoại</span>
                          <strong className="text-on-surface">
                            {contactName.trim() || "(Chưa nhập họ tên)"}
                          </strong>
                          <span className="font-mono text-primary block mt-0.5">
                            {phone.trim() || "(Chưa nhập số điện thoại)"}
                          </span>
                        </div>
                        <div className="p-3 rounded bg-surface-canvas border border-outline">
                          <span className="text-label-sm text-on-surface-muted block">Đơn vị &amp; Email</span>
                          <strong className="text-on-surface">
                            {organization.trim() || "Chưa cung cấp đơn vị"}
                          </strong>
                          <span className="text-on-surface-subtle block mt-0.5">
                            {email.trim() || "Chưa cung cấp email"}
                          </span>
                        </div>
                        <div className="p-3 rounded bg-surface-canvas border border-outline">
                          <span className="text-label-sm text-on-surface-muted block">Nhóm nhu cầu</span>
                          <strong className="text-on-surface">{activeInterestMeta.title}</strong>
                        </div>
                        <div className="p-3 rounded bg-surface-canvas border border-outline">
                          <span className="text-label-sm text-on-surface-muted block">Dự kiến ngân sách</span>
                          <strong className="text-on-surface">{budgetRange}</strong>
                        </div>
                      </div>

                      {(buildContextSummary() || message.trim()) && (
                        <div className="p-3 rounded bg-surface-canvas border border-outline text-body-sm">
                          <strong className="text-on-surface block mb-1">Thông tin gợi ý &amp; Ghi chú chung:</strong>
                          <p className="text-on-surface-subtle whitespace-pre-line">
                            {[buildContextSummary(), message.trim()].filter(Boolean).join("\n")}
                          </p>
                        </div>
                      )}

                      <div className="p-3.5 rounded bg-surface-canvas border border-outline flex flex-col gap-2 text-body-sm">
                        <strong className="text-on-surface">
                          Danh sách thiết bị yêu cầu báo giá ({items.length} mã · {totalCount} đơn vị):
                        </strong>
                        {items.length === 0 ? (
                          <p className="text-on-surface-subtle">
                            Chưa đính kèm mã thiết bị cụ thể (tư vấn theo nhu cầu).
                          </p>
                        ) : (
                          <div className="divide-y divide-outline">
                            {items.map((it) => (
                              <div key={it.sku} className="py-2 flex flex-col gap-0.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-medium text-on-surface">
                                    <span className="font-mono text-primary">{it.sku}</span> — {it.name}
                                  </span>
                                  <span className="font-mono font-semibold text-on-surface">
                                    SL: {it.qty}
                                  </span>
                                </div>
                                <span className="text-label-md text-on-surface-subtle">
                                  Ghi chú riêng: {it.note ? it.note : "Không có"}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="pt-2 border-t border-outline flex flex-wrap items-center justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => setShowReviewModal(false)}
                          className="px-4 py-2.5 rounded border border-outline-strong bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md font-medium"
                        >
                          Quay lại chỉnh sửa
                        </button>
                        {process.env.NEXT_PUBLIC_DEMO_READONLY === "1" ? <p>Bản demo chưa gửi dữ liệu.</p> : <button
                          type="button"
                          disabled={submitting}
                          onClick={() => {
                            setShowReviewModal(false);
                            if (formRef.current && !formRef.current.reportValidity()) {
                              return;
                            }
                            void submitRequest();
                          }}
                          className="px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-deep disabled:opacity-60 font-label text-label-lg font-semibold inline-flex items-center gap-1.5"
                        >
                          <span>Xác nhận &amp; {submitButtonLabel}</span>
                          <span aria-hidden="true" className="material-symbols-outlined text-title-sm">
                            send
                          </span>
                        </button>}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-label-md text-on-surface-muted">
                  <span>
                    Dự kiến cho nhóm này: <strong className="text-on-surface">{activeInterestMeta.slaNote}</strong>
                  </span>
                  <Link href="/bao-hanh" className="underline text-primary">
                    Chính sách bảo hành thiết bị
                  </Link>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* RIGHT COLUMN — QUOTE CART, NEXT STEPS SLA & OFFICIAL CONTACT */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Quote Cart Box */}
          <div
            id="danh-sach-bao-gia"
            className="scroll-mt-24 bg-surface border border-outline rounded-lg p-6 flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline pb-3">
              <div>
                <h2 className="font-title text-title-md text-on-surface">
                  Danh sách thiết bị cần báo giá ({items.length})
                </h2>
                <span className="text-label-sm text-on-surface-muted">
                  Tự động lưu trên trình duyệt · Nhập trực tiếp số lượng &amp; ghi chú từng mã
                </span>
              </div>
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-label-md text-error hover:underline"
                >
                  Xóa hết
                </button>
              )}
            </div>

            {items.length === 0 ? (
              <div className="flex flex-col gap-3">
                <p className="text-body-sm text-on-surface-muted">
                  Bạn chưa chọn sẵn mã thiết bị nào — hoàn toàn có thể gửi yêu cầu tư vấn ngay ở biểu mẫu bên trái, hoặc chọn sản phẩm cụ thể từ Danh mục.
                </p>
                <Link
                  href="/san-pham"
                  className="w-fit inline-flex items-center gap-1.5 text-label-md text-primary font-medium hover:underline"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-title-sm">category</span>
                  Chọn thiết bị từ Danh mục Sản phẩm →
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {items.map((item) => (
                  <div
                    key={item.sku}
                    className="flex flex-wrap items-center justify-between gap-3 p-3 rounded bg-surface-canvas border border-outline"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-mono-sm text-primary">{item.sku}</p>
                      <p className="text-body-sm font-medium text-on-surface truncate">
                        {item.name}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 max-md:[&>*]:min-h-11 max-md:[&>button]:min-w-11">
                      <button
                        type="button"
                        aria-label={`Giảm số lượng ${item.name}`}
                        onClick={() => updateQty(item.sku, item.qty - 1)}
                        className="w-7 h-7 rounded border border-outline bg-surface hover:bg-surface-subtle"
                      >
                        -
                      </button>
                      <QuoteItemQtyInput
                        sku={item.sku}
                        name={item.name}
                        qty={item.qty}
                        onUpdateQty={updateQty}
                      />
                      <button
                        type="button"
                        aria-label={`Tăng số lượng ${item.name}`}
                        onClick={() => updateQty(item.sku, item.qty + 1)}
                        className="w-7 h-7 rounded border border-outline bg-surface hover:bg-surface-subtle"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.sku)}
                        className="ml-1 text-on-surface-muted hover:text-error"
                        aria-label={`Xóa ${item.name} khỏi danh sách báo giá`}
                      >
                        <span aria-hidden="true" className="material-symbols-outlined text-title-md">delete</span>
                      </button>
                    </div>
                    <label htmlFor={`quote-note-${item.sku}`} className="w-full flex flex-col gap-1">
                      <span className="text-label-sm text-on-surface-muted">
                        Ghi chú riêng cho mã <span className="font-mono">{item.sku}</span> (không bắt buộc):
                      </span>
                      <input
                        id={`quote-note-${item.sku}`}
                        maxLength={500}
                        value={item.note || ""}
                        onChange={(e) => updateNote(item.sku, e.target.value)}
                        placeholder="Ví dụ: Kèm nguồn 12V, dây cáp dài 2m, giao trước tháng 9..."
                        aria-label={`Ghi chú ${item.name}`}
                        className="w-full rounded border border-outline bg-surface px-2.5 py-1.5 text-body-sm focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </label>
                  </div>
                ))}

                <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-label-md">
                  <Link
                    href="/san-pham"
                    className="inline-flex items-center gap-1 text-primary font-medium hover:underline"
                  >
                    + Chọn thêm sản phẩm khác
                  </Link>
                  <span className="text-on-surface-muted">
                    Tổng cộng: <strong className="font-mono text-on-surface">{totalCount}</strong> đơn vị
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* CLEAR NEXT STEPS & REALISTIC RESPONSE SLA */}
          <div className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-3 text-body-sm">
            <div className="flex items-center gap-2 border-b border-outline pb-2.5">
              <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-lg">
                schedule
              </span>
              <h3 className="font-title text-title-sm text-on-surface">
                Bước tiếp theo và thời gian phản hồi
              </h3>
            </div>

            <div className="flex flex-col gap-2.5 text-on-surface-subtle">
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-primary-container text-primary font-mono text-mono-sm font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <p>
                  <strong className="text-on-surface">Gọi xác nhận trong 1 ngày làm việc:</strong>{" "}
                  Thời gian phản hồi được tính từ 08:00 đến 17:30, thứ Hai đến thứ Bảy, trừ ngày lễ. Yêu cầu gửi sau 17:30 được tính từ 08:00 ngày làm việc tiếp theo.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-primary-container text-primary font-mono text-mono-sm font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <p>
                  <strong className="text-on-surface">Gửi báo giá / đề xuất kỹ thuật:</strong>{" "}
                  <strong>1 – 2 ngày làm việc</strong> với thiết bị sẵn có;{" "}
                  <strong>2 – 5 ngày làm việc</strong> với phòng Lab STEM, gia công In 3D theo file hoặc thiết kế R&amp;D riêng.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-primary-container text-primary font-mono text-mono-sm font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <p>
                  <strong className="text-on-surface">Chốt cấu hình &amp; triển khai:</strong>{" "}
                  Thống nhất danh mục, tiến độ giao hàng / lắp đặt – tập huấn và hồ sơ hợp đồng, hóa đơn.
                </p>
              </div>
            </div>
          </div>

          {/* Official Contact Info */}
          <div className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-2.5 text-body-sm text-on-surface-subtle">
            <div className="flex items-center justify-between border-b border-outline pb-2.5">
              <h3 className="font-title text-title-sm text-on-surface">
                Thông tin liên hệ chính thức
              </h3>
              <span className="px-2 py-0.5 rounded bg-primary-container text-primary text-label-sm font-medium">
                smlabvn.com
              </span>
            </div>
            <p>
              <strong className="text-on-surface">Đơn vị:</strong> {contactInfo.companyName}
            </p>
            <p>
              <strong className="text-on-surface">Văn phòng giao dịch:</strong>{" "}
              {contactInfo.officeAddress}
            </p>
            <p>
              <strong className="text-on-surface">Xưởng kỹ thuật &amp; In 3D:</strong>{" "}
              {contactInfo.workshopAddress}
            </p>
            <p>
              <strong className="text-on-surface">Điện thoại / Hotline:</strong>{" "}
              <a href={`tel:${contactInfo.hotline.replace(/[^\d+]/g, "")}`} className="font-mono text-primary font-medium hover:underline">
                {contactInfo.hotline}
              </a>
            </p>
            <p>
              <strong className="text-on-surface">Email báo giá:</strong> {contactInfo.email} ·{" "}
              <strong className="text-on-surface">Kỹ thuật:</strong> {contactInfo.supportEmail}
            </p>
            <p>
              <strong className="text-on-surface">Giờ làm việc:</strong> {contactInfo.workingHours}
            </p>
            <div className="border-t border-outline pt-3 mt-1 flex flex-col gap-3">
              <ContactMap label="Văn phòng giao dịch" address={contactInfo.officeAddress} query={process.env.NEXT_PUBLIC_MAP_OFFICE_QUERY} />
              <ContactMap label="Xưởng kỹ thuật" address={contactInfo.workshopAddress} query={process.env.NEXT_PUBLIC_MAP_WORKSHOP_QUERY} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
