import { expect, test } from "@playwright/test";
import { openClean } from "./helpers";

test.describe("Form liên hệ", () => {
  test.beforeEach(async ({ page }) => {
    await openClean(page, "/lien-he");
  });

  test("Không gửi khi để trống họ tên và số điện thoại", async ({ page }) => {
    let posted = false;
    page.on("request", (r) => { if (r.method() === "POST" && r.url().includes("/api/leads")) posted = true; });
    await page.locator("form button[type=submit]").last().click();
    await page.waitForTimeout(500);
    expect(posted).toBe(false);
  });

  test("Từ chối số điện thoại không hợp lệ", async ({ page }) => {
    await page.getByPlaceholder("Nguyễn Văn A").fill("Kiểm thử Tự động");
    await page.getByPlaceholder("09xx xxx xxx").fill("abcdefghij");
    const responses: number[] = [];
    page.on("response", (r) => { if (r.url().includes("/api/leads")) responses.push(r.status()); });
    await page.locator("form button[type=submit]").last().click();
    await page.waitForTimeout(1000);
    expect(responses.every((s) => s >= 400)).toBe(true);
    await expect(page.getByText(/Đã ghi nhận yêu cầu/)).toHaveCount(0);
  });

  test("API từ chối số điện thoại sai ngay cả khi gọi trực tiếp", async ({ request }) => {
    const res = await request.post("/api/leads", {
      data: { contactName: "Kiểm thử", phone: "++++++++++", interestType: "PRODUCT" },
    });
    expect(res.status()).toBeGreaterThanOrEqual(400);
  });

  test("Gửi hợp lệ hiển thị mã yêu cầu", async ({ page }) => {
    // Chờ form nhận vé chống spam (form-guard) và không gửi quá nhanh.
    await page.waitForTimeout(3500);
    // Số điện thoại mới mỗi lần chạy, vì form chặn gửi trùng cùng số trong 24 giờ.
    const phone = "09" + String(Date.now()).slice(-8);
    await page.getByPlaceholder("Nguyễn Văn A").fill("Kiểm thử Tự động E2E " + phone.slice(-4));
    await page.getByPlaceholder("09xx xxx xxx").fill(phone);
    await page.locator("form button[type=submit]").last().click();
    await expect(page.getByText(/Đã ghi nhận yêu cầu LD-\d{4}-\d+/)).toBeVisible({ timeout: 15_000 });
  });
});
