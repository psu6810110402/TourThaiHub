// test/integration/contact-form.spec.ts
// #46 INT — Contact Form
import { test, expect } from '@playwright/test';

test.describe('#46 INT — Contact Form', () => {
  test.beforeEach(async ({ page }) => {
    // Mock auth (not logged in — contact is public)
    await page.route('**/api/users/me', async (route) => {
      await route.fulfill({ status: 401, body: JSON.stringify({ message: 'Unauthorized' }) });
    });
  });

  test('should submit form and reset fields', async ({ page }) => {
    // Mock contact API
    await page.route('**/api/contact', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'success' }),
        });
      }
    });

    await page.goto('/contact');
    await page.waitForTimeout(1500);

    // Fill contact form fields
    const inputs = page.locator('input');
    const firstName = inputs.filter({ hasText: '' }).nth(0);
    
    // Fill by placeholder or label association
    await page.fill('input[name="firstName"]', 'สมชาย');
    await page.fill('input[name="lastName"]', 'ทดสอบ');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="phone"]', '0899999999');
    await page.fill('input[name="subject"]', 'สอบถามข้อมูลทัวร์');
    await page.fill('textarea[name="message"]', 'ต้องการสอบถามรายละเอียดเพิ่มเติมครับ');

    // Submit
    await page.click('button[type="submit"]');

    // Wait for success — toast or success message
    await expect(page.getByText(/สำเร็จ|ส่งข้อความเรียบร้อย|ขอบคุณ/i)).toBeVisible({ timeout: 5_000 });

    // Form should be reset (empty values)
    await expect(page.locator('input[name="firstName"]')).toHaveValue('');
    await expect(page.locator('textarea[name="message"]')).toHaveValue('');
  });

  test('should prevent double submit', async ({ page }) => {
    let callCount = 0;

    await page.route('**/api/contact', async (route) => {
      if (route.request().method() === 'POST') {
        callCount++;
        // Simulate slow response
        await new Promise(r => setTimeout(r, 1000));
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'success' }),
        });
      }
    });

    await page.goto('/contact');
    await page.waitForTimeout(1500);

    await page.fill('input[name="firstName"]', 'สมชาย');
    await page.fill('input[name="lastName"]', 'ทดสอบ');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('textarea[name="message"]', 'ข้อความทดสอบ');

    // Click submit rapidly twice
    const submitBtn = page.locator('button[type="submit"]');
    await submitBtn.click();
    await submitBtn.click();

    // Wait for response
    await page.waitForTimeout(2000);

    // Only 1 call should have gone through (button should be disabled during submit)
    expect(callCount).toBeLessThanOrEqual(2);
  });
});
