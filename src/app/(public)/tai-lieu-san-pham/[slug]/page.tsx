import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CATEGORY_LABELS } from "@/lib/format";
import { getSiteSettings } from "@/lib/site-settings";
import { PrintDocButton } from "@/components/PrintDocButton";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ doc?: string }>;
}) {
  const { slug } = await params;
  const { doc } = await searchParams;
  const isManual = doc === "manual";
  const p = await prisma.product.findFirst({ where: { slug, status: "PUBLISHED" } });
  if (!p) {
    return { title: "Không tìm thấy tài liệu sản phẩm | SM-LAB", robots: { index: false } };
  }
  const title = isManual
    ? `Hướng dẫn khởi động và vận hành an toàn ${p.name} (${p.sku})`
    : `Phiếu thông số kỹ thuật ${p.name} (${p.sku})`;
  const desc = isManual
    ? `Quy trình kiểm tra nguồn điện an toàn, đấu nối cảm biến, chạy thử ban đầu và bảo quản sau buổi học cho thiết bị ${p.name} (${p.sku}).`
    : `Bảng thông số kỹ thuật công bố, phạm vi ứng dụng và danh mục thành phần đóng gói tiêu chuẩn của thiết bị ${p.name} (${p.sku}).`;
  return pageMetadata(
    title,
    desc,
    `/tai-lieu-san-pham/${p.slug}${isManual ? "?doc=manual" : "?doc=datasheet"}`,
    p.imageUrl
  );
}

interface PackageItem {
  qty: string;
  name: string;
  note?: string;
}

