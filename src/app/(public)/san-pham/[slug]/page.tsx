import { productThumbnail } from "@/lib/product-thumbnail";
import { JsonLd } from "@/components/JsonLd";
import { productNodes } from "@/lib/structured-data";
import {catalog} from "@/lib/showroom"
import { pageMetadata } from "@/lib/seo";
import { ViewContextTracker } from "@/components/ViewContextTracker";
import React from "react";
import {ShareQR} from "@/components/ShareQR"
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CATEGORY_LABELS } from "@/lib/format";
import { getSiteSettings } from "@/lib/site-settings";
import { AddToQuoteButton } from "@/components/AddToQuoteButton";
import { AddToCartButton } from "@/components/AddToCartButton";
import { isPurchasable, stockState, STOCK_LABELS, COMPONENT_GROUP_LABELS } from "@/lib/shop";
import { formatVnd } from "@/lib/format";
import { StemConsultation } from "@/components/StemConsultation";
import { FavoriteButton } from "@/components/PortalActions";
import { account,favorites } from "@/lib/portal";
import { ProductMediaGallery, type GallerySlide } from "@/components/ProductMediaGallery";
import { CatalogReturnLink } from "@/components/CatalogReturnLink";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await prisma.product.findFirst({ where: { slug, status: "PUBLISHED" } });
  return p
    ? pageMetadata(
        `${p.name} (${p.sku})`,
        `${p.summary} Xem thông số kỹ thuật, thành phần bộ sản phẩm, tài liệu hướng dẫn và yêu cầu báo giá theo số lượng tại SM-LAB.`,
        `/san-pham/${p.slug}`,
        p.imageUrl
      )
    : { title: "Không tìm thấy sản phẩm | SM-LAB", robots: { index: false } };
}

interface AudienceInfo {
  audiences?: string[];
  applications?: string[];
  benefits?: string[];
}

interface PackageItemsInfo {
  standard?: { qty: string; name: string; note?: string }[];
  optional?: string[];
}

interface ProductDocumentItem {
  title: string;
  type: string;
  format: string;
  url: string;
  summary?: string;
}

