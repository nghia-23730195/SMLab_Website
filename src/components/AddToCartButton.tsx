"use client";

import Link from "next/link";
import { useState } from "react";
import { useShopCart } from "./ShopCartContext";
import { MAX_LINE_QTY } from "@/lib/shop";

type Props = {
  product: { sku: string; name: string; unit: string; priceVnd: number; imageUrl?: string | null; slug?: string };
  outOfStock?: boolean;
  compact?: boolean;
};

/** Ô số lượng + nút "Thêm vào giỏ". Bản compact dùng trong thẻ sản phẩm. */
export function AddToCartButton({ product, outOfStock = false, compact = false }: Props) {
  const { add } = useShopCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const onAdd = () => {
    add(product, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2500);
  };

  return (
    <div className={compact ? "flex items-center gap-2" : "flex flex-wrap items-center gap-3"}>
      <label className="sr-only" htmlFor={`qty-${product.sku}`}>Số lượng {product.name}</label>
      <input
        id={`qty-${product.sku}`}
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX_LINE_QTY}
        value={qty}
        onChange={(e) => setQty(Math.max(1, Math.min(MAX_LINE_QTY, Number(e.target.value) || 1)))}
        className={`${compact ? "w-16" : "w-20"} min-h-11 rounded border border-outline-strong bg-surface px-2 text-center font-mono tabular-nums`}
      />
      <button
        type="button"
        onClick={onAdd}
        className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded px-4 font-label text-label-lg font-semibold transition-colors ${
          added ? "bg-success text-on-success" : "bg-primary text-on-primary hover:bg-primary-deep"
        } ${compact ? "flex-1" : ""}`}
      >
        <span aria-hidden="true" className="material-symbols-outlined text-title-md">{added ? "check" : "add_shopping_cart"}</span>
        {added ? "Đã thêm" : outOfStock ? "Đặt trước" : "Thêm vào giỏ"}
      </button>
      <span aria-live="polite" className={compact ? "sr-only" : "text-body-sm"}>
        {added ? <>Đã thêm {qty} {product.unit.toLowerCase()} vào giỏ. <Link href="/gio-hang" className="text-primary font-semibold underline">Xem giỏ hàng</Link></> : null}
      </span>
    </div>
  );
}
