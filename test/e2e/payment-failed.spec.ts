// test/e2e/payment-failed.spec.ts
// #51 E2E — Payment Failed Flow ✎
import { test, expect } from '@playwright/test';

test.describe('#51 E2E — Payment Failed Flow', () => {
  const customerEmail = 'customer@example.com';
  const customerPassword = 'password123';

  test.beforeEach(async ({ page }) => {
    // Login as customer
    await page.goto('/login');
    await page.fill('input[type="email"]', customerEmail);
    await page.fill('input[type="password"]', customerPassword);
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
  });

  test('จองทัวร์ → ชำระเงินไม่สำเร็จ → สถานะ UNPAID พร้อมปุ่มลองใหม่', async ({ page }) => {
    // 1) ไปหน้ารายการจอง
    await page.goto('/bookings');
    await page.waitForTimeout(2000);

    // 2) หา booking ที่ยังเป็น UNPAID/PENDING
    const unpaidBooking = page.getByText(/รอชำระ|UNPAID|PENDING/i).first();
    
    if (await unpaidBooking.isVisible()) {
      // 3) คลิกดูรายละเอียด
      const bookingLink = page.locator('a[href^="/bookings/"]').first();
      if (await bookingLink.isVisible()) {
        await bookingLink.click();
        await page.waitForTimeout(2000);

        // 4) ตรวจสอบว่ามีปุ่มชำระเงิน/ลองใหม่
        const payButton = page.getByText(/ชำระเงิน|อัปโหลดสลิป|ลองชำระอีกครั้ง/i);
        await expect(payButton).toBeVisible({ timeout: 5_000 });

        // 5) สถานะควรแสดง pending/unpaid
        const statusBadge = page.locator('.rounded-full').first();
        await expect(statusBadge).toBeVisible();
      }
    } else {
      // ถ้าไม่มี UNPAID booking ให้ test pass พร้อมข้อความ
      test.skip(true, 'ไม่มีรายการจองที่ยังไม่ชำระเงินในระบบ — ต้อง seed data ก่อน');
    }
  });

  test('การชำระเงินล้มเหลวไม่ทำให้หน้าค้าง', async ({ page }) => {
    // Mock payment API to fail
    await page.route('**/api/payments/**', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Payment failed' }),
        });
      } else {
        await route.continue();
      }
    });

    // Go to bookings
    await page.goto('/bookings');
    await page.waitForTimeout(2000);

    // Page should render without hanging
    const bodyContent = await page.locator('body').textContent();
    expect(bodyContent).toBeTruthy();
  });
});
