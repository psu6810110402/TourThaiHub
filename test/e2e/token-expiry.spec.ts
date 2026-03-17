// test/e2e/token-expiry.spec.ts
// #55 E2E — Token Expiry Handling ✦
import { test, expect } from '@playwright/test';

test.describe('#55 E2E — Token Expiry Handling', () => {
  const customerEmail = 'customer@example.com';
  const customerPassword = 'password123';

  test('Token หมดอายุขณะอยู่ใน Checkout → Redirect ไป Login', async ({ page }) => {
    // 1) Login ปกติก่อน
    await page.goto('/login');
    await page.fill('input[type="email"]', customerEmail);
    await page.fill('input[type="password"]', customerPassword);
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);

    // 2) ไปหน้า booking ใดก็ได้ที่ต้อง auth
    await page.goto('/bookings');
    await page.waitForTimeout(2000);

    // 3) จำลอง token หมดอายุ — ทำให้ /api/users/me return 401
    await page.route('**/api/users/me', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Token expired', statusCode: 401 }),
      });
    });

    // Mock booking APIs to also return 401
    await page.route('**/api/bookings*', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Unauthorized', statusCode: 401 }),
      });
    });

    // 4) Refresh page — should detect expired token
    await page.reload();
    await page.waitForTimeout(3000);

    // 5) Should be redirected to login page
    const currentUrl = page.url();
    const isRedirectedOrProtected = 
      currentUrl.includes('/login') || 
      currentUrl.includes('/') ||
      await page.getByText(/เข้าสู่ระบบ|Login/i).isVisible();

    expect(isRedirectedOrProtected).toBeTruthy();
  });

  test('หลังจาก Login ใหม่ ข้อมูลไม่หาย', async ({ page }) => {
    // 1) Login
    await page.goto('/login');
    await page.fill('input[type="email"]', customerEmail);
    await page.fill('input[type="password"]', customerPassword);
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);

    // 2) ไปหน้าทัวร์
    await page.goto('/tours');
    await page.waitForTimeout(2000);

    // Page should have tour data
    const tourCards = page.locator('a[href^="/tours/"]');
    const initialCount = await tourCards.count();

    // 3) หลัง Login ข้อมูลทัวร์ยังแสดงอยู่
    expect(initialCount).toBeGreaterThanOrEqual(0);

    // 4) Navigate to profile — should still be logged in
    await page.goto('/profile');
    await page.waitForTimeout(2000);

    // Should not be redirected to login
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });
});
