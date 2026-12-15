import type { Metadata } from "next";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://smlabvn.com";

export function pageMetadata(
  title: string,
  description: string,
  path: string,
  image?: string | null
): Metadata {
  const fullTitle = title.includes("SM-LAB") ? title : `${title} | SM-LAB`;
  const canonicalUrl = new URL(path, siteUrl).href;
  const ogImageUrl = new URL(
    image || "/opengraph-image.png",
    siteUrl
  ).href;

  return {
    title: fullTitle,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      siteName: "SM-LAB",
      locale: "vi_VN",
      type: "website",
      images: [{ url: ogImageUrl, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImageUrl],
    },
  };
}
