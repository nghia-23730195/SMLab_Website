import { expect, test } from "@playwright/test";
import { openClean } from "./helpers";

const PAGES = ["/", "/san-pham", "/linh-kien", "/tu-van-mo-hinh", "/giai-phap", "/dich-vu", "/in-3d", "/gioi-thieu", "/lien-he", "/tai-nguyen", "/bao-hanh", "/chinh-sach-du-lieu", "/showroom", "/tro-ly-stem", "/dat-lich"];

test.describe("Các trang công khai", () => {
  for (const path of PAGES) {
    test(`${path} mở được, có đúng 1 tiêu đề chính và không lỗi JavaScript`, async ({ page }) => {
      const { response, errors } = await openClean(page, path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page).toHaveTitle(/SM-LAB/);
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical, "Thiếu canonical").toBeTruthy();
      expect(errors).toEqual([]);
    });
  }

  test("Trang không tồn tại trả về 404 và có lối quay lại", async ({ page }) => {
    const { response } = await openClean(page, "/trang-khong-ton-tai-qa");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("link", { name: /Danh mục|Trang chủ/ }).first()).toBeVisible();
  });

  test("Favicon, robots.txt và sitemap.xml có sẵn", async ({ request }) => {
    expect((await request.get("/icon.png")).status()).toBe(200);
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toMatch(/Disallow: \/admin/);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("<loc>");
  });

  test("Máy chủ gửi kèm các thiết lập bảo mật", async ({ request }) => {
    const res = await request.get("/");
    const h = res.headers();
    expect(h["x-frame-options"]).toBeTruthy();
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["x-powered-by"]).toBeUndefined();
  });
});
