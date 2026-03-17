// test/integration/profile-edit.spec.ts
// #45 INT — แก้ไข Profile ผู้ใช้
import { test, expect } from '@playwright/test';

const MOCK_USER = {
  id: 'user-001',
  email: 'somchai@example.com',
  firstName: 'สมชาย',
  lastName: 'ใจดี',
  phone: '0812345678',
  role: 'CUSTOMER',
  status: 'ACTIVE',
  createdAt: '2025-01-15T00:00:00.000Z',
};

const UPDATED_USER = {
  ...MOCK_USER,
  firstName: 'สมศรี',
  lastName: 'มีสุข',
};

test.describe('#45 INT — แก้ไข Profile ผู้ใช้', () => {
  test.beforeEach(async ({ page }) => {
    // Mock authenticated user
    await page.route('**/api/users/me', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(MOCK_USER),
        });
      } else if (route.request().method() === 'PATCH') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(UPDATED_USER),
        });
      }
    });

    // Mock bookings (empty for profile page)
    await page.route('**/api/bookings/my-bookings*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });
  });

  test('should load and display initial profile values', async ({ page }) => {
    await page.goto('/profile');
    // Use getByRole to be more specific and avoid strict mode violations
    await expect(page.getByRole('heading', { name: /สมชาย/ })).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText('somchai@example.com').first()).toBeVisible();
  });

  test('should enter edit mode and save successfully', async ({ page }) => {
    await page.goto('/profile');
    await page.waitForTimeout(2000);

    // Click edit button
    await page.getByText('แก้ไข').click();

    // Find the firstName input — it's the first input in edit mode
    const inputs = page.locator('input');
    const firstNameInput = inputs.first();
    await firstNameInput.clear();
    await firstNameInput.fill('สมศรี');

    const lastNameInput = inputs.nth(1);
    await lastNameInput.clear();
    await lastNameInput.fill('มีสุข');

    // Click save
    await page.getByText('บันทึก').click();

    // Should show success toast
    await expect(page.getByText('บันทึกข้อมูลสำเร็จ')).toBeVisible({ timeout: 5_000 });
  });

  test('should cancel edit mode without saving', async ({ page }) => {
    await page.goto('/profile');
    await page.waitForTimeout(2000);

    // Click edit
    await page.getByText('แก้ไข').click();

    // Modify field
    const firstNameInput = page.locator('input').first();
    await firstNameInput.clear();
    await firstNameInput.fill('ทดสอบ');

    // Click cancel
    await page.getByText('ยกเลิก').click();

    // Original name should still be displayed (heading in view mode)
    await expect(page.getByRole('heading', { name: /สมชาย/ })).toBeVisible();
  });
});
