// Use smaller gallery assets while preserving the original URLs for full-size viewing.
export function productThumbnail(url: string) {
  return url === "/images/products/sml-kit-iot01.png"
    ? "/images/products/sml-kit-iot01-card.webp"
    : url === "/images/products/sml-kit-iot01-detail.jpg"
      ? "/images/products/sml-kit-iot01-detail.webp"
      : companyPhoto(url);
}

const photos = new Map([
  "workshop-electronics-3d", "engineering-team", "stem-lab-deployment",
].map(name => ["/images/company/" + name + ".jpg", "/images/company/" + name + ".webp"]))

export function companyPhoto(url: string) {
  return photos.get(url) ?? url
}
