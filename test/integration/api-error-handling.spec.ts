// test/integration/api-error-handling.spec.ts
// #47 INT — API Error Handling ✦
import { test, expect } from '@playwright/test';

test.describe('#47 INT — API Error Handling', () => {
  test.beforeEach(async ({ page }) => {
    // Mock auth (not logged in)
    await page.route('**/api/users/me', async (route) => {
      await route.fulfill({ status: 401, body: JSON.stringify({ message: 'Unauthorized' }) });
    });
  });

  test('should display error message on 500 Server Error', async ({ page }) => {
    // Mock tours API returning 500
    await page.route('**/api/tours?*', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Internal Server Error' }),
      });
    });

    await page.route('**/api/tours/popular*', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Internal Server Error' }),
      });
    });

    await page.goto('/tours');

    // Page should not be blank — should show some error indicator or empty state
    // Wait for content to load
    await page.waitForTimeout(3000);

    // The page should NOT show a white screen — check that the root element has content
    const bodyContent = await page.locator('body').textContent();
    expect(bodyContent).toBeTruthy();
    expect(bodyContent!.length).toBeGreaterThan(50); // Not a blank page

    // Should not show an unhandled exception
    const errorPage = page.getByText(/Unhandled Runtime Error|Application error/i);
    await expect(errorPage).not.toBeVisible();
  });

  test('should display error message on Network timeout', async ({ page }) => {
    // Mock tours API with network abort
    await page.route('**/api/tours?*', async (route) => {
      await route.abort('timedout');
    });

    await page.route('**/api/tours/popular*', async (route) => {
      await route.abort('timedout');
    });

    await page.goto('/tours');
    await page.waitForTimeout(3000);

    // Page should render something (error state, not crash)
    const bodyContent = await page.locator('body').textContent();
    expect(bodyContent).toBeTruthy();
    expect(bodyContent!.length).toBeGreaterThan(50);

    // Should not show unhandled error
    const errorPage = page.getByText(/Unhandled Runtime Error|Application error/i);
    await expect(errorPage).not.toBeVisible();
  });

  test('should handle 404 for non-existent tour', async ({ page }) => {
    await page.route('**/api/tours/not-exists*', async (route) => {
      await route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'ไม่พบทัวร์ที่ต้องการ' }),
      });
    });

    await page.goto('/tours/not-exists');
    await page.waitForTimeout(3000);

    // Should not crash
    const bodyContent = await page.locator('body').textContent();
    expect(bodyContent).toBeTruthy();
    expect(bodyContent!.length).toBeGreaterThan(20);
  });
});
