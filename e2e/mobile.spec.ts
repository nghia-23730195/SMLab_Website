import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll, openClean } from "./helpers";

test.describe("Điện thoại", () => {
  for (const path of ["/", "/san-pham", "/lien-he", "/in-3d"]) {
    test(`${path} không tràn ngang`, async ({ page }) => {
      await openClean(page, path);
      await expectNoHorizontalScroll(page);
    });
  }

  test("Thanh liên hệ nhanh hiển thị và có nút Báo giá", async ({ page }) => {
    await openClean(page, "/");
    const bar = page.getByRole("navigation", { name: "Liên hệ nhanh" });
    await expect(bar).toBeVisible();
    await expect(bar.getByRole("link", { name: /Báo giá/ })).toHaveAttribute("href", "/lien-he");
    const tel = bar.getByRole("link", { name: /Gọi ngay/ });
    if (await tel.count()) await expect(tel).toHaveAttribute("href", /^tel:\+?\d{9,12}$/);
  });

  test("Các nút chính đủ lớn để chạm (≥ 44px)", async ({ page }) => {
    await openClean(page, "/san-pham");
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("#main-content button, #main-content select, header button, header a")]
        .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && (r.height < 44 || r.width < 44); })
        .map((e) => (e.innerText || e.getAttribute("aria-label") || e.tagName).trim().slice(0, 30))
    );
    expect(small).toEqual([]);
  });
});
