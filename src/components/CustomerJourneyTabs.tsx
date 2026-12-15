"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CUSTOMER_JOURNEYS,
  groupInSentence, UNSURE_JOURNEY_CTA,
  type CustomerSegmentSlug,
} from "@/lib/customer-journeys";

export function CustomerJourneyTabs({
  initialSegment = "truong-hoc",
}: {
  initialSegment?: CustomerSegmentSlug;
}) {
  const [activeSlug, setActiveSlug] = useState<CustomerSegmentSlug>(initialSegment);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nhom = params.get("nhom");
    if (
      nhom === "truong-hoc" ||
      nhom === "doanh-nghiep" ||
      nhom === "khach-dat-gia-cong"
    ) {
      setActiveSlug(nhom);
    }
  }, []);

  const active =
    CUSTOMER_JOURNEYS.find((j) => j.slug === activeSlug) || CUSTOMER_JOURNEYS[0];

  return (
    <section
      id="hanh-trinh-khach-hang"
      className="scroll-mt-24 bg-surface border border-outline rounded-lg overflow-hidden"
    >
      {/* Header & Segment Tabs + "Nhờ tư vấn chọn giải pháp" */}
      <div className="p-6 lg:px-8 border-b border-outline bg-surface-canvas flex flex-col gap-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="font-label text-label-md text-primary-tech">
              Lộ trình theo nhóm khách hàng
            </span>
            <h2 className="font-headline text-headline-md text-on-surface mt-1">
              Chọn nhóm khách hàng để xem giải pháp và dự án
            </h2>
            <p className="text-body-sm text-on-surface-subtle mt-1">
              Mỗi nhóm khách hàng có quy trình thẩm định, yêu cầu kỹ thuật và gói bàn giao khác nhau.
            </p>
          </div>

        </div>

        {/* 3 Segment Switcher Buttons */}
        <div
          role="tablist"
          aria-label="Nhóm khách hàng"
          className="grid grid-cols-1 md:grid-cols-3 gap-3"
        >
          {CUSTOMER_JOURNEYS.map((j) => {
            const selected = j.slug === active.slug;
            return (
              <button
                key={j.slug}
                type="button"
                role="tab"
                id={`tab-${j.slug}`}
                aria-selected={selected}
                aria-controls={`panel-${j.slug}`}
                onClick={() => {
                  setActiveSlug(j.slug);
                  const url = new URL(window.location.href);
                  url.searchParams.set("nhom", j.slug);
                  window.history.replaceState(null, "", url);
                }}
                className={`p-4 rounded-md border text-left flex items-start gap-3 transition-colors ${
                  selected
                    ? "border-primary bg-primary text-on-primary shadow-sm"
                    : "border-outline bg-surface text-on-surface hover:border-primary"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`material-symbols-outlined text-headline-sm shrink-0 mt-0.5 ${
                    selected ? "text-on-primary" : "text-primary"
                  }`}
                >
                  {j.icon}
                </span>
                <div className="min-w-0">
                  <span
                    className={`font-mono text-mono-sm block ${
                      selected ? "text-primary-container" : "text-on-surface-muted"
                    }`}
                  >
                    NHÓM {j.order}
                  </span>
                  <span className="font-title text-title-md block">{j.shortLabel}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Segment Panel */}
      <div
        role="tabpanel"
        id={`panel-${active.slug}`}
        aria-labelledby={`tab-${active.slug}`}
        className="p-6 lg:p-8 flex flex-col gap-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-outline pb-5">
          <div className="flex flex-col gap-1.5 max-w-3xl">
            <h3 className="font-headline text-headline-sm text-on-surface">
              {active.title}
            </h3>
            <p className="text-body-md text-on-surface-subtle">{active.summary}</p>
            <p className="text-label-md text-primary-tech pt-0.5">
              <strong>Dành cho:</strong> {active.whoFor}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href={`/lien-he?nhu-cau=${active.contactInterest}&muc=${encodeURIComponent(active.contactSource)}`}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-lg font-semibold transition-colors"
            >
              {active.contactCtaLabel}
              <span aria-hidden="true" className="material-symbols-outlined text-title-md">
                arrow_forward
              </span>
            </Link>
            <Link
              href={`/giai-phap/${active.slug}`}
              className="inline-flex items-center gap-1 px-4 py-2.5 rounded border border-outline-strong bg-surface-canvas text-on-surface hover:border-primary hover:text-primary font-label text-label-md font-medium transition-colors"
            >
              Mở trang riêng cho {groupInSentence(active)}
            </Link>
          </div>
        </div>

        {/* Solutions + Proof Case Study Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Tailored Solutions for this Segment */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            <h4 className="font-title text-title-md text-on-surface">
              Giải pháp và hạng mục đề xuất cho {groupInSentence(active)}
            </h4>
            <div className="flex flex-col gap-3">
              {active.solutions.map((sol) => (
                <div
                  key={sol.code}
                  className="p-4 rounded-md bg-surface-canvas border border-outline flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-title-sm text-on-surface">
                      {sol.title}
                    </span>
                    <span className="font-mono text-mono-sm text-primary shrink-0">
                      {sol.code}
                    </span>
                  </div>
                  <p className="text-body-sm text-on-surface-subtle">{sol.desc}</p>
                  <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-label-md">
                    <span className="text-on-surface font-medium">
                      Bàn giao: <span className="text-on-surface-subtle font-normal">{sol.deliverableHighlight}</span>
                    </span>
                    <Link href={sol.href} className="text-primary font-semibold hover:underline">
                      {sol.linkLabel}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Verified Proof Project + Pain Points Addressed */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="p-5 rounded-md bg-primary-container/40 border border-primary/25 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-label text-label-md font-semibold text-primary">
                  <span aria-hidden="true" className="material-symbols-outlined text-title-md">
                    verified
                  </span>
                  DỰ ÁN MINH CHỨNG TIÊU BIỂU
                </span>
                <span className="text-label-sm px-2 py-0.5 rounded bg-surface border border-outline text-on-surface-muted">
                  {active.proofPreview.segment}
                </span>
              </div>

              <h4 className="font-title text-title-md text-on-surface">
                {active.proofPreview.title}
              </h4>

              <div className="flex flex-col gap-2 text-body-sm">
                <p className="text-on-surface-subtle">
                  <strong className="text-on-surface">1. Nhu cầu:</strong> {active.proofPreview.need}
                </p>
                <p className="text-on-surface-subtle">
                  <strong className="text-primary">2. Giải pháp:</strong> {active.proofPreview.solution}
                </p>
                <p className="text-on-surface">
                  <strong>3. Kết quả:</strong> {active.proofPreview.result}
                </p>
              </div>

              <div className="pt-2 border-t border-primary/20 flex flex-wrap items-center justify-between gap-2 text-label-md">
                <Link
                  href={`/bai-viet/${active.proofPreview.caseSlug}`}
                  className="text-primary font-semibold hover:underline"
                >
                  Đọc đầy đủ hồ sơ dự án →
                </Link>
                <Link
                  href={`/lien-he?nhu-cau=${active.contactInterest}&muc=${encodeURIComponent(active.contactSource)}`}
                  className="text-on-primary-container font-medium underline"
                >
                  Áp dụng mô hình tương tự
                </Link>
              </div>
            </div>

            {/* Unsure Fallback Box */}
            <div className="p-4 rounded-md bg-surface-canvas border border-outline flex flex-col gap-2 text-body-sm">
              <p className="font-title text-title-sm text-on-surface">
                Nhu cầu của bạn giao thoa giữa nhiều nhóm?
              </p>
              <p className="text-on-surface-subtle">
                Ví dụ: vừa cần thiết bị giảng dạy vừa cần đặt gia công vỏ in 3D hoặc mạch đo riêng — bạn không cần tự phân loại trước.
              </p>
              <Link
                href={UNSURE_JOURNEY_CTA.href}
                className="w-fit inline-flex items-center gap-1.5 text-primary font-label text-label-md font-semibold hover:underline pt-0.5"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-title-sm">
                  support_agent
                </span>
                {UNSURE_JOURNEY_CTA.buttonText} →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
