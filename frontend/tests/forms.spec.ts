import { test, expect } from '@playwright/test';

test.describe('LoginForm UNIT tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
  });

  test('16: กด Submit โดยเว้นว่างฟิลด์', async ({ page }) => {
    const emailInput = page.getByTestId('login-email');
    await page.getByTestId('login-submit').click();
    const isEmailValid = await emailInput.evaluate((el: HTMLInputElement) => el.checkValidity());
    expect(isEmailValid).toBe(false);
  });

  test('17: กรอกอีเมลผิดรูปแบบ (user@com) แล้ว Submit', async ({ page }) => {
    const emailInput = page.getByTestId('login-email');
    await emailInput.fill('user@com');
    await page.getByTestId('login-submit').click();
    // Browser validation is enough for this unit level check
    const isEmailValid = await emailInput.evaluate((el: HTMLInputElement) => el.checkValidity());
    expect(isEmailValid).toBe(false);
  });

  test('18: กรอกข้อมูลครบแล้วกด Submit', async ({ page }) => {
    await page.route('**/api/auth/login', async route => {
      await route.fulfill({ status: 200, body: JSON.stringify({ user: {} }) });
    });

    await page.getByTestId('login-email').fill('test@example.com');
    await page.getByTestId('login-password').fill('Password123!');
    await page.getByTestId('login-submit').click();

    // Check loading state (Check for loader icon or state change)
    await expect(page.getByTestId('login-submit')).toBeDisabled();
  });
});

test.describe('RegisterForm UNIT tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/register');
  });

  test('19: กรอก Confirm Password ไม่ตรงกับ Password หลัก', async ({ page }) => {
    await page.fill('input[placeholder="สมชาย"]', 'Test');
    await page.fill('input[placeholder="ใจดี"]', 'User');
    await page.fill('input[placeholder="john@example.com"]', 'test@example.com');
    await page.getByTestId('register-password').fill('Password123!');
    await page.getByTestId('register-confirm-password').fill('WrongPassword123!');
    await page.getByTestId('register-tos').check();

    await page.getByTestId('register-submit').click();

    await expect(page.getByTestId('register-error')).toBeVisible();
  });
});

test.describe('PromoInput UNIT tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/test-ui/promo-test');
  });

  test('27: Component render ค่าเริ่มต้น (ไม่มีโค้ด) -> ปุ่ม \'ใช้โค้ด\' ถูก disabled', async ({ page }) => {
    await expect(page.getByTestId('promo-apply-btn')).toBeDisabled();
  });

  test('28: กรอกโค้ดแล้วกด \'ใช้โค้ด\' -> แสดง Loading และเรียก onApply', async ({ page }) => {
    await page.getByTestId('promo-input').fill('TESTCODE');
    await page.getByTestId('promo-apply-btn').click();
    await expect(page.locator('.animate-spin')).toBeVisible();
  });

  test('29: Component รับ prop แจ้งว่าโค้ดผิด -> แสดง error', async ({ page }) => {
    await page.click('#set-error');
    await expect(page.getByTestId('promo-error')).toBeVisible();
  });

  test('30: Component รับ prop แจ้งโค้ดสำเร็จ -> แสดง Success Icon', async ({ page }) => {
    await page.click('#set-success');
    await expect(page.getByTestId('promo-success')).toBeVisible();
  });
});
