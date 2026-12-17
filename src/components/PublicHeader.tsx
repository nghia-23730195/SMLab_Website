"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SmlabLogo } from "./SmlabLogo";
import { useQuoteCart } from "./QuoteCartContext";
import { useShopCart } from "./ShopCartContext";

export function PublicHeader({links: NAV_LINKS}: {links: {label:string;href:string}[]}) {
  const pathname = usePathname();
  const { totalCount } = useQuoteCart();
  const { count: cartCount } = useShopCart();
  const cartLabel = `Giỏ hàng (${cartCount})`;
  const isInfo = (item: { href: string }) => ["/gioi-thieu", "/tai-nguyen", "/lien-he"].includes(item.href);
  const info = NAV_LINKS.filter(isInfo);
  const mainLinks = NAV_LINKS.filter(item => !isInfo(item));
  const quoteLabel = `Báo giá (${totalCount})`;
  const shortcuts = [
    {href:"/dat-lich",label:"Đặt lịch tư vấn"},
    {href:"/in-3d",label:"Báo giá in 3D"},
    {href:"/bao-gia-mo-hinh",label:"Báo giá mô hình"},
    {href:"/showroom",label:"Showroom"},
    {href:"/tro-ly-stem",label:"Trợ lý STEM"},
    {href:"/du-an-ban-giao",label:"Dự án đã bàn giao"}
  ].filter(link=>!NAV_LINKS.some(item=>item.href===link.href))
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  function infoMenu(mobile = false) {
    if (!info.length) return null;
    const active = (href: string) => pathname === href || pathname.startsWith(href + "/");
    return (
      <details
        className={mobile ? "font-label text-label-lg" : "relative shrink-0 font-label text-label-lg"}
        onBlur={e => {
          if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
        }}
        onKeyDown={e => {
          if (e.key === "Escape") {
            e.currentTarget.open = false;
            e.currentTarget.querySelector("summary")?.focus();
          }
        }}
      >
        <summary className={`cursor-pointer whitespace-nowrap hover:text-primary ${mobile ? "px-3 py-2" : "py-1"} ${info.some(item => active(item.href)) ? "text-primary font-semibold" : "text-on-surface-subtle"}`}>
          Thông tin
        </summary>
        <div className={mobile ? "pl-5" : "absolute right-0 top-full mt-3 w-52 rounded-xl bg-surface border border-outline shadow-lg p-2"}>
          {info.map(item => (
            <Link key={item.href} href={item.href}
              aria-current={active(item.href) ? "page" : undefined}
              className="block rounded px-3 py-2 hover:bg-surface-subtle aria-[current=page]:text-primary aria-[current=page]:font-semibold"
              onClick={e => {
                e.currentTarget.closest("details")?.removeAttribute("open");
                setMobileOpen(false);
              }}
            >{item.label}</Link>
          ))}
        </div>
      </details>
    );
  }

  return (
    <header className="sticky top-0 z-30 bg-surface border-b border-outline">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-5 h-16 sm:h-[72px] flex items-center justify-between gap-2">
        <Link
          href="/"
          className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-tech rounded"
          aria-label="SM-LAB Trang chủ"
        >
          <span className="hidden sm:block"><SmlabLogo height={36} /></span>
          <span className="hidden min-[350px]:block sm:!hidden"><SmlabLogo height={26} /></span>
          <span className="min-[350px]:hidden"><SmlabLogo compact height={36} /></span>
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden xl:flex items-center gap-4 min-w-0">
          <div className="flex items-center gap-4 overflow-x-auto min-w-0">
          {mainLinks.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                aria-current={active ? "page" : undefined}
                href={item.href}
                className={`font-label text-label-lg py-1 whitespace-nowrap transition-colors duration-state-change ${
                  active
                    ? "text-primary font-semibold border-b-2 border-primary"
                    : "text-on-surface-subtle hover:text-primary"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          </div>
          {infoMenu()}
        </nav>
        {shortcuts.length>0&&<details className="relative hidden xl:block shrink-0 text-label-lg" onBlur={e=>{
          if(!e.currentTarget.contains(e.relatedTarget))e.currentTarget.open=false
        }} onKeyDown={e=>{if(e.key==="Escape")e.currentTarget.open=false}}>
          <summary className="cursor-pointer text-primary font-semibold">Tiện ích</summary>
          <div className="absolute right-0 top-full mt-3 w-60 rounded-xl bg-surface border border-outline shadow-lg p-2">
            {shortcuts.map(item=><Link key={item.href} href={item.href} onClick={e=>e.currentTarget.closest("details")?.removeAttribute("open")} className="block rounded px-3 py-2 hover:bg-surface-subtle">{item.label}</Link>)}
          </div>
        </details>}

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <Link href="/khach-hang" aria-label="Cổng khách hàng" title="Cổng khách hàng" className="inline-flex items-center justify-center w-9 h-9 rounded border border-outline text-primary">
            <span aria-hidden="true" className="material-symbols-outlined">account_circle</span>
          </Link>
          <Link
            href="/san-pham?focus=search#tim-kiem-san-pham"
            aria-label="Tìm kiếm sản phẩm"
            title="Tìm kiếm sản phẩm"
            className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface text-on-surface-subtle border border-outline hover:bg-surface-subtle hover:text-on-surface transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              search
            </span>
          </Link>

          <Link
            href="/gio-hang"
            aria-label={cartLabel}
            title={cartLabel}
            className="relative inline-flex items-center justify-center gap-1 w-9 xl:w-auto xl:px-2 h-9 rounded bg-surface text-on-surface-subtle border border-outline hover:bg-surface-subtle hover:text-on-surface transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">shopping_cart</span>
            <span className="hidden xl:inline font-label text-label-lg tabular-nums" aria-live="polite">{cartLabel}</span>
            {cartCount > 0 && (
              <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 xl:hidden inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-primary text-on-primary text-label-sm tabular-nums">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          <Link
            href="/lien-he#danh-sach-bao-gia"
            aria-label={quoteLabel}
            title={quoteLabel}
            className={`relative ${totalCount > 0 ? "inline-flex" : "hidden xl:inline-flex"} items-center justify-center gap-1 w-9 xl:w-auto xl:px-2 h-9 rounded bg-surface text-on-surface-subtle border border-outline hover:bg-surface-subtle hover:text-on-surface transition-colors duration-state-change`}
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              assignment
            </span>
            <span className="hidden xl:inline font-label text-label-lg tabular-nums" aria-live="polite">{quoteLabel}</span>
            {totalCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 xl:hidden inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-primary text-on-primary text-label-sm tabular-nums">
                {totalCount}
              </span>
            )}
          </Link>

          <Link
            href="/lien-he"
            className="hidden sm:inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-primary text-on-primary hover:bg-primary-deep transition-colors duration-state-change whitespace-nowrap font-label text-label-lg"
          >
            Nhận tư vấn &amp; báo giá
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-surface text-on-surface-subtle border border-outline hover:bg-surface-subtle"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div id="mobile-navigation" className="xl:hidden max-h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain border-t border-outline bg-surface px-gutter-md py-gutter-md flex flex-col gap-2">
          {mainLinks.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                aria-current={active ? "page" : undefined}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2 rounded font-label text-label-lg ${
                  active
                    ? "bg-primary-container text-primary font-semibold"
                    : "text-on-surface-subtle hover:bg-surface-subtle"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {infoMenu(true)}
          <div className="grid grid-cols-2 gap-2 border-t border-outline pt-3">
            {shortcuts.map(item=><Link key={item.href} href={item.href} onClick={()=>setMobileOpen(false)} className="text-primary rounded-lg px-3 py-2 bg-surface-canvas text-body-sm font-semibold">{item.label}</Link>)}
          </div>
          <Link
            href="/lien-he"
            onClick={() => setMobileOpen(false)}
            className="mt-2 text-center px-4 py-2.5 rounded bg-primary text-on-primary font-label text-label-lg"
          >
            Nhận tư vấn &amp; báo giá
          </Link>
        </div>
      )}
    </header>
  );
}