interface FulfillmentInfo {
  leadTime?: string;
  installation?: string;
  training?: string;
  warrantyMonths?: number;
  warrantyScope?: string;
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, settings, relatedProducts] = await Promise.all([
    prisma.product.findFirst({ where: { slug, status: "PUBLISHED" } }),
    getSiteSettings(),
    prisma.product.findMany({
      where: { slug: { not: slug }, status: "PUBLISHED" },
      take: 3,
      orderBy: { featured: "desc" },
    }),
  ]);
  if (!product) notFound();
  const viewer=await account()
  const favorite=viewer?(await favorites(viewer.id)).some(f=>f.kind==="product"&&f.ref===product.slug):false

  let specs: Record<string, string> = {};
  let gallery: GallerySlide[] = [];
  let audience: AudienceInfo = {};
  let packageItems: PackageItemsInfo = {};
  let documents: ProductDocumentItem[] = [];
  let fulfillment: FulfillmentInfo = {};

  try {
    specs = JSON.parse(product.specsJson || "{}");
  } catch {}
  try {
    const parsedGallery = JSON.parse(product.galleryJson || "[]");
    if (Array.isArray(parsedGallery)) gallery = parsedGallery;
  } catch {}
  try {
    audience = JSON.parse(product.audienceJson || "{}");
  } catch {}
  try {
    packageItems = JSON.parse(product.packageItemsJson || "{}");
  } catch {}
  try {
    const parsedDocs = JSON.parse(product.documentsJson || "[]");
    if (Array.isArray(parsedDocs)) documents = parsedDocs;
  } catch {}
  try {
    fulfillment = JSON.parse(product.fulfillmentJson || "{}");
  } catch {}

  if (documents.length === 0) {
    documents = [
      {
        title: `Phiếu thông số kỹ thuật ${product.sku}`,
        type: "Thông số kỹ thuật",
        format: "HTML / In PDF",
        url: `/tai-lieu-san-pham/${product.slug}?doc=datasheet`,
        summary: "Bảng cấu hình phần cứng, chuẩn giao tiếp và danh mục thành phần tiêu chuẩn.",
      },
      {
        title: `Hướng dẫn khởi động nhanh & vận hành an toàn ${product.sku}`,
        type: "Hướng dẫn sử dụng",
        format: "HTML / In PDF",
        url: `/tai-lieu-san-pham/${product.slug}?doc=manual`,
        summary: "Quy trình kiểm tra nguồn điện, đấu nối cảm biến và bảo quản thiết bị sau buổi học.",
      },
    ];
  }

  return (
    <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-10 flex flex-col gap-10">
      <JsonLd nodes={productNodes(product, gallery)} />
      <ViewContextTracker
        interestType={product.category === "3D_SERVICE" ? "SERVICE" : "PRODUCT"}
        label={product.name}
        sku={product.sku}
        category={product.category}
      />
      {/* Breadcrumb — preserves active catalog filter state when returning */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Đường dẫn" className="flex flex-wrap items-center gap-2 text-label-md text-on-surface-muted">
          <Link href="/" className="hover:text-primary">Trang chủ</Link>
          <span>/</span>
          <CatalogReturnLink label="Sản phẩm & Thiết bị" className="hover:text-primary" />
          <span>/</span>
          <span className="text-on-surface font-medium">{product.name}</span>
        </nav>
        <CatalogReturnLink label="" showFilterRestoreChip />
      </div>

      {/* SECTION 1 — HERO: MULTI-ANGLE GALLERY (+ OPTIONAL VIDEO) & OVERVIEW */}
      <section className="bg-surface border border-outline rounded-lg p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6">
          <ProductMediaGallery
            sku={product.sku}
            productName={product.name}
            primaryImageUrl={product.imageUrl}
            gallery={gallery}
            videoUrl={product.videoUrl}
            videoCaption={product.videoCaption}
          />
        </div>

        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={product.category === "COMPONENT" ? "/linh-kien" + (product.subcategory ? "?nhom=" + product.subcategory : "") : "/san-pham?category="+encodeURIComponent(product.category)} className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container text-label-sm hover:underline">
              {product.category === "COMPONENT" && product.subcategory ? COMPONENT_GROUP_LABELS[product.subcategory] || CATEGORY_LABELS.COMPONENT : CATEGORY_LABELS[product.category] || product.category}
            </Link>
            <span className="font-mono text-mono-sm text-on-surface-muted">
              Mã SP: {product.sku} · Đơn vị tính: {product.unit}
            </span>
          </div>

          <h1 className="font-headline text-headline-lg text-on-surface">{product.name}</h1>
          {product.category==="STEM_MODEL"&&catalog[product.sku]&&<Link href={"/showroom?sku="+product.sku} className="w-fit rounded-lg bg-primary text-on-primary px-5 py-3 font-semibold">Xem 3D và tùy chỉnh mẫu →</Link>}
          <FavoriteButton key={product.slug} kind="product" item={product.slug} saved={favorite}/><ShareQR path={"/san-pham/"+product.slug}/>
          <p className="text-body-lg text-on-surface-subtle">{product.summary}</p>
          <p className="text-body-md text-on-surface-subtle">{product.description}</p>

          {/* Quick Delivery & Warranty Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-body-sm">
            <div className="bg-surface-canvas border border-outline rounded p-3 flex items-start gap-2.5">
              <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-lg shrink-0 mt-0.5">
                local_shipping
              </span>
              <div>
                <span className="font-medium text-on-surface block">Thời gian cung cấp dự kiến</span>
                <span className="text-on-surface-subtle">
                  {fulfillment.leadTime || "Xác nhận khi chốt số lượng và cấu hình."}
                </span>
              </div>
            </div>
            <div className="bg-surface-canvas border border-outline rounded p-3 flex items-start gap-2.5">
              <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-lg shrink-0 mt-0.5">
                verified_user
              </span>
              <div>
                <span className="font-medium text-on-surface block">
                  Bảo hành theo báo giá
                </span>
                <span className="text-on-surface-subtle">
                  Kiểm tra thời hạn và phạm vi bảo hành trước khi đặt hàng.
                </span>
              </div>
            </div>
          </div>

          {isPurchasable(product) && (() => {
            const stock = stockState(product.stockQty, product.minStockQty);
            return (
              <div className="flex flex-col gap-3 rounded-lg border border-primary/30 bg-primary-container/20 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-headline text-headline-sm text-primary tabular-nums">
                    {formatVnd(product.priceVnd)} <span className="text-label-md font-normal text-on-surface-muted">/ {product.unit.toLowerCase()}</span>
                  </p>
                  <span className="text-body-sm font-semibold text-on-surface">
                    {STOCK_LABELS[stock]}{stock !== "OUT" && product.stockQty <= 50 ? ` · còn ${product.stockQty}` : ""}
                  </span>
                </div>
                <AddToCartButton outOfStock={stock === "OUT"} product={{ sku: product.sku, name: product.name, unit: product.unit, priceVnd: product.priceVnd, imageUrl: product.imageUrl, slug: product.slug }} />
                <p className="text-label-md text-on-surface-muted">Nhận tại xưởng hoặc giao tận nơi · COD hoặc chuyển khoản · Mua cho cả lớp, ghi chú khi đặt để được giá riêng.</p>
              </div>
            );
          })()}

          <div className="pt-2 border-t border-outline">
            {product.category === "STEM_MODEL" && <StemConsultation model={product.name + " (" + product.sku + ")"}/>}
            {!isPurchasable(product) && <AddToQuoteButton
              sku={product.sku}
              name={product.name}
              category={product.category}
              unit={product.unit}
            />}
            {!isPurchasable(product) && <p className="text-label-md text-on-surface-muted mt-2.5">
              SM-LAB lập báo giá theo số lượng thực tế, tùy chọn phụ kiện đi kèm và nhu cầu lắp đặt – tập huấn tận nơi.
            </p>}
          </div>
        </div>
      </section>

      {/* SECTION 2 — ĐỐI TƯỢNG SỬ DỤNG · ỨNG DỤNG THỰC TẾ · LỢI ÍCH MANG LẠI */}
      {(audience.audiences?.length || audience.applications?.length || audience.benefits?.length) && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          <div className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-primary">
              <span aria-hidden="true" className="material-symbols-outlined text-headline-sm shrink-0">groups</span>
              <h2 className="font-title text-title-md text-on-surface">Đối tượng sử dụng</h2>
            </div>
            <ul className="flex flex-col gap-2 text-body-sm text-on-surface-subtle">
              {(audience.audiences || []).map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-sm shrink-0 mt-0.5">
                    person_check
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-primary">
              <span aria-hidden="true" className="material-symbols-outlined text-headline-sm shrink-0">science</span>
              <h2 className="font-title text-title-md text-on-surface">Ứng dụng thực tế</h2>
            </div>
            <ul className="flex flex-col gap-2 text-body-sm text-on-surface-subtle">
              {(audience.applications || []).map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-sm shrink-0 mt-0.5">
                    arrow_right_alt
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-primary">
              <span aria-hidden="true" className="material-symbols-outlined text-headline-sm shrink-0">task_alt</span>
              <h2 className="font-title text-title-md text-on-surface">Lợi ích cho đơn vị</h2>
            </div>
            <ul className="flex flex-col gap-2 text-body-sm text-on-surface-subtle">
              {(audience.benefits || []).map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span aria-hidden="true" className="material-symbols-outlined text-success text-title-sm shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* SECTION 3 — THÔNG SỐ KỸ THUẬT + THÀNH PHẦN BỘ SẢN PHẨM & TÀI LIỆU HƯỚNG DẪN */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Technical Specs */}
        <div className="lg:col-span-7 bg-surface border border-outline rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-outline bg-surface-canvas flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Thông số kỹ thuật chi tiết
            </h2>
            <span className="font-mono text-mono-sm text-on-surface-muted">{product.sku}</span>
          </div>
          <div className="divide-y divide-outline">
            {Object.entries(specs).map(([k, v]) => (
              <div key={k} className="grid grid-cols-1 sm:grid-cols-12 px-6 py-3.5 gap-2">
                <div className="sm:col-span-5 font-label text-label-lg text-on-surface-subtle">{k}</div>
                <div className="sm:col-span-7 font-mono text-mono-md text-on-surface">{v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Package Contents + Technical Documents */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          {/* Package Contents */}
          <div className="bg-surface border border-outline rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-outline bg-surface-canvas">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Thành phần trong 1 {product.unit} sản phẩm
              </h2>
            </div>
            <div className="p-6 flex flex-col gap-4">
              {packageItems.standard && packageItems.standard.length > 0 ? (
                <ul className="divide-y divide-outline border border-outline rounded-md">
                  {packageItems.standard.map((item, idx) => (
                    <li key={idx} className="px-3.5 py-2.5 flex items-start justify-between gap-3 text-body-sm">
                      <div>
                        <span className="font-medium text-on-surface">{item.name}</span>
                        {item.note && (
                          <span className="block text-label-sm text-on-surface-muted mt-0.5">
                            {item.note}
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-mono-sm text-primary font-semibold shrink-0 bg-primary-container px-2 py-0.5 rounded">
                        {item.qty}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-body-sm text-on-surface-subtle">
                  Bao gồm thiết bị chính {product.sku}, phụ kiện nguồn/kết nối tiêu chuẩn và tài liệu hướng dẫn tiếng Việt.
                </p>
              )}

              {packageItems.optional && packageItems.optional.length > 0 && (
                <div className="bg-surface-canvas border border-outline rounded-md p-3.5 text-body-sm">
                  <span className="font-label text-label-md font-semibold text-on-surface block mb-1.5">
                    Tùy chọn mở rộng theo nhu cầu dự án:
                  </span>
                  <ul className="flex flex-col gap-1 text-on-surface-subtle">
                    {packageItems.optional.map((opt) => (
                      <li key={opt}>• {opt}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Technical Documents & Guides — Differentiating Direct vs Request-Only */}
          <div className="bg-surface border border-outline rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-outline bg-surface-canvas flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Tài liệu kỹ thuật và hướng dẫn sử dụng
              </h2>
              <Link
                href="/tai-nguyen"
                className="text-label-md text-primary font-medium hover:underline"
              >
                Thư viện tài nguyên →
              </Link>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-label-md font-semibold text-on-surface">
                    1. Tài liệu mở — Xem &amp; Lưu PDF trực tiếp
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-success/15 text-on-success-container text-label-sm font-semibold">
                    Không cần đăng ký
                  </span>
                </div>
                {documents.map((docItem, idx) => (
                  <Link
                    key={idx}
                    href={docItem.url}
                    className="group p-3.5 rounded-md border border-outline hover:border-primary bg-surface-canvas flex items-start justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-start gap-2.5">
                      <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-lg shrink-0 mt-0.5">
                        description
                      </span>
                      <div>
                        <p className="font-title text-title-sm text-on-surface group-hover:text-primary">
                          {docItem.title}
                        </p>
                        {docItem.summary && (
                          <p className="text-label-md text-on-surface-subtle mt-0.5">
                            {docItem.summary}
                          </p>
                        )}
                        <span className="inline-block mt-1 font-mono text-mono-sm text-on-surface-muted">
                          {docItem.type} · {docItem.format}
                        </span>
                      </div>
                    </div>
                    <span className="text-label-sm text-primary font-semibold shrink-0 mt-1 whitespace-nowrap">
                      Mở / Lưu PDF →
                    </span>
                  </Link>
                ))}
              </div>

              <div className="pt-3 border-t border-outline flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-label-md font-semibold text-on-surface">
                    2. Tài liệu chuyên sâu &amp; Mã nguồn mẫu
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-primary-container text-primary text-label-sm font-semibold">
                    Cần gửi yêu cầu
                  </span>
                </div>
                <p className="text-label-md text-on-surface-subtle">
                  Trọn bộ giáo trình thực hành, kho mã nguồn SDK/firmware mẫu hoặc mô hình cơ khí lắp ghép 3D (.STEP) tương thích đúng phiên bản {product.sku} sẽ được kỹ sư gửi qua email trong 1 – 2 ngày làm việc.
                </p>
                <Link
                  href={`/lien-he?nhu-cau=${product.category === "3D_SERVICE" ? "SERVICE" : "PRODUCT"}&muc=${encodeURIComponent(`Yêu cầu tài liệu chuyên sâu ${product.sku} - ${product.name}`)}`}
                  className="w-fit inline-flex items-center gap-1.5 text-label-md text-primary font-semibold hover:underline"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-title-sm">mail</span>
                  Yêu cầu bộ tài liệu chuyên sâu cho {product.sku} →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4 — THỜI GIAN CUNG CẤP, LẮP ĐẶT, ĐÀO TẠO & BẢO HÀNH */}
      <section className="bg-surface border border-outline rounded-lg p-6 lg:p-8 flex flex-col gap-6">
        <div className="border-b border-outline pb-4">
          <span className="font-label text-label-md text-primary-tech">
            Cam kết triển khai &amp; hậu mãi
          </span>
          <h2 className="font-headline text-headline-md text-on-surface mt-1">
            Thời gian cung cấp, lắp đặt, đào tạo và bảo hành
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-body-sm">
          <div className="bg-surface-canvas border border-outline rounded-md p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-primary">
              <span aria-hidden="true" className="material-symbols-outlined text-title-lg shrink-0">schedule</span>
              <h3 className="font-title text-title-sm text-on-surface">1. Thời gian cung cấp dự kiến</h3>
            </div>
            <p className="text-on-surface-subtle">
              {fulfillment.leadTime ||
                "Liên hệ để xác nhận lịch giao theo số lượng và cấu hình."}
            </p>
          </div>

          <div className="bg-surface-canvas border border-outline rounded-md p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-primary">
              <span aria-hidden="true" className="material-symbols-outlined text-title-lg shrink-0">handyman</span>
              <h3 className="font-title text-title-sm text-on-surface">2. Giao hàng và lắp đặt</h3>
            </div>
            <p className="text-on-surface-subtle">
              {fulfillment.installation ||
                "Đóng gói chống sốc giao toàn quốc. Với đơn hàng phòng Lab hoặc tổ hợp thiết bị, kỹ sư SM-LAB trực tiếp lắp đặt, đấu nối và nghiệm thu tại chỗ."}
            </p>
          </div>

          <div className="bg-surface-canvas border border-outline rounded-md p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-primary">
              <span aria-hidden="true" className="material-symbols-outlined text-title-lg shrink-0">school</span>
              <h3 className="font-title text-title-sm text-on-surface">3. Đào tạo vận hành</h3>
            </div>
            <p className="text-on-surface-subtle">
              {fulfillment.training ||
                "Tập huấn trực tiếp hoặc trực tuyến cho giáo viên / cán bộ kỹ thuật: hướng dẫn an toàn điện, chạy mẫu bài thực hành và xử lý tình huống trên lớp."}
            </p>
          </div>

          <div className="bg-surface-canvas border border-outline rounded-md p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-primary">
              <span aria-hidden="true" className="material-symbols-outlined text-title-lg shrink-0">workspace_premium</span>
              <h3 className="font-title text-title-sm text-on-surface">
                4. Bảo hành theo báo giá
              </h3>
            </div>
            <p className="text-on-surface-subtle">
              Thời hạn có thể khác nhau giữa bo mạch, phụ kiện và các hạng mục gia công. Vui lòng đối chiếu từng hạng mục trong báo giá hoặc hợp đồng.
            </p>
            <Link href="/bao-hanh" className="text-label-md text-primary font-medium hover:underline mt-auto pt-1">
              Xem chi tiết Chính sách bảo hành →
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 5 — GIẢI THÍCH CÁCH BÁO GIÁ & THÔNG TIN KHÁCH CẦN CUNG CẤP */}
      <section className="bg-surface border border-outline rounded-lg p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 flex flex-col gap-3">
          <span className="font-label text-label-md text-primary-tech">
            Hướng dẫn nhận báo giá
          </span>
          <h2 className="font-headline text-headline-md text-on-surface">
            Cách thức lập báo giá tại SM-LAB
          </h2>
          <p className="text-body-md text-on-surface-subtle">
            SM-LAB không niêm yết một mức giá bán lẻ cố định vì chi phí thực tế phụ thuộc vào{" "}
            <strong>quy mô số lượng phòng học</strong>, <strong>cấu hình cảm biến/phụ kiện mở rộng</strong>,{" "}
            <strong>phạm vi lắp đặt – tập huấn tận nơi</strong> và{" "}
            <strong>hồ sơ chứng từ nghiệm thu</strong> theo quy định của từng trường học hoặc doanh nghiệp.
          </p>

          <div className="flex flex-col gap-2.5 pt-2 text-body-sm">
            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-primary text-on-primary font-mono text-mono-sm flex items-center justify-center shrink-0 mt-0.5">
                1
              </span>
              <p className="text-on-surface-subtle">
                <strong className="text-on-surface">Chọn thiết bị &amp; số lượng dự kiến</strong> trên trang này để đưa vào Danh sách báo giá (có thể gộp nhiều mã thiết bị trong cùng một yêu cầu).
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-primary text-on-primary font-mono text-mono-sm flex items-center justify-center shrink-0 mt-0.5">
                2
              </span>
              <p className="text-on-surface-subtle">
                <strong className="text-on-surface">Điền thông tin đơn vị tại trang Liên hệ</strong> (không cần đăng ký tài khoản).
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-primary text-on-primary font-mono text-mono-sm flex items-center justify-center shrink-0 mt-0.5">
                3
              </span>
              <p className="text-on-surface-subtle">
                <strong className="text-on-surface">Kỹ sư liên hệ xác nhận trong 1 ngày làm việc</strong> và gửi báo giá chi tiết trong 1–2 ngày làm việc (2–5 ngày đối với cấu hình tùy biến/phòng Lab).
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 bg-surface-canvas border border-outline rounded-md p-6 flex flex-col gap-4">
          <h3 className="font-title text-title-md text-on-surface">
            5 thông tin cần cung cấp để nhận báo giá chính xác
          </h3>
          <ul className="flex flex-col gap-2.5 text-body-sm text-on-surface-subtle">
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-sm shrink-0 mt-0.5">check_box</span>
              <span><strong>1. Đơn vị &amp; cấp học / mục đích sử dụng:</strong> Trường THCS/THPT, Đại học, Trung tâm STEM hay Doanh nghiệp sản xuất.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-sm shrink-0 mt-0.5">check_box</span>
              <span><strong>2. Số lượng dự kiến:</strong> Số bộ thiết bị cần mua hoặc quy mô số học sinh / số nhóm thực hành trong một ca học.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-sm shrink-0 mt-0.5">check_box</span>
              <span><strong>3. Yêu cầu cấu hình mở rộng:</strong> Các đầu dò cảm biến, mô-đun phụ trợ hoặc yêu cầu tùy biến phần cứng/giáo trình riêng.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-sm shrink-0 mt-0.5">check_box</span>
              <span><strong>4. Địa điểm bàn giao &amp; dịch vụ đi kèm:</strong> Tỉnh/thành phố nhận hàng, nhu cầu lắp đặt tại phòng học và tập huấn giáo viên.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-sm shrink-0 mt-0.5">check_box</span>
              <span><strong>5. Tiến độ &amp; yêu cầu hồ sơ:</strong> Thời điểm dự kiến đưa vào sử dụng và yêu cầu hợp đồng, hóa đơn VAT, biên bản nghiệm thu.</span>
            </li>
          </ul>
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-outline">
            <span className="text-label-md text-on-surface-muted">
              Hotline tư vấn trực tiếp: <strong className="font-mono text-on-surface">{settings.hotline}</strong>
            </span>
            <Link
              href="/lien-he"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-deep font-label text-label-md font-medium"
            >
              Chuyển tới biểu mẫu báo giá
              <span aria-hidden="true" className="material-symbols-outlined text-title-sm">arrow_forward</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="flex flex-col gap-4 pt-2 border-t border-outline">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Thiết bị và giải pháp cùng hệ sinh thái
            </h2>
            <CatalogReturnLink
              label="Quay lại danh mục →"
              className="text-label-lg text-primary font-medium hover:underline"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            {relatedProducts.map((rp) => (
              <Link
                key={rp.id}
                href={`/san-pham/${rp.slug}`}
                className="group bg-surface border border-outline rounded-md overflow-hidden hover:border-primary transition-colors flex flex-col"
              >
                <div className="aspect-[4/3] bg-surface-subtle border-b border-outline overflow-hidden">
                  {rp.imageUrl && (
                    <img src={productThumbnail(rp.imageUrl)} alt={rp.name} className="w-full h-full object-cover" loading="lazy" />
                  )}
                </div>
                <div className="p-4 flex flex-col gap-1.5">
                  <span className="font-mono text-mono-sm text-primary">{rp.sku}</span>
                  <h3 className="font-title text-title-sm text-on-surface group-hover:text-primary">
                    {rp.name}
                  </h3>
                  <p className="text-body-sm text-on-surface-subtle line-clamp-2">{rp.summary}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
