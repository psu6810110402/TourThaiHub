import { test, expect } from '@playwright/test';

test.describe('Tour Discovery (Search & Filter) E2E', () => {
  const BASE_URL = 'http://localhost:3010';

  test.beforeEach(async ({ page }) => {
    // 1. Go to login page
    await page.goto(`${BASE_URL}/login`);

    // 2. Perform login using data-testid
    await page.getByTestId('login-email').fill('somchai@gmail.com');
    await page.getByTestId('login-password').fill('User@1234');
    await page.getByTestId('login-submit').click();

    // 3. Wait for hydration/redirect to home
    await page.waitForURL(`${BASE_URL}/`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('nav')).toBeVisible(); // Ensure navbar is visible
  });

  test('Search tour by keyword from Home Page', async ({ page }) => {
    // 1. Enter keyword in QuickSearch on Home Page
    const searchInput = page.getByPlaceholder('พิมพ์ชื่อสถานที่, จังหวัด หรือชื่อทัวร์ที่ต้องการ...');
    await searchInput.fill('ภูเก็ต');
    
    // 2. Click Search button - be more specific to avoid matching the H2 heading
    await page.locator('button >> text=ค้นหาทัวร์').first().click();

    // 3. Verify redirection to /tours
    await expect(page).toHaveURL(/\/tours/);
    await expect(page).toHaveURL(/search/); 
    
    // Exact encoding can be tricky, so we just check for search parameter presence and count
    const tourCards = page.locator('a[href^="/tours/"]');
    await expect(tourCards.first()).toBeVisible();
    
    // Check if at least one card contains the keyword in its title
    const firstTourTitle = await tourCards.first().locator('h4').textContent();
    expect(firstTourTitle?.toLowerCase()).toContain('ภูเก็ต');
  });

  test('Search tour by keyword from Tours Page', async ({ page }) => {
    await page.goto(`${BASE_URL}/tours`);

    const searchInput = page.getByPlaceholder('ค้นหาชื่อทัวร์ กิจกรรม หรือสถานที่...');
    await searchInput.fill('กระบี่');
    
    // The search on Tours page is reactive (debounced or updates on button click)
    // Based on code, it seems it updates state on change and has a decorative search button
    await page.waitForTimeout(1000); // Wait for results to filter

    const tourCards = page.locator('a[href^="/tours/"]');
    
    // Verify results count or specific title
    const resultsCountText = await page.locator('span.text-3xl.font-black.text-gray-900').textContent();
    const count = parseInt(resultsCountText || '0');
    
    if (count > 0) {
      const firstTourTitle = await tourCards.first().locator('h4').textContent();
      expect(firstTourTitle?.toLowerCase()).toContain('กระบี่');
    } else {
      await expect(page.locator('text=ไม่พบรายการที่คุณค้นหา')).toBeVisible();
    }
  });

  test('Filter tours by Region and Province', async ({ page }) => {
    await page.goto(`${BASE_URL}/tours`);

    // 1. Filter by Region (ภาคใต้ -> SOUTH)
    await page.locator('label:has-text("ภูมิภาค") + div select').selectOption({ value: 'SOUTH' });
    await page.waitForTimeout(1000);

    // 2. Filter by Province (ภูเก็ต)
    await page.locator('label:has-text("จังหวัด") + div select').selectOption({ label: 'ภูเก็ต' });
    await page.waitForTimeout(1000);

    // 3. Verify results match province
    const tourCards = page.locator('a[href^="/tours/"]');
    await expect(tourCards.first()).toContainText('ภูเก็ต');
  });

  test('Filter tours by Type and Rating', async ({ page }) => {
    await page.goto(`${BASE_URL}/tours`);

    // 1. Filter by Type (ONE_DAY)
    await page.locator('label:has-text("ประเภททริป") + div select').selectOption({ value: 'ONE_DAY' });
    await page.waitForTimeout(1000);

    // 2. Filter by Rating (4+)
    await page.locator('label:has-text("คะแนนรีวิว") + div select').selectOption({ value: '4' });
    await page.waitForTimeout(1000);

    // 3. Verify results
    const tourCards = page.locator('a[href^="/tours/"]');
    const resultsCountText = await page.locator('span.text-3xl.font-black.text-gray-900').textContent();
    const count = parseInt(resultsCountText || '0');

    if (count > 0) {
      const ratingText = await tourCards.first().locator('span.text-xs.font-black.text-gray-900').textContent();
      const rating = parseFloat(ratingText || '0');
      expect(rating).toBeGreaterThanOrEqual(4);
    }
  });

  test('Navigation to Tour Detail Page', async ({ page }) => {
    await page.goto(`${BASE_URL}/tours`);

    const tourCards = page.locator('a[href^="/tours/"]');
    await expect(tourCards.first()).toBeVisible();

    const tourTitleInCard = await tourCards.first().locator('h4').textContent();
    const tourId = await tourCards.first().getAttribute('href');

    // Click on the first tour card
    await tourCards.first().click();

    // Verify redirection
    await expect(page).toHaveURL(new RegExp(`${tourId?.replace(/\//g, '\\/')}$`));

    // Verify title matches
    const detailTitle = await page.locator('h1').first().textContent();
    expect(detailTitle?.trim()).toBe(tourTitleInCard?.trim());
  });
});
