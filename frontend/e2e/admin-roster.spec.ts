import { test, expect } from '@playwright/test';

test.describe('Admin Customer Roster', () => {
  const tourId = 'test-tour-id';
  const scheduleId = 'test-schedule-id';
  const adminEmail = 'admin@tourthaihub.com';
  const adminPassword = 'Admin@1234';

  test.beforeEach(async ({ page }) => {
    // 1. Mock necessary APIs for the authenticated layout/page
    await page.route('**/api/users/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'admin-id',
          email: adminEmail,
          role: 'ADMIN',
          firstName: 'Admin',
          lastName: 'Test',
        }),
      });
    });

    await page.route(`**/api/tours/${tourId}`, async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            id: tourId,
            name: 'Test Tour',
          }),
        });
      });

    // 2. Perform Real Login
    await page.goto('http://localhost:3010/login');
    await page.fill('input[type="email"]', adminEmail);
    await page.fill('input[type="password"]', adminPassword);
    
    // Mock the login API call
    await page.route('**/api/auth/login', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ message: 'Login successful' }),
            headers: {
                'set-cookie': 'access_token=mock-token; Path=/; HttpOnly',
            }
        });
    });

    await page.click('button[type="submit"]');
    
    // Wait for redirect to happen
    await page.waitForURL('**/admin/tours*');

    // 3. Mock the schedules API for the target page
    await page.route(`**/api/tours/${tourId}/schedules`, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: scheduleId,
            startDate: new Date().toISOString(),
            maxSeats: 20,
            bookedSeats: 0,
            status: 'AVAILABLE',
            version: 1,
          },
        ]),
      });
    });
  });

  test('should show empty state when schedule has no bookings', async ({ page }) => {
    // Mock empty attendees response
    await page.route(`**/api/admin/schedules/${scheduleId}/attendees*`, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: [],
          meta: { page: 1, limit: 20, total: 0, totalPages: 0 },
        }),
      });
    });

    await page.goto(`http://localhost:3010/admin/tours?tourId=${tourId}`);
    
    await page.waitForTimeout(2000);
    await page.click('[data-testid="expand-schedule-btn"]');

    await expect(page.getByText('ยังไม่มีผู้เดินทาง')).toBeVisible();
    await expect(page.getByText('ไม่มีข้อมูลการจองสำหรับรอบการเดินทางนี้')).toBeVisible();
  });

  test('should show error banner when attendees API returns 500', async ({ page }) => {
    // Mock 500 error response
    await page.route(`**/api/admin/schedules/${scheduleId}/attendees*`, async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Internal Server Error' }),
      });
    });

    await page.goto(`http://localhost:3010/admin/tours?tourId=${tourId}`);
    
    await page.waitForTimeout(2000);
    await page.click('[data-testid="expand-schedule-btn"]');

    await expect(page.getByText('โหลดรายชื่อผู้เดินทางล้มเหลว')).toBeVisible();
  });
});
