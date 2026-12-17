import { expect, test } from "@playwright/test";
import { openClean } from "./helpers";

test.describe("Tìm kiếm và danh sách báo giá", () => {
  test("Tìm không dấu ra đúng sản phẩm, từ khóa giữ trên đường dẫn", async ({ page }) => {
    await openClean(page, "/san-pham");
    const search = page.getByRole("searchbox").first();
    await search.fill("robot 6 bac");
    await expect(page).toHaveURL(/q=robot/);
    await expect(page.getByText(/Hiển thị\s*[1-9]\d*\s*\/\s*\d+/)).toBeVisible();
    await search.fill("khongcosanphamnay");
    await expect(page.getByText(/Hiển thị\s*0\s*\//)).toBeVisible();
  });

  test("Thêm sản phẩm vào báo giá rồi thấy trong trang Liên hệ", async ({ page }) => {
    await openClean(page, "/san-pham");
    const quoteButton = page.getByRole("button", { name: /Thêm báo giá/ }).first();
    test.skip(!(await quoteButton.count()), "Không còn sản phẩm theo luồng báo giá");
    await quoteButton.click();
    await openClean(page, "/lien-he");
    await expect(page.getByText(/Cần Báo giá \(1\)/i)).toBeVisible();
  });
});
