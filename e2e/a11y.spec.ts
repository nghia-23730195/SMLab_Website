import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Quét khả năng truy cập tự động theo WCAG 2.1 AA.
for (const path of ["/", "/san-pham", "/lien-he", "/in-3d", "/tai-nguyen", "/giai-phap", "/dich-vu", "/showroom"]) {
  test(`${path} không có lỗi khả năng truy cập (WCAG 2.1 AA)`, async ({ page }) => {
    await page.goto(path, { waitUntil: "networkidle" });
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const summary = result.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.help}`);
    expect(summary).toEqual([]);
  });
}
