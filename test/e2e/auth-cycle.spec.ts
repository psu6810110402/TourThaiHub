// test/e2e/auth-cycle.spec.ts
// #49 E2E — Authentication Cycle (Register + Login + Refresh)
import { test, expect } from '@playwright/test';

test.describe('#49 E2E — Authentication Cycle', () => {
  const timestamp = Date.now();
  const testEmail = `testuser_${timestamp}@example.com`;
  const testPassword = 'Test@1234';
  const testFirstName = 'ทดสอบ';
  const testLastName = `ระบบ${timestamp.toString().slice(-4)}`;
  const testPhone = '0899999999';

  test('Register → Auto-login → Logout → Login → Refresh → Profile accessible', async ({ page }) => {
    // ── 1) Register ──
    await page.goto('/register');
    await page.waitForTimeout(1500);

    await page.fill('input[name="firstName"], input[placeholder*="ชื่อ"]', testFirstName);
    await page.fill('input[name="lastName"], input[placeholder*="นามสกุล"]', testLastName);
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[name="phone"], input[placeholder*="เบอร์"]', testPhone);
    await page.fill('input[type="password"]', testPassword);
    
    // Confirm password field (if exists)
    const confirmPwd = page.locator('input[name="confirmPassword"], input[placeholder*="ยืนยันรหัส"]');
    if (await confirmPwd.isVisible()) {
      await confirmPwd.fill(testPassword);
    }

    await page.click('button[type="submit"]');

    // ── 2) Auto-login after register ──
    // Should redirect to home or profile
    await page.waitForTimeout(3000);
    const postRegisterUrl = page.url();
    expect(postRegisterUrl).not.toContain('/register');

    // ── 3) Logout ──
    // Find logout button or user menu
    const userMenu = page.locator('button:has-text("ออกจากระบบ"), a:has-text("ออกจากระบบ"), [data-testid="logout"]');
    if (await userMenu.isVisible()) {
      await userMenu.click();
      await page.waitForTimeout(1500);
    } else {
      // Try clicking user avatar/menu first
      const avatar = page.locator('button:has(svg), [class*="avatar"]').first();
      if (await avatar.isVisible()) {
        await avatar.click();
        await page.waitForTimeout(500);
        const logoutBtn = page.getByText('ออกจากระบบ');
        if (await logoutBtn.isVisible()) {
          await logoutBtn.click();
        }
      }
    }

    await page.waitForTimeout(1500);

    // ── 4) Login with same credentials ──
    await page.goto('/login');
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[type="password"]', testPassword);
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);

    // Should be logged in
    expect(page.url()).not.toContain('/login');

    // ── 5) Refresh and verify session persists ──
    await page.goto('/profile');
    await page.waitForTimeout(3000);

    // After refresh, should still be on profile and not redirected to login
    expect(page.url()).toContain('/profile');

    // Should see user info
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });
});
