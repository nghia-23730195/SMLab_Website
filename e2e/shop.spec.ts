import { expect, test } from "@playwright/test";
import { openClean } from "./helpers";

test.describe("Cửa hàng linh kiện và giỏ hàng", () => {
  test("Trang Linh kiện mở được và có ô tìm kiếm", async ({ page }) => {
    const { response, errors } = await openClean(page, "/linh-kien");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: "Linh kiện điện tử" })).toBeVisible();
    await expect(page.getByRole("searchbox")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("Giỏ hàng trống có lối dẫn sang linh kiện", async ({ page }) => {
    await openClean(page, "/gio-hang");
    await expect(page.getByText("Giỏ hàng đang trống")).toBeVisible();
    await expect(page.getByRole("link", { name: "Xem linh kiện" })).toHaveAttribute("href", "/linh-kien");
  });

  test("Trang theo dõi đơn không mở khi thiếu mã truy cập", async ({ page }) => {
    const { response } = await openClean(page, "/don-hang/DH-2026-001");
    expect(response?.status()).toBe(404);
  });

  test("API đặt hàng từ chối khi không có vé chống spam", async ({ request }) => {
    const res = await request.post("/api/shop/orders", {
      data: { contactName: "Kiểm thử", phone: "0912345678", shippingMethod: "PICKUP_WORKSHOP", paymentMethod: "COD", items: [{ sku: "X", qty: 1 }] },
    });
    expect(res.status()).toBeGreaterThanOrEqual(400);
  });

  test("API cập nhật đơn yêu cầu đăng nhập", async ({ request }) => {
    const res = await request.patch("/api/shop/orders", { data: { id: "x", status: "CONFIRMED" } });
    expect(res.status()).toBe(401);
  });

  test("Đặt mua linh kiện từ đầu đến cuối", async ({ page }) => {
    await openClean(page, "/linh-kien");
    const addButtons = page.getByRole("button", { name: /Thêm vào giỏ|Đặt trước/ });
    test.skip(!(await addButtons.count()), "Chưa có linh kiện nào được xuất bản có giá");

    await addButtons.first().click();
    await expect(page.getByRole("link", { name: /Giỏ hàng \(1\)/ })).toBeVisible();
    await openClean(page, "/gio-hang");
    await expect(page.getByRole("button", { name: /Đặt hàng ·/ })).toBeEnabled();

    // Chờ vé chống spam, dùng số điện thoại mới mỗi lần vì đơn trùng bị chặn 24 giờ.
    await page.waitForTimeout(3500);
    const phone = "09" + String(Date.now()).slice(-8);
    await page.getByLabel("Họ và tên *").fill("Kiểm thử Tự động E2E");
    await page.getByPlaceholder("09xx xxx xxx").fill(phone);
    await page.getByRole("button", { name: /Đặt hàng ·/ }).click();
    await expect(page.getByRole("heading", { name: /Đã nhận đơn hàng DH-\d{4}-\d+/ })).toBeVisible({ timeout: 15_000 });

    await page.getByRole("link", { name: "Xem và theo dõi đơn hàng" }).click();
    await expect(page.getByRole("heading", { level: 1, name: /Đơn hàng DH-/ })).toBeVisible();
    await expect(page.getByText("Chờ xác nhận").first()).toBeVisible();
  });
});
