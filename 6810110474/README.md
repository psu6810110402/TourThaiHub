# รายงานการทดสอบ Automated E2E Testing (Tour Discovery)

**ชื่อ-นามสกุล:** นางสาวนภัทรทสร ณ พัทลุง  
**รหัสนักศึกษา:** 6810110474  
**ขอบเขตความรับผิดชอบ:** Tour Discovery (Search & Filter) - `tests/search.spec.ts`

---

## 🛠️ วิธีการทดสอบ (How to Test)

1. **การเตรียมระบบฐานข้อมูล (Database Setup):**
   - ตรวจสอบว่า MySQL และ Redis กำลังทำงานอยู่
   - ตรวจสอบว่าได้ทำการรันคำสั่ง Seed ข้อมูลเริ่มต้นแล้ว:
     ```bash
     cd backend
     npx prisma db seed
     ```

2. **การเตรียมเซิร์ฟเวอร์ (Server Setup):**
   - รัน Backend Server:
     ```bash
     cd backend
     npm run dev:win
     ```
   - รัน Frontend Server (Port 3010):
     ```bash
     cd frontend
     npm run dev
     ```

3. **การรันการทดสอบ (Run E2E Tests):**
   - รันคำสั่ง Playwright สำหรับการค้นหาและกรองข้อมูล:
     ```bash
     cd frontend
     npx playwright test tests/search.spec.ts
     ```

---

## 📋 ผลลัพธ์ที่คาดหวัง (Expected Results)

- **Search by Keyword**: สามารถระบุคำค้นหาและระบบนำทางไปยังรายการทัวร์ที่เกี่ยวข้องได้อย่างถูกต้อง
- **Filter by Region/Province**: สามารถเลือกภูมิภาคและจังหวัด แล้วระบบแสดงรายการทัวร์เฉพาะพื้นที่นั้นๆ
- **Filter by Type/Rating**: สามารถกรองทัวร์ตามประเภท (One Day Trip) และคะแนนรีวิวได้
- **Navigation**: เมื่อคลิกที่การ์ดทัวร์ ระบบจะต้องนำทางไปยังหน้าข้อมูลรายละเอียดทัวร์นั้นๆ ได้อย่างถูกต้อง

---

## 💻 โค้ด E2E (`tests/search.spec.ts`)

```typescript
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
    await expect(page.locator('nav')).toBeVisible();
  });

  test('Search tour by keyword from Home Page', async ({ page }) => {
    const searchInput = page.getByPlaceholder('พิมพ์ชื่อสถานที่, จังหวัด หรือชื่อทัวร์ที่ต้องการ...');
    await searchInput.fill('ภูเก็ต');
    await page.locator('button >> text=ค้นหาทัวร์').first().click();

    await expect(page).toHaveURL(/\/tours/);
    await expect(page).toHaveURL(/search/); 
    
    const tourCards = page.locator('a[href^="/tours/"]');
    await expect(tourCards.first()).toBeVisible();
    
    const firstTourTitle = await tourCards.first().locator('h4').textContent();
    expect(firstTourTitle?.toLowerCase()).toContain('ภูเก็ต');
  });

  test('Filter tours by Region and Province', async ({ page }) => {
    await page.goto(`${BASE_URL}/tours`);

    await page.locator('label:has-text("ภูมิภาค") + div select').selectOption({ value: 'SOUTH' });
    await page.waitForTimeout(1000);

    await page.locator('label:has-text("จังหวัด") + div select').selectOption({ label: 'ภูเก็ต' });
    await page.waitForTimeout(1000);

    const tourCards = page.locator('a[href^="/tours/"]');
    await expect(tourCards.first()).toContainText('ภูเก็ต');
  });

  // ... (ส่วนที่เหลือของโค้ดดูได้ที่ frontend/tests/search.spec.ts)
});
```

---

## ✅ ผลลัพธ์การทดสอบ (Result)

- **Status**: Passed (Verified locally)
- **Branch**: `feature/e2e-search`
- **เครื่องมือที่ใช้**: Playwright, Chromium
- **สรุป**: ระบบ Search และ Filter ทำงานสอดคล้องกันตามเงื่อนไขที่กำหนด สามารถแสดงผลลัพธ์ได้อย่างถูกต้องและแม่นยำหลังจากผ่านกระบวนการ Authentication
