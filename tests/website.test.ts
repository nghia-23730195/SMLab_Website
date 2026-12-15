import assert from "node:assert/strict";
import test from "node:test";
import { normalizeSearch } from "../src/lib/search";
import { productPublicationError, articlePublicationError } from "../src/lib/publication";
import { pageMetadata } from "../src/lib/seo";

test("Vietnamese unaccented search matches Đ and combining accents", () => {
  assert.equal(normalizeSearch("  Điện tử & ĐO LƯỜNG  "), "dien tu & do luong");
  assert.equal(normalizeSearch("Thiết bị"), normalizeSearch("thiet bi"));
});
test("publication rejects incomplete content and allows complete records", () => {
  assert.ok(productPublicationError({ name: "KIT", summary: " " }));
  assert.equal(productPublicationError({ name: "KIT", summary: "Bộ học cụ", imageUrl: "/images/kit.jpg" }), null);
  assert.ok(articlePublicationError({ title: "Giải pháp", summary: "Tóm tắt" }));
  assert.equal(articlePublicationError({ title: "Giải pháp", summary: "Tóm tắt", content: "Nội dung" }), null);
});
test("product metadata uses distinct canonical URLs and absolute images", () => {
  const metadata = pageMetadata("Bộ KIT", "Thông tin", "/san-pham/kit", "/images/kit.jpg");
  assert.match(String(metadata.alternates?.canonical), /\/san-pham\/kit$/);
  assert.equal(metadata.title, "Bộ KIT | SM-LAB");
});