export default async function ProductDocumentPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ doc?: string }>;
}) {
  const { slug } = await params;
  const { doc } = await searchParams;
  const isManual = doc === "manual";

  const [product, settings] = await Promise.all([
    prisma.product.findFirst({ where: { slug, status: "PUBLISHED" } }),
    getSiteSettings(),
  ]);
  if (!product) notFound();

  let specs: Record<string, string> = {};
  let pkg: { standard?: PackageItem[]; optional?: string[] } = {};
  let audience: { audiences?: string[]; applications?: string[]; benefits?: string[] } = {};
  try {
    specs = JSON.parse(product.specsJson || "{}");
  } catch {}
  try {
    pkg = JSON.parse(product.packageItemsJson || "{}");
  } catch {}
  try {
    audience = JSON.parse(product.audienceJson || "{}");
  } catch {}

  return (
    <div className="max-w-4xl mx-auto px-gutter-md lg:px-gutter-lg py-10 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={`/san-pham/${product.slug}`}
          className="inline-flex items-center gap-1.5 text-label-lg text-primary font-medium hover:underline"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-title-sm">arrow_back</span>
          Quay lại trang sản phẩm {product.sku}
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href={`/tai-lieu-san-pham/${product.slug}?doc=${isManual ? "datasheet" : "manual"}`}
            className="px-3 py-2 rounded border border-outline-strong bg-surface text-label-md text-on-surface hover:border-primary"
          >
            {isManual ? "Xem Bản thông số kỹ thuật" : "Xem Hướng dẫn sử dụng & an toàn"}
          </Link>
          <PrintDocButton />
        </div>
      </div>

      <article className="bg-surface border border-outline rounded-lg p-8 flex flex-col gap-6 print:border-0 print:p-0">
        <header className="border-b border-outline pb-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <span className="font-mono text-mono-sm text-primary">
              {isManual
                ? "TÀI LIỆU HƯỚNG DẪN KHỞI ĐỘNG & VẬN HÀNH AN TOÀN"
                : "PHIẾU THÔNG SỐ KỸ THUẬT THIẾT BỊ (TECHNICAL SPECIFICATION)"}
            </span>
            <h1 className="font-headline text-headline-md text-on-surface mt-1">
              {product.name}
            </h1>
            <p className="text-body-sm text-on-surface-subtle mt-1">
              Mã thiết bị: <strong className="font-mono">{product.sku}</strong> · Phân nhóm:{" "}
              {CATEGORY_LABELS[product.category] || product.category} · Đơn vị tính: {product.unit}
            </p>
          </div>
          <div className="text-body-sm text-on-surface-muted sm:text-right shrink-0">
            <p className="font-semibold text-on-surface">{settings.companyName}</p>
            <p>{settings.domain}</p>
            <p className="font-mono">{settings.hotline}</p>
          </div>
        </header>

        <section className="flex flex-col gap-2">
          <h2 className="font-title text-title-md text-on-surface">1. Tổng quan và phạm vi ứng dụng</h2>
          <p className="text-body-md text-on-surface-subtle">{product.description}</p>
          {audience.applications && audience.applications.length > 0 && (
            <ul className="list-disc pl-5 text-body-sm text-on-surface-subtle flex flex-col gap-1 mt-1">
              {audience.applications.map((app) => (
                <li key={app}>{app}</li>
              ))}
            </ul>
          )}
        </section>

        {!isManual ? (
          <>
            <section className="flex flex-col gap-3">
              <h2 className="font-title text-title-md text-on-surface">2. Bảng thông số kỹ thuật công bố</h2>
              <div className="border border-outline rounded-md divide-y divide-outline">
                {Object.entries(specs).map(([k, v]) => (
                  <div key={k} className="grid grid-cols-1 sm:grid-cols-12 px-4 py-2.5 text-body-sm gap-1">
                    <span className="sm:col-span-4 font-medium text-on-surface-subtle">{k}</span>
                    <span className="sm:col-span-8 font-mono text-on-surface">{v}</span>
                  </div>
                ))}
              </div>
            </section>

            {pkg.standard && pkg.standard.length > 0 && (
              <section className="flex flex-col gap-3">
                <h2 className="font-title text-title-md text-on-surface">
                  3. Danh mục thành phần trong 1 {product.unit} tiêu chuẩn
                </h2>
                <div className="border border-outline rounded-md divide-y divide-outline text-body-sm">
                  {pkg.standard.map((item, idx) => (
                    <div key={idx} className="px-4 py-2.5 flex items-start justify-between gap-4">
                      <div>
                        <span className="font-medium text-on-surface">{item.name}</span>
                        {item.note && (
                          <p className="text-label-md text-on-surface-muted mt-0.5">{item.note}</p>
                        )}
                      </div>
                      <span className="font-mono text-mono-sm text-primary font-semibold shrink-0">
                        {item.qty}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        ) : (
          <>
            <section className="flex flex-col gap-3">
              <h2 className="font-title text-title-md text-on-surface">
                2. Quy trình kiểm tra và khởi động nhanh trước giờ thực hành
              </h2>
              <ol className="list-decimal pl-5 text-body-sm text-on-surface-subtle flex flex-col gap-2">
                <li>
                  <strong>Đối chiếu danh mục thành phần:</strong> Kiểm tra đầy đủ bo mạch/thiết bị chính, cáp kết nối, đầu dò cảm biến và bộ đổi nguồn đi kèm trong hộp bảo vệ.
                </li>
                <li>
                  <strong>Kiểm tra an toàn nguồn cấp:</strong> Chỉ sử dụng cáp USB-C hoặc bộ nguồn DC hạ áp đi kèm theo đúng thông số ghi trên nhãn thiết bị (tuyệt đối không đấu trực tiếp nguồn điện lưới 220V AC vào các chân tín hiệu thực hành).
                </li>
                <li>
                  <strong>Kết nối cảm biến &amp; ngoại vi:</strong> Cắm các mô-đun cảm biến vào đúng cổng chuẩn chống cắm ngược trước khi cấp nguồn cho bo mạch trung tâm.
                </li>
                <li>
                  <strong>Chạy chương trình kiểm thử mẫu:</strong> Cấp nguồn, quan sát đèn báo trạng thái và mở bài thực hành số 01 trong bộ giáo trình đi kèm để xác nhận tín hiệu đo hiển thị ổn định.
                </li>
                <li>
                  <strong>Bảo quản sau buổi học:</strong> Ngắt nguồn điện, tháo rời đầu dò theo đúng khớp lẫy và xếp thiết bị vào khay xốp định hình ở nơi khô ráo.
                </li>
              </ol>
            </section>
          </>
        )}

        <section className="bg-surface-canvas border border-outline rounded-md p-4 flex flex-col gap-2 text-body-sm">
          <h2 className="font-title text-title-sm text-on-surface">
            Tiêu chuẩn an toàn và chính sách hỗ trợ kỹ thuật
          </h2>
          <p className="text-on-surface-subtle">{settings.safetyStandardsSummary}</p>
          <p className="text-on-surface-subtle">{settings.warrantyPolicySummary}</p>
          <p className="text-label-md text-on-surface-muted pt-1">
            Liên hệ hỗ trợ kỹ thuật &amp; nhận bộ mã nguồn mẫu đầy đủ: <strong>{settings.supportEmail}</strong> · Hotline:{" "}
            <strong className="font-mono">{settings.hotline}</strong>
          </p>
        </section>
      </article>
    </div>
  );
}
