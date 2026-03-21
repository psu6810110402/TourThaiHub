import { test, expect, Page } from '@playwright/test';
import path from 'path';

// ──────────────────────────────────────────────────────────
// Helper: login as admin (credentials from prisma/seed.ts)
// ──────────────────────────────────────────────────────────
async function loginAsAdmin(page: Page) {
  // Catch ALL browser console logs
  page.on('console', (msg) => {
    console.log(`BROWSER CONSOLE [${msg.type()}]: ${msg.text()}`);
  });

  page.on('response', async (res) => {
    if (res.url().includes('/api')) {
      console.log(`API RESPONSE [${res.status()}]: ${res.url()}`);
      if (res.status() >= 400) {
        try { console.log(await res.text()); } catch(e) {}
      }
    }
  });

  await page.goto('/login');

  // Dismiss cookie banner if it appears
  try {
    const cookieButton = page.locator('button:has-text("ยอมรับทั้งหมด")');
    if (await cookieButton.isVisible({ timeout: 2000 })) {
      await cookieButton.click();
    }
  } catch (e) {}

  // Use the exact data-testid attributes from LoginForm.tsx
  await page.locator('[data-testid="login-email"]').fill('admin@tourthaihub.com');
  await page.locator('[data-testid="login-password"]').fill('Admin@1234');
  await page.locator('[data-testid="login-submit"]').click();

  // After successful admin login the app redirects to /admin/bookings
  await page.waitForURL('**/admin/**', { timeout: 20000 });
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000); // Wait for Fast Refresh/Rebuild to settle
}

