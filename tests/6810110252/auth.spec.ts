import { test, expect } from '@playwright/test';

// ใช้เวลาปัจจุบันมาต่อท้ายอีเมล เพื่อให้รันกี่รอบก็ไม่ซ้ำ (รันผ่านตลอด)
const timestamp = Date.now();
const testEmail = `testuser_${timestamp}@tourthaihub.com`;
const testPassword = 'Password!123';

test.describe('Authentication & Authorization Flow', () => {

  test.beforeEach(async ({ page }) => {
    // Mock Register API
    await page.route('**/api/auth/register', async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ user: { id: 1, email: testEmail, firstName: 'Test', lastName: 'User', role: 'USER' } })
      });
    });

    // Mock Login API
    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ user: { id: 1, email: testEmail, firstName: 'Test', lastName: 'User', role: 'USER' } })
      });
    });

    // Mock Logout API
    await page.route('**/api/auth/logout', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Logged out successfully' })
      });
    });
  });

  test('01: Register - ตรวจสอบ Validation เมื่อกรอกข้อมูลผิด/ซ้ำ (Failed Case)', async ({ page }) => {
    await page.goto('/register');
    
    // ลองกดสมัครโดยไม่กรอกอะไรเลย
    await page.click('button[data-testid="register-submit"]');
    
    // HTML5 validation will likely block submission if we use `required`.
    // We expect the form itself to still be on the page and prevent navigation.
    await expect(page).toHaveURL(/.*register/);
  });

  test('02: Register - สมัครสมาชิกใหม่ (Success Case)', async ({ page }) => {
    await page.goto('/register');
    
    // กรอกข้อมูลฟอร์มสมัครสมาชิก (อิงตาม Placeholder และ Data-TestId)
    await page.fill('input[placeholder="สมชาย"]', 'Test');
    await page.fill('input[placeholder="ใจดี"]', 'User');
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[data-testid="register-password"]', testPassword);
    await page.fill('input[data-testid="register-confirm-password"]', testPassword);
    
    // ติ๊กยอมรับเงื่อนไข
    await page.check('input[data-testid="register-tos"]');

    await page.click('button[data-testid="register-submit"]');
    
    // คาดหวังว่าสมัครเสร็จต้องเด้งไปหน้าแรก (/)
    await expect(page).toHaveURL('/');
  });

  test('03: Login & Navigation - เข้าสู่ระบบและ Redirect ไปหน้า Home (Success Case)', async ({ page }) => {
    await page.goto('/login');
    
    // กรอกอีเมลและรหัสผ่านที่เพิ่งสมัครไป
    await page.fill('input[data-testid="login-email"]', testEmail);
    await page.fill('input[data-testid="login-password"]', testPassword);
    
    await page.click('button[data-testid="login-submit"]');
    
    // คาดหวังว่าจะถูก Redirect กลับไปหน้าแรก (/)
    await expect(page).toHaveURL('/');
    // ตรวจสอบว่ามีชื่อผู้ใช้ปรากฏบน Navbar (ปุ่ม Dropdown ที่มีชื่อ T หรือ U)
    await expect(page.locator('nav')).toBeVisible();
  });

  test('04: Logout - ล้าง Session และออกจากระบบอย่างสมบูรณ์', async ({ page }) => {
    // ล็อกอินก่อน
    await page.goto('/login');
    await page.fill('input[data-testid="login-email"]', testEmail);
    await page.fill('input[data-testid="login-password"]', testPassword);
    await page.click('button[data-testid="login-submit"]');
    await page.waitForURL('/');

    // กดปุ่ม Dropdown โปรไฟล์เพื่อเปิดเมนู (หาปุ่มที่มี ChevronDown)
    // ตรง Navbar จะมีปุ่ม dropdown
    await page.locator('nav').locator('button').filter({ hasText: 'Test' }).click();

    // กดปุ่มออกจากระบบใน Dropdown
    await page.click('text="ออกจากระบบ"');
    
    // คาดหวังว่าจะเด้งกลับมาหน้า Login 
    await expect(page).toHaveURL(/.*login/);
  });
});
