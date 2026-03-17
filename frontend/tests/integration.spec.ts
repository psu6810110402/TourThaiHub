import { test, expect } from '@playwright/test';

test.describe('Authentication INT tests', () => {
  test('38: Authentication (Login สำเร็จ)', async ({ page }) => {
    await page.route('**/api/auth/login', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          user: { id: '1', email: 'test@example.com', firstName: 'Test', lastName: 'User', role: 'CUSTOMER' }
        })
      });
    });

    await page.route('**/api/users/me', async route => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({ data: { id: '1', email: 'test@example.com', firstName: 'Test', lastName: 'User', role: 'CUSTOMER' } })
      });
    });

    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    await page.getByTestId('login-email').fill('test@example.com');
    await page.getByTestId('login-password').fill('Password123!');
    await page.getByTestId('login-submit').click();

    await expect(page).toHaveURL('/', { timeout: 10000 });
  });

  test('39: Authentication Error (Login ล้มเหลว)', async ({ page }) => {
    const errorMsg = 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';
    await page.route('**/api/auth/login', async route => {
      await route.fulfill({
        status: 401,
        body: JSON.stringify({ message: errorMsg })
      });
    });

    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    await page.getByTestId('login-email').fill('wrong@example.com');
    await page.getByTestId('login-password').fill('WrongPass');
    await page.getByTestId('login-submit').click();

    await expect(page.getByTestId('login-error')).toBeVisible({ timeout: 10000 });
  });
});

test.describe('Tour Search INT tests', () => {
  test('40: ค้นหาทัวร์ (พบผลลัพธ์)', async ({ page }) => {
    await page.route('**/api/tours?all=true', async route => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({
          data: [
            { id: '1', name: 'ภูเก็ต ทริป 1', price: 1000, region: 'SOUTH' },
            { id: '2', name: 'ภูเก็ต ทริป 2', price: 2000, region: 'SOUTH' }
          ]
        })
      });
    });

    await page.goto('/tours');
    await page.waitForLoadState('networkidle');
    const searchInput = page.locator('input[placeholder*="ค้นหา"]');
    await searchInput.waitFor({ state: 'visible' });
    await searchInput.fill('ภูเก็ต');
    
    await expect(page.getByText('ภูเก็ต ทริป 1')).toBeVisible({ timeout: 10000 });
  });

  test('41: ค้นหาทัวร์ (ไม่พบผลลัพธ์)', async ({ page }) => {
    await page.route('**/api/tours?all=true', async route => {
      await route.fulfill({ status: 200, body: JSON.stringify({ data: [] }) });
    });

    await page.goto('/tours');
    await page.waitForLoadState('networkidle');
    const searchInput = page.locator('input[placeholder*="ค้นหา"]');
    await searchInput.waitFor({ state: 'visible' });
    await searchInput.fill('zzz');

    await expect(page.getByText(/ไม่พบรายการที่คุณค้นหา/i)).toBeVisible({ timeout: 10000 });
  });
});

test.describe('Booking INT tests', () => {
    test.beforeEach(async ({ page }) => {
        await page.route('**/api/users/me', async route => {
            await route.fulfill({
                status: 200,
                body: JSON.stringify({ data: { id: '1', email: 'test@example.com', firstName: 'Test', lastName: 'User', role: 'CUSTOMER', status: 'ACTIVE' } })
            });
        });
        await page.goto('/test-booking');
        await page.waitForLoadState('networkidle');
    });

    test('42: ใช้โค้ดส่วนลด 500', async ({ page }) => {
        await page.getByTestId('contact-name').fill('Test User');
        await page.getByTestId('contact-phone').fill('0812345678');
        await page.getByTestId('contact-email').fill('test@example.com');
        await page.getByTestId('attendees-submit').click();

        await page.getByTestId('promo-input').waitFor({ state: 'visible' });
        await page.getByTestId('promo-input').fill('SAVE500');
        await page.getByTestId('promo-apply-btn').click();

        await expect(page.getByTestId('promo-success')).toBeVisible({ timeout: 10000 });
    });

    test('43: Zustand State ข้าม Component (Price Calc)', async ({ page }) => {
        await page.getByTestId('contact-name').fill('Test User');
        await page.getByTestId('contact-phone').fill('0812345678');
        await page.getByTestId('contact-email').fill('test@example.com');
        await page.getByTestId('attendees-submit').click();

        await expect(page.getByText(/วันเดินทางและโค้ดส่วนลด/i)).toBeVisible({ timeout: 10000 });
    });
});
