"use client";

import { productThumbnail } from "@/lib/product-thumbnail";
import React, { useState } from "react";
import Link from "next/link";

export interface GallerySlide {
  url: string;
  caption: string;
}

function toEmbedUrl(rawUrl: string): { isEmbed: boolean; src: string } {
  const trimmed = rawUrl.trim();
  const ytMatch =
    trimmed.match(/youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)/) ||
    trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]+)/);
  if (ytMatch?.[1]) {
    return { isEmbed: true, src: `https://www.youtube.com/embed/${ytMatch[1]}` };
  }
  if (trimmed.includes("youtube.com/embed/") || trimmed.includes("player.vimeo.com/")) {
    return { isEmbed: true, src: trimmed };
  }
  return { isEmbed: false, src: trimmed };
}

export function ProductMediaGallery({
  sku,
  productName,
  primaryImageUrl,
  gallery,
  videoUrl,
  videoCaption,
}: {
  sku: string;
  productName: string;
  primaryImageUrl?: string | null;
  gallery: GallerySlide[];
  videoUrl?: string | null;
  videoCaption?: string | null;
}) {
  const slides: GallerySlide[] =
    gallery.length > 0
      ? gallery
      : primaryImageUrl
        ? [{ url: primaryImageUrl, caption: `Góc nhìn tổng thể — ${productName}` }]
        : [];

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [showingVideo, setShowingVideo] = useState<boolean>(false);

  const activeSlide = slides[activeIndex] || slides[0];
  const videoInfo = videoUrl ? toEmbedUrl(videoUrl) : null;

  return (
    <div className="flex flex-col gap-3">
      {/* Main Media Stage */}
      <div className="aspect-[4/3] rounded-md bg-surface-subtle border border-outline overflow-hidden relative flex items-center justify-center">
        {showingVideo && videoInfo ? (
          videoInfo.isEmbed ? (
            <iframe
              src={videoInfo.src}
              title={videoCaption || `Video hướng dẫn sử dụng ${productName}`}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video
              src={videoInfo.src}
              controls
              preload="metadata"
              poster={slides[0]?.url ? productThumbnail(slides[0].url) : undefined}
              className="w-full h-full object-contain bg-on-surface"
            >
              Trình duyệt không hỗ trợ phát video trực tiếp.
            </video>
          )
        ) : activeSlide ? (
          <img
            src={productThumbnail(activeSlide.url)}
            fetchPriority="high"
            alt={productName}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="font-mono text-mono-md text-on-surface-muted">SKU: {sku}</span>
        )}

        <span className="absolute top-3 left-3 font-mono text-mono-sm px-2.5 py-1 rounded bg-surface/95 border border-outline text-on-surface">
          {showingVideo ? "VIDEO SỬ DỤNG" : `GÓC ${activeIndex + 1}/${slides.length || 1}`}
        </span>
        <span className="absolute bottom-3 right-3 font-mono text-mono-sm px-2.5 py-1 rounded bg-surface/95 border border-outline text-on-surface">
          SKU: {sku}
        </span>
      </div>

      {/* Caption of Current Angle / Video */}
      <p className="text-label-md text-on-surface-subtle bg-surface-canvas border border-outline rounded px-3 py-2 flex items-center justify-between gap-2">
        <span>
          {showingVideo
            ? videoCaption || `Video hướng dẫn lắp đặt & vận hành ${productName}`
            : `Hình minh họa · ${activeSlide?.caption || productName}`}
        </span>
        {!showingVideo && activeSlide && productThumbnail(activeSlide.url)!==activeSlide.url && (
          <a className="shrink-0 inline-flex items-center min-h-11 font-semibold text-primary" target="_blank" rel="noopener noreferrer" href={activeSlide.url}>Ảnh gốc ↗</a>
        )}
      </p>

      {/* Multi-Angle Thumbnails + Optional Video Tile */}
      {(slides.length > 1 || videoInfo) && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
          {slides.map((slide, idx) => {
            const isSelected = !showingVideo && idx === activeIndex;
            return (
              <button
                key={`${slide.url}-${idx}`}
                type="button"
                onClick={() => {
                  setShowingVideo(false);
                  setActiveIndex(idx);
                }}
                className={`group rounded overflow-hidden border text-left transition-colors ${
                  isSelected
                    ? "border-2 border-primary ring-1 ring-primary/30"
                    : "border-outline hover:border-primary"
                }`}
              >
                <div className="aspect-[4/3] bg-surface-subtle overflow-hidden">
                  <img
                    src={productThumbnail(slide.url)}
                    alt=""
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <span className="block px-2 py-1 text-label-sm text-on-surface-subtle truncate bg-surface">
                  {slide.caption}
                </span>
              </button>
            );
          })}

          {videoInfo && (
            <button
              type="button"
              onClick={() => setShowingVideo(true)}
              className={`rounded overflow-hidden border text-left transition-colors flex flex-col justify-between ${
                showingVideo
                  ? "border-2 border-primary ring-1 ring-primary/30 bg-primary-container"
                  : "border-outline hover:border-primary bg-surface-canvas"
              }`}
            >
              <div className="aspect-[4/3] flex flex-col items-center justify-center gap-1 text-primary">
                <span aria-hidden="true" className="material-symbols-outlined text-[32px]">play_circle</span>
                <span className="text-label-sm font-semibold">Xem video</span>
              </div>
              <span className="block px-2 py-1 text-label-sm text-on-surface-subtle truncate bg-surface w-full border-t border-outline">
                Video vận hành
              </span>
            </button>
          )}
        </div>
      )}

      {!videoInfo && (
        <div className="text-label-md text-on-surface-muted flex items-center justify-between gap-2 px-1">
          <span>Cần xem trình diễn vận hành trực tiếp của thiết bị này?</span>
          <Link
            href={`/lien-he?nhu-cau=PRODUCT&muc=${encodeURIComponent(`Demo vận hành ${productName}`)}`}
            className="text-primary font-medium hover:underline whitespace-nowrap"
          >
            Đặt lịch demo trực tuyến →
          </Link>
        </div>
      )}
    </div>
  );
}
