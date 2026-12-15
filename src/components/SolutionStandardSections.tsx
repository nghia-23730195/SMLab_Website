import React from "react";
import Link from "next/link";
import type { SolutionDetailBlueprint } from "@/lib/solution-details";

export function SolutionStandardSections({
  blueprint,
  solutionTitle,
}: {
  blueprint: SolutionDetailBlueprint;
  solutionTitle: string;
}) {
  return (
    <div className="flex flex-col gap-10">
      {/* 1. VẤN ĐỀ KHÁCH HÀNG THƯỜNG GẶP */}
      <section className="bg-surface border border-outline rounded-lg p-6 lg:p-8 flex flex-col gap-5">
        <div className="border-b border-outline pb-4">
          <span className="font-label text-label-md text-primary-tech">
            Bối cảnh thực tế
          </span>
          <h2 className="font-headline text-headline-md text-on-surface mt-1">
            Vấn đề khách hàng thường gặp trước khi triển khai
          </h2>
          <p className="text-body-sm text-on-surface-subtle mt-1">
            Những điểm nghẽn phổ biến mà giải pháp <strong>{solutionTitle}</strong> được thiết kế để khắc phục triệt để:
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {blueprint.customerProblems.map((prob, idx) => (
            <div
              key={prob.title}
              className="p-5 rounded-md bg-surface-canvas border border-outline flex flex-col gap-2"
            >
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-warning/20 text-on-surface font-mono text-mono-sm font-semibold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="text-label-sm font-semibold text-on-surface-muted">
                  Vấn đề thường gặp
                </span>
              </div>
              <h3 className="font-title text-title-md text-on-surface">{prob.title}</h3>
              <p className="text-body-sm text-on-surface-subtle">{prob.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. PHẠM VI CÔNG VIỆC & KẾT QUẢ BÀN GIAO */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        <div className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2.5 border-b border-outline pb-3">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-primary text-headline-sm"
            >
              engineering
            </span>
            <div>
              <span className="font-label text-label-sm text-primary-tech block">
                Phân định trách nhiệm
              </span>
              <h2 className="font-headline text-headline-sm text-on-surface">
                Phạm vi công việc SM-LAB thực hiện
              </h2>
            </div>
          </div>

          <ul className="flex flex-col gap-2.5 text-body-sm text-on-surface-subtle">
            {blueprint.scopeOfWork.map((work) => (
              <li
                key={work}
                className="flex items-start gap-2.5 p-3 rounded bg-surface-canvas border border-outline"
              >
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-primary text-title-sm shrink-0 mt-0.5"
                >
                  arrow_right_alt
                </span>
                <span>{work}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2.5 border-b border-outline pb-3">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-success text-headline-sm"
            >
              inventory_2
            </span>
            <div>
              <span className="font-label text-label-sm text-primary-tech block">
                Đầu ra nghiệm thu
              </span>
              <h2 className="font-headline text-headline-sm text-on-surface">
                Kết quả bàn giao cụ thể cho đơn vị
              </h2>
            </div>
          </div>

          <ul className="flex flex-col gap-2.5 text-body-sm text-on-surface-subtle">
            {blueprint.deliverables.map((deliv) => (
              <li
                key={deliv}
                className="flex items-start gap-2.5 p-3 rounded bg-surface-canvas border border-outline"
              >
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-success text-title-sm shrink-0 mt-0.5"
                >
                  check_circle
                </span>
                <span>{deliv}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. HẠNG MỤC BAO GỒM & CHI PHÍ PHÁT SINH CÓ THỂ CÓ */}
      <section className="bg-surface border border-outline rounded-lg p-6 lg:p-8 flex flex-col gap-6">
        <div className="border-b border-outline pb-4">
          <span className="font-label text-label-md text-primary-tech">
            Minh bạch dự toán &amp; phạm vi giá
          </span>
          <h2 className="font-headline text-headline-md text-on-surface mt-1">
            Hạng mục đã bao gồm và các chi phí phát sinh có thể có
          </h2>
          <p className="text-body-sm text-on-surface-subtle mt-1">
            Mọi khoản ngoài gói tiêu chuẩn đều được trao đổi rõ và xác nhận bằng văn bản trước khi triển khai — tuyệt đối không phát sinh chi phí ẩn.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Included Items */}
          <div className="lg:col-span-6 p-5 rounded-md bg-surface-canvas border border-success/40 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-success/15 text-success font-label text-label-sm font-semibold">
                ĐÃ BAO GỒM TRONG GÓI TIÊU CHUẨN
              </span>
            </div>
            <ul className="flex flex-col gap-2.5 text-body-sm text-on-surface-subtle">
              {blueprint.includedItems.map((inc) => (
                <li key={inc} className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-success text-title-sm shrink-0 mt-0.5"
                  >
                    check_circle
                  </span>
                  <span>{inc}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Potential Extra Costs */}
          <div className="lg:col-span-6 p-5 rounded-md bg-surface-canvas border border-outline flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-warning/20 text-on-surface font-label text-label-sm font-semibold">
                CHI PHÍ PHÁT SINH CÓ THỂ CÓ (TÙY HIỆN TRẠNG / TÙY CHỌN)
              </span>
            </div>
            <div className="flex flex-col gap-2.5 text-body-sm">
              {blueprint.potentialExtraCosts.map((extra) => (
                <div
                  key={extra.item}
                  className="p-3 rounded bg-surface border border-outline flex flex-col gap-1"
                >
                  <div className="flex items-start gap-2 text-on-surface font-semibold">
                    <span
                      aria-hidden="true"
                      className="material-symbols-outlined text-warning text-title-sm shrink-0 mt-0.5"
                    >
                      info
                    </span>
                    <span>{extra.item}</span>
                  </div>
                  <p className="text-on-surface-subtle pl-6">{extra.condition}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. QUY TRÌNH KHẢO SÁT → ĐỀ XUẤT → TRIỂN KHAI → BÀN GIAO */}
      <section className="bg-surface border border-outline rounded-lg p-6 lg:p-8 flex flex-col gap-6">
        <div className="border-b border-outline pb-4">
          <span className="font-label text-label-md text-primary-tech">
            Lộ trình thực hiện chuẩn hóa
          </span>
          <h2 className="font-headline text-headline-md text-on-surface mt-1">
            Quy trình 4 bước: khảo sát → đề xuất → triển khai → bàn giao
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {blueprint.workflowSteps.map((step) => (
            <div
              key={step.stepNumber}
              className="p-5 rounded-md bg-surface-canvas border border-outline flex flex-col justify-between gap-3"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-primary text-on-primary font-mono text-mono-sm font-semibold">
                    {step.stepNumber} · {step.phase.toUpperCase()}
                  </span>
                  <span className="text-label-sm text-primary font-semibold">
                    {step.duration}
                  </span>
                </div>
                <p className="text-body-sm text-on-surface">{step.workDetail}</p>
              </div>

              <div className="pt-2.5 border-t border-outline flex flex-col gap-1.5 text-label-md">
                <p className="text-on-surface-subtle">
                  <strong className="text-on-surface">Phối hợp khách hàng:</strong>{" "}
                  {step.customerInput}
                </p>
                <p className="text-primary font-medium">
                  <strong>Đầu ra bước {step.stepNumber}:</strong> {step.stepOutput}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. CÂU HỎI THƯỜNG GẶP VỀ NGÂN SÁCH, TIẾN ĐỘ & HỖ TRỢ */}
      <section className="bg-surface border border-outline rounded-lg p-6 lg:p-8 flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-outline pb-4">
          <div>
            <span className="font-label text-label-md text-primary-tech">
              Giải đáp trước khi quyết định
            </span>
            <h2 className="font-headline text-headline-md text-on-surface mt-1">
              Câu hỏi thường gặp về ngân sách, tiến độ và hỗ trợ sau bàn giao
            </h2>
          </div>
          <Link
            href="/bao-hanh"
            className="text-label-md text-primary font-semibold hover:underline whitespace-nowrap"
          >
            Xem thêm Chính sách bảo hành →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {blueprint.faqs.map((faq, idx) => (
            <details
              key={faq.question}
              open={idx < 2}
              className="p-4 rounded-md bg-surface-canvas border border-outline group"
            >
              <summary className="cursor-pointer font-title text-title-sm text-on-surface flex items-start gap-2">
                <span className="px-2 py-0.5 rounded bg-primary-container text-primary font-label text-label-sm font-semibold shrink-0 mt-0.5">
                  {faq.topic}
                </span>
                <span>{faq.question}</span>
              </summary>
              <p className="mt-3 text-body-sm text-on-surface-subtle leading-relaxed">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
