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
    await page.waitForTimeout(2000);

    // Fill contact form fields (using react-hook-form register names)
    await page.fill('input[name="firstName"]', 'สมชาย');
    await page.fill('input[name="lastName"]', 'ทดสอบ');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="phone"]', '0899999999');

    // Subject is a <select>, not an <input> — use selectOption
    await page.selectOption('select[name="subject"]', 'สอบถามข้อมูลทั่วไป');

    // Message is a <textarea>
    await page.fill('textarea[name="message"]', 'ต้องการสอบถามรายละเอียดเพิ่มเติมครับ');

    // Submit
    await page.click('button[type="submit"]');

    // Wait for success — toast message
    await expect(page.getByText(/สำเร็จ|ส่งข้อความ/i).first()).toBeVisible({ timeout: 5_000 });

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
    await page.waitForTimeout(2000);

    await page.fill('input[name="firstName"]', 'สมชาย');
    await page.fill('input[name="lastName"]', 'ทดสอบ');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('textarea[name="message"]', 'ข้อความทดสอบ');

    // Click submit — button should become disabled during submission
    const submitBtn = page.locator('button[type="submit"]');
    await submitBtn.click();

    // During submission the button should be disabled
    await expect(submitBtn).toBeDisabled({ timeout: 2_000 });

    // Wait for response
    await page.waitForTimeout(2000);

    // Only 1 API call should have been made
    expect(callCount).toBe(1);
  });
});
