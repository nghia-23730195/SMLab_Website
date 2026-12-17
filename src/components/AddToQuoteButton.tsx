"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuoteCart } from "./QuoteCartContext";
import { CatalogReturnLink } from "./CatalogReturnLink";

export function AddToQuoteButton({
  sku,
  name,
  category,
  unit = "Bộ",
}: {
  sku: string;
  name: string;
  category: string;
  unit?: string;
}) {
  const { items, totalCount, addItem } = useQuoteCart();
  const router = useRouter();

  const [qty, setQty] = useState(1);
  const [qtyDraft, setQtyDraft] = useState("1");
  const [itemNote, setItemNote] = useState("");
  const [justAdded, setJustAdded] = useState(false);

  const existingInCart = items.find((i) => i.sku === sku);

  const commitQty = (nextNum: number) => {
    const clamped = Math.min(10000, Math.max(1, Math.floor(nextNum) || 1));
    setQty(clamped);
    setQtyDraft(String(clamped));
    return clamped;
  };

  const resolveCurrentQty = (): number => {
    const parsed = parseInt(qtyDraft, 10);
    return commitQty(Number.isFinite(parsed) && parsed >= 1 ? parsed : qty);
  };

  return (
    <div className="flex flex-col gap-3.5">
      {/* Direct Quantity Input + Presets */}
      <div className="flex flex-wrap items-center gap-3">
        <label
          htmlFor={`detail-qty-${sku}`}
          className="font-label text-label-md text-on-surface-subtle"
        >
          Số lượng dự kiến ({unit}):
        </label>
        <div className="inline-flex items-center max-md:gap-2 max-md:[&>button]:min-w-11 max-md:[&>*]:min-h-11 rounded border border-outline-strong bg-surface">
          <button
            type="button"
            onClick={() => commitQty(qty - 1)}
            aria-label="Giảm số lượng"
            className="w-8 h-8 flex items-center justify-center text-on-surface hover:bg-surface-subtle"
          >
            -
          </button>
          <input
            id={`detail-qty-${sku}`}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={qtyDraft}
            onChange={(e) => {
              const digitsOnly = e.target.value.replace(/[^0-9]/g, "");
              setQtyDraft(digitsOnly);
              const n = parseInt(digitsOnly, 10);
              if (Number.isFinite(n) && n >= 1) {
                setQty(Math.min(10000, n));
              }
            }}
            onBlur={() => {
              const n = parseInt(qtyDraft, 10);
              commitQty(Number.isFinite(n) && n >= 1 ? n : 1);
            }}
            aria-label="Số lượng dự kiến"
            className="w-16 h-8 text-center border-x border-y-0 border-outline font-mono text-mono-md tabular-nums focus:ring-1 focus:ring-primary"
          />
          <button
            type="button"
            onClick={() => commitQty(qty + 1)}
            aria-label="Tăng số lượng"
            className="w-8 h-8 flex items-center justify-center text-on-surface hover:bg-surface-subtle"
          >
            +
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-label-sm">
          {[5, 15, 30].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => commitQty(preset)}
              className={`max-md:min-h-11 max-md:min-w-11 px-2 py-1 rounded border font-mono ${
                qty === preset && qtyDraft === String(preset)
                  ? "border-primary bg-primary-container text-primary font-semibold"
                  : "border-outline bg-surface-canvas text-on-surface-muted hover:border-primary"
              }`}
            >
              {preset} {unit.toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Optional Per-Product Note Before Adding */}
      <label htmlFor={`detail-note-${sku}`} className="flex flex-col gap-1">
        <span className="font-label text-label-sm text-on-surface-muted">
          Ghi chú riêng cho sản phẩm này (không bắt buộc):
        </span>
        <input
          id={`detail-note-${sku}`}
          type="text"
          maxLength={500}
          value={itemNote}
          onChange={(e) => setItemNote(e.target.value)}
          placeholder="Ví dụ: Kèm đầu dò mở rộng, dùng cho lớp THPT, giao trước học kỳ II..."
          className="w-full rounded border border-outline bg-surface-canvas px-3 py-1.5 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
        />
      </label>

      {/* Primary Add & Instant Quote Buttons */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            const finalQty = resolveCurrentQty();
            addItem({ sku, name, category, note: itemNote }, finalQty);
            setItemNote("");
            setJustAdded(true);
            setTimeout(() => setJustAdded(false), 2400);
          }}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded font-label text-label-lg font-medium transition-colors ${
            justAdded
              ? "bg-success text-on-success"
              : "bg-primary text-on-primary hover:bg-primary-deep"
          }`}
        >
          <span aria-hidden="true" className="material-symbols-outlined text-title-md">
            {justAdded ? "check_circle" : "assignment_add"}
          </span>
          {justAdded
            ? `Đã thêm vào danh sách báo giá`
            : "Thêm vào danh sách báo giá"}
        </button>

        <button
          type="button"
          onClick={() => {
            const finalQty = resolveCurrentQty();
            addItem({ sku, name, category, note: itemNote }, finalQty);
            const targetType = category === "3D_SERVICE" ? "SERVICE" : "PRODUCT";
            router.push(`/lien-he?nhu-cau=${targetType}&muc=${encodeURIComponent(name)}`);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-outline-strong bg-surface text-primary hover:bg-primary-container font-label text-label-lg font-medium transition-colors"
        >
          Yêu cầu báo giá ngay
        </button>
      </div>

      {/* CLEAR NEXT-STEP GUIDANCE AFTER ADDING PRODUCT */}
      {existingInCart && (
        <div
          role="status"
          aria-live="polite"
          className="p-3.5 rounded-md bg-primary-container/60 border border-primary/30 flex flex-col gap-2 text-body-sm"
        >
          <div className="flex items-start gap-2 text-on-primary-container">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-success text-title-md shrink-0 mt-0.5"
            >
              task_alt
            </span>
            <div>
              <p className="font-semibold text-on-surface">
                Đã có <span className="font-mono text-primary">{existingInCart.qty}</span>{" "}
                {unit.toLowerCase()} mã <span className="font-mono">{sku}</span> trong danh sách báo giá
                {existingInCart.note ? ` (Ghi chú: "${existingInCart.note}")` : ""}.
              </p>
              <p className="text-label-md text-on-surface-subtle mt-0.5">
                <strong>Bước tiếp theo:</strong> Danh sách hiện có tổng cộng{" "}
                <strong>{totalCount} thiết bị ({items.length} mã)</strong> và được tự động giữ lại trên trình duyệt. Bạn có thể chọn thêm sản phẩm khác hoặc chuyển tới bước xem lại &amp; gửi yêu cầu báo giá.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pl-6 pt-0.5">
            <Link
              href="/lien-he#danh-sach-bao-gia"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-md font-semibold transition-colors"
            >
              Xem lại danh sách &amp; Gửi yêu cầu báo giá →
            </Link>
            <CatalogReturnLink
              label="Chọn thêm thiết bị khác"
              className="text-label-md text-primary font-medium hover:underline"
            />
          </div>
        </div>
      )}
    </div>
  );
}