// ──────────────────────────────────────────────────────────
// Tests
// ──────────────────────────────────────────────────────────
test.describe('Admin Flow (Admin Management System)', () => {
  // Run tests serially – Create → Edit → Data Integrity share state
  test.describe.configure({ mode: 'serial' });

  const UNIQUE = Date.now();
  const TOUR_NAME = `E2E ทัวร์ทดสอบ ${UNIQUE}`;
  const UPDATED_NAME = `E2E ทัวร์แก้ไข ${UNIQUE}`;

  // ──── 1. Admin Access ────────────────────────────────────
  test('Admin Access: ทดสอบสิทธิ์การเข้าถึงหน้า Admin Dashboard', async ({ page }) => {
    await page.goto('/admin/bookings');
    await expect(page).toHaveURL(/.*admin\/bookings/);
    await expect(page.locator('h1').first()).toContainText('การจองวันนี้');
  });

  // ──── 2. Create Tour ──────────────────────────────────────
  test('Create Tour: ทดสอบการเพิ่มทัวร์ใหม่ (กรอกฟอร์ม + อัปโหลดรูปภาพ)', async ({ page }) => {
    await page.goto('/admin/tours');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    const addButton = page.getByRole('link', { name: 'เพิ่มทัวร์ใหม่' });
    await expect(addButton).toBeVisible({ timeout: 20000 });
    await addButton.click({ force: true });
    
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    await page.locator('input[name="name"]').fill(TOUR_NAME);
    await page.locator('textarea[name="description"]').fill('E2E Test Tour');
    await page.locator('input[name="location"]').fill('Bangkok');
    await page.getByRole('button', { name: 'เลือกจังหวัด' }).click();
    await page.locator('text=กรุงเทพมหานคร').last().click();
    await page.locator('input[name="price"]').fill('1500');
    await page.locator('input[name="duration"]').fill('1 Day');

    const minInput = page.locator('input[name="minPeople"]');
    await minInput.fill('2');
    const maxInput = page.locator('input[name="maxPeople"]');
    await maxInput.fill('10');

    const imagePath = path.join(__dirname, 'fixture.png');
    await page.locator('input[type="file"]').setInputFiles(imagePath);
    await expect(page.locator('div:has-text("NEW")').first()).toBeVisible();

    // Submit
    const submitBtn = page.getByRole('button', { name: 'สร้างทัวร์ใหม่', exact: true });
    const responsePromise = page.waitForResponse(
      res => res.url().includes('/api/tours') && res.request().method() === 'POST' && res.status() === 201,
      { timeout: 15000 }
    ).catch(() => null);

    await page.keyboard.press('Enter');
    await page.waitForTimeout(3000);
    if (!(await responsePromise)) await submitBtn.click({ force: true });

    await expect(page.locator('text=สร้างทัวร์สำเร็จ').first()).toBeVisible({ timeout: 20000 });

    await page.goto('/admin/tours');
    await page.waitForLoadState('networkidle');
    const searchInput = page.getByPlaceholder('ค้นหาชื่อ หรือสถานที่...');
    await searchInput.fill(TOUR_NAME);
    await page.waitForTimeout(2000);
    await expect(page.getByRole('heading', { name: TOUR_NAME }).first()).toBeVisible({ timeout: 15000 });
  });

  // ──── 3. Edit Tour ──────────────────────────────────────
  test('Edit Tour: ทดสอบการแก้ไขข้อมูลทัวร์ที่มีอยู่เดิม', async ({ page }) => {
    await page.goto('/admin/tours');
    await page.waitForLoadState('networkidle');

    let searchInput = page.getByPlaceholder('ค้นหาชื่อ หรือสถานที่...');
    await searchInput.fill(TOUR_NAME);
    await page.waitForTimeout(1000);

    const editLink = page.locator(`a[href*="/admin/tours/edit/"]`).first();
    await expect(editLink).toBeVisible();
    await editLink.click();

    await expect(page.locator('text=แก้ไขทัวร์').first()).toBeVisible();
    await page.waitForTimeout(2000);

    const nameInput = page.locator('input[name="name"]');
    await nameInput.clear();
    await nameInput.fill(UPDATED_NAME);

    const priceInput = page.locator('input[name="price"]');
    await priceInput.clear();
    await priceInput.fill('2500');

    await page.waitForTimeout(2000);
    try {
      const cookieBtn = page.locator('button:has-text("ยอมรับทั้งหมด")');
      if (await cookieBtn.isVisible()) await cookieBtn.click();
    } catch (e) {}

    const submitBtn = page.getByRole('button', { name: 'บันทึกการแก้ไข' });
    const responsePromise = page.waitForResponse(
      res => res.url().includes('/api/tours/') && res.request().method() === 'PATCH' && res.status() === 200,
      { timeout: 15000 }
    ).catch(() => null);

    await page.keyboard.press('Enter');
    await page.waitForTimeout(3000);
    if (!(await responsePromise)) await submitBtn.click({ force: true });

    await expect(page.locator('text=อัปเดตเรียบร้อย').first()).toBeVisible({ timeout: 20000 });

    await page.goto('/admin/tours');
    await page.waitForLoadState('networkidle');
    searchInput = page.getByPlaceholder('ค้นหาชื่อ หรือสถานที่...');
    await searchInput.clear();
    await searchInput.fill(UPDATED_NAME);
    await page.waitForTimeout(2000);
    await expect(page.getByRole('heading', { name: UPDATED_NAME }).first()).toBeVisible({ timeout: 15000 });
  });

  // ──── 4. Data Integrity ───────────────────────────────────
  test('Data Integrity: ตรวจสอบข้อมูลที่แก้ไขแสดงผลถูกต้องทั้ง Admin และ User', async ({ page }) => {
    await page.goto('/admin/tours');
    await page.waitForLoadState('networkidle');

    const adminSearch = page.getByPlaceholder('ค้นหาชื่อ หรือสถานที่...');
    await adminSearch.clear();
    await adminSearch.fill(UPDATED_NAME);
    await page.waitForTimeout(2000);

    await expect(page.getByRole('heading', { name: UPDATED_NAME }).first()).toBeVisible({ timeout: 15000 });
    await expect(page.locator('text=2,500').first()).toBeVisible({ timeout: 10000 });

    await page.goto('/tours');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);

    // Filter regional/search if needed, but here we just check if it exists in the list
    await expect(page.getByRole('heading', { name: UPDATED_NAME }).first()).toBeVisible({ timeout: 20000 });
  });

  // ──── 5. Delete Tour ──────────────────────────────────────
  test('Delete Tour: ทดสอบการลบข้อมูลทัวร์', async ({ page }) => {
    await page.goto('/admin/tours');
    await page.waitForLoadState('networkidle');

    // Search for the tour to delete
    const searchInput = page.getByPlaceholder('ค้นหาชื่อ หรือสถานที่...');
    await searchInput.clear();
    await searchInput.fill(UPDATED_NAME);
    await page.waitForTimeout(2000);

    // Click the delete button (Trash icon)
    const deleteBtn = page.getByRole('button', { name: 'ลบ' }).first();
    await expect(deleteBtn).toBeVisible();
    await deleteBtn.click();

    // The modal doesn't have an explicit role="dialog", so find it by heading
    const modalHeading = page.getByRole('heading', { name: 'ยืนยันการลบทัวร์' });
    await expect(modalHeading).toBeVisible({ timeout: 10000 });
    
    // Fill the verification code (the exact tour name)
    // Note: The component calls .toUpperCase() on the input
    const codeInput = page.getByPlaceholder(/พิมพ์รหัส/);
    await codeInput.fill(UPDATED_NAME);

    // Click confirm deletion
    const confirmBtn = page.getByRole('button', { name: 'ยืนยันการลบ' });
    await expect(confirmBtn).toBeEnabled();
    
    // Wait for the DELETE response
    const responsePromise = page.waitForResponse(
      res => res.url().includes('/api/tours/') && res.request().method() === 'DELETE' && (res.status() === 200 || res.status() === 204),
      { timeout: 15000 }
    ).catch(() => null);

    await confirmBtn.click();
    
    await expect(page.locator('text=ลบข้อมูลทัวร์เรียบร้อยแล้ว').first()).toBeVisible({ timeout: 20000 });

    // Verify it's gone from the list after search
    await page.waitForTimeout(2000);
    await searchInput.clear();
    await searchInput.fill(UPDATED_NAME);
    await page.waitForTimeout(2000);
    
    // In this UI, "แสดงที่ปิด" might still show it if it's soft-deleted, 
    // but the default view should not show it.
    // However, if we assume it's removed from the current filtered list:
    await expect(page.locator(`text=${UPDATED_NAME}`).first()).not.toBeVisible({ timeout: 10000 });
  });
});
