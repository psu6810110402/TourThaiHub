import { test as setup, expect } from '@playwright/test';

const authFile = 'playwright/.auth/user.json';

setup('authenticate', async ({ page }) => {
  await page.goto('http://localhost:3010/login');
  
  // Use data-testid as seen in LoginForm.tsx
  await page.locator('[data-testid="login-email"]').fill('admin@tourthaihub.com');
  await page.locator('[data-testid="login-password"]').fill('Admin@1234');
  await page.locator('[data-testid="login-submit"]').click();

  await page.waitForURL('**/admin/**', { timeout: 20000 });
  await page.waitForLoadState('networkidle');

  await page.context().storageState({ path: authFile });
});
