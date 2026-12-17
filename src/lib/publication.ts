export function productPublicationError(p: { name?: string; category?: string; priceVnd?: number; summary?: string; imageUrl?: string | null }): string | null {
  if (!p.name?.trim() || !p.summary?.trim() || !p.imageUrl?.trim()) return "Cần tên, mô tả ngắn và ảnh sản phẩm trước khi xuất bản.";
  if (p.category === "COMPONENT" && !(Number(p.priceVnd) > 0)) return "Cần có giá bán trước khi xuất bản linh kiện.";
  return null;
}
export function articlePublicationError(a: { title?: string; summary?: string; content?: string }): string | null {
  if (!a.title?.trim() || !a.summary?.trim() || !a.content?.trim()) return "Cần tiêu đề, tóm tắt và nội dung trước khi xuất bản.";
  return null;
}
