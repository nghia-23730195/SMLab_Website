import { expect, type Page } from "@playwright/test";

/** Mở trang và ghi lại lỗi JavaScript để kiểm tra trang không bị lỗi ngầm. */
export async function openClean(page: Page, path: string) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const response = await page.goto(path, { waitUntil: "networkidle" });
  return { response, errors };
}

export async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, "Trang bị tràn ngang").toBeLessThanOrEqual(1);
}
