// test/integration/tour-detail.spec.ts
// #44 INT — TourDetail Page
import { test, expect } from '@playwright/test';

const MOCK_TOUR = {
  id: 'tour-001',
  name: 'แพ็กเกจเกาะสิมิลัน 3 วัน 2 คืน',
  description: 'ทัวร์ดำน้ำตื้นเกาะสิมิลัน สวยที่สุดในอันดามัน',
  price: 4990,
  duration: '3 วัน 2 คืน',
  location: 'พังงา',
  province: 'PHANG_NGA',
  region: 'SOUTH',
  type: 'PACKAGE',
  images: ['https://images.unsplash.com/photo-1537953391147-f459c0ec2ad1'],
  averageRating: 4.5,
  reviewCount: 23,
  isActive: true,
  schedules: [
    {
      id: 'sch-001',
      startDate: new Date(Date.now() + 7 * 86400000).toISOString(),
      endDate: new Date(Date.now() + 9 * 86400000).toISOString(),
      maxSeats: 20,
      bookedSeats: 5,
      price: 4990,
      status: 'AVAILABLE',
    },
  ],
};

const MOCK_REVIEWS = {
  data: [
    {
      id: 'rev-001',
      rating: 5,
      comment: 'ทัวร์ดีมาก น้ำใสมากๆ',
      user: { firstName: 'สมชาย', lastName: 'ใจดี' },
      createdAt: new Date().toISOString(),
    },
    {
      id: 'rev-002',
      rating: 4,
      comment: 'บริการดี อาหารอร่อย',
      user: { firstName: 'สมหญิง', lastName: 'รักสุข' },
      createdAt: new Date().toISOString(),
    },
  ],
  meta: { total: 2, page: 1, limit: 10, totalPages: 1 },
};

test.describe('#44 INT — TourDetail Page', () => {
  test.beforeEach(async ({ page }) => {
    // Mock tour detail API
    await page.route('**/api/tours/tour-001', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_TOUR),
      });
    });

    // Mock reviews API
    await page.route('**/api/reviews?tourId=tour-001*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_REVIEWS),
      });
    });

    // Mock auth (not logged in)
    await page.route('**/api/users/me', async (route) => {
      await route.fulfill({ status: 401, body: JSON.stringify({ message: 'Unauthorized' }) });
    });
  });

  test('should render tour name and description', async ({ page }) => {
    await page.goto('/tours/tour-001');
    await expect(page.getByText('แพ็กเกจเกาะสิมิลัน 3 วัน 2 คืน')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText('3 วัน 2 คืน')).toBeVisible();
  });

  test('should display rating stars and review count', async ({ page }) => {
    await page.goto('/tours/tour-001');
    await expect(page.getByText('4.5')).toBeVisible({ timeout: 10_000 });
    // Review count or review section
    const reviewText = page.getByText(/23|รีวิว/);
    await expect(reviewText.first()).toBeVisible();
  });

  test('should display reviews from API', async ({ page }) => {
    await page.goto('/tours/tour-001');
    await expect(page.getByText('ทัวร์ดีมาก น้ำใสมากๆ')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText('บริการดี อาหารอร่อย')).toBeVisible();
  });

  test('should not crash when no schedules available', async ({ page }) => {
    // Override with empty schedules
    await page.route('**/api/tours/tour-001', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ...MOCK_TOUR, schedules: [] }),
      });
    });

    await page.goto('/tours/tour-001');
    await expect(page.getByText('แพ็กเกจเกาะสิมิลัน 3 วัน 2 คืน')).toBeVisible({ timeout: 10_000 });
    // Page should still render — no crash
    await expect(page.locator('h1, h2').first()).toBeVisible();
  });
});
