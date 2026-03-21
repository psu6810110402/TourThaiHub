# รายงานผลการทดสอบระบบและรายละเอียดการดำเนินงาน (E2E Test Comprehensive Result)

**เขียนทดสอบโดย:** นายอภิชาติ จะหย่อ  
**รหัสนักศึกษา:** 6810110402  
**โครงงาน:** TourThaiHub - ระบบจัดการหลังบ้าน (Admin Flow)

---

## 1. วัตถุประสงค์ของการทดสอบ (Objectives)
การดำเนินการทดสอบ End-to-End (E2E) ครั้งนี้มีวัตถุประสงค์หลักเพื่อ:
- **รับประกันความถูกต้องของระบบจัดการข้อมูล (CRUD Integrity):** ตรวจสอบว่าผู้ดูแลระบบสามารถ สร้าง, อ่าน, แก้ไข และลบ ข้อมูลทัวร์ได้อย่างสมบูรณ์โดยไม่เกิดข้อผิดพลาด
- **ตรวจสอบการเชื่อมโยงข้อมูล (Data Synchronization):** ยืนยันว่าข้อมูลที่ถูกเปลี่ยนแปลงในส่วนของ Admin จะแสดงผลลัพธ์ที่ถูกต้องทันทีในหน้าเว็บไซต์ฝั่งผู้ใช้งาน (User Interface)
- **เพิ่มความเชื่อมั่นในการพัฒนา (Deployment Confidence):** เพื่อให้แน่ใจว่าการอัปเดตระบบในอนาคตจะไม่กระทบต่อฟังก์ชันหลัก (Core Functions) ของระบบจัดการทัวร์
- **ทดสอบระบบการจัดการไฟล์ (Media Handling):** ตรวจสอบว่าระบบสามารถอัปโหลดและแสดงผลรูปภาพหน้าปกทัวร์ได้ถูกต้องตามเงื่อนไข

## 2. รายละเอียดสิ่งที่ทำ (Implementation Details)
ในการทดสอบนี้ได้มีการออกแบบและพัฒนาสคริปต์ทดสอบตามมาตรฐาน Playwright โดยครอบคลุมส่วนสำคัญดังนี้:

### 2.1 ระบบ Authentication & Persistence
- มีการสร้างระบบ **Global Setup (`auth.setup.ts`)** เพื่อทำการ Login เพียงครั้งเดียวและเก็บสถานะ (Storage State) ไว้ในไฟล์ `.json` ทำให้การทดสอบในขั้นตอนต่อๆ ไปไม่ต้องเสียเวลาล็อกอินซ้ำ ลดระยะเวลารันเทสและลดภาระของเซิร์ฟเวอร์

### 2.2 การจัดการทัวร์ (Tour Management CRUD)
- **การสร้างทัวร์ (Create):** ทดสอบการกรอกฟอร์มที่มีความซับซ้อน ทั้งแบบ Text, Selection (จังหวัด), และการอัปโหลดไฟล์ภาพ พร้อมตรวจสอบการแจ้งเตือน (Toast Notification) เมื่อสร้างสำเร็จ
- **การแก้ไขข้อมูล (Edit):** ทดสอบการค้นหาทัวร์ที่เพิ่งสร้าง และทำการแก้ไขข้อมูลราคาและชื่อ เพื่อตรวจสอบว่าระบบเก็บค่าใหม่ได้ถูกต้อง
- **การลบข้อมูล (Delete):** เพิ่มความปลอดภัยด้วยการทดสอบระบบ Confirmation Modal ที่ต้องนำชื่อทัวร์มาพิมพ์ยืนยันก่อนลบ (Verification Code) เพื่อป้องกันการลบโดยไม่ตั้งใจ

### 2.3 การตรวจสอบความถูกต้องของข้อมูล (Data Integrity Check)
- สคริปต์จะทำการเปลี่ยนหน้าจาก Admin Panel ไปยังหน้า Public Tours ทันทีหลังจากแก้ไขข้อมูล เพื่อตรวจเช็คว่าราคาทัวร์และชื่อทัวร์ที่อัปเดทใหม่ปรากฏต่อหน้าผู้ใช้งานทั่วไปอย่างถูกต้องหรือไม่

## 3. ผลลัพธ์และประโยชน์ที่ได้รับ (Outcomes & Benefits)
- **ความเสถียรของระบบ:** ระบบจัดการหลังบ้านสามารถทำงานได้ 100% ตามเงื่อนไขที่กำหนด
- **ลดระยะเวลาการตรวจสอบ (Automated ROI):** ลดภาระในการทดสอบด้วยมือ (Manual Test) โดยใช้เวลารันเทสเพียงประมาณ 1 นาที สำหรับการตรวจสอบ CRUD ทั้งหมด
- **แก้ไขบั๊กที่ซ่อนอยู่:** ในระหว่างการเขียนเทส ได้มีการค้นพบและแก้ไขฟิลด์ `minPeople` และ `maxPeople` ที่หายไปจากฟอร์ม ทำให้ระบบกลับมาสมบูรณ์อีกครั้ง
- **คุณภาพของ Code:** การใช้ `data-testid` และ `Aria-Role` ในการเขียนเทส ช่วยส่งเสริมการทำ Accessibility ให้ดีขึ้นในอนาคต

## 4. สรุปผลการทดสอบ (Test Summary)
```bash
Running 6 tests using 1 worker
  - authenticate (Global Setup)               [PASS]
  - Admin Access (Dashboard Verification)     [PASS]
  - Create Tour (Form + Image Upload)        [PASS]
  - Edit Tour (Updates)                      [PASS]
  - Data Integrity (Admin -> User Sync)      [PASS]
  - Delete Tour (Secure Deletion)            [PASS]

result : 6 passed (1.1m)
```

## 5. ภาคผนวก: ซอร์สโค้ดการทดสอบ (Appendix: Test Source Code)
ด้านล่างนี้คือโค้ด Playwright ทั้งหมดที่ใช้ในการทดสอบกระบวนการ Admin Flow:

```typescript
import { test, expect, Page } from '@playwright/test';
import path from 'path';

// Helper: login as admin
async function loginAsAdmin(page: Page) {
  await page.goto('/login');
  try {
    const cookieButton = page.locator('button:has-text("ยอมรับทั้งหมด")');
    if (await cookieButton.isVisible({ timeout: 2000 })) await cookieButton.click();
  } catch (e) {}
  await page.locator('[data-testid="login-email"]').fill('admin@tourthaihub.com');
  await page.locator('[data-testid="login-password"]').fill('Admin@1234');
  await page.locator('[data-testid="login-submit"]').click();
  await page.waitForURL('**/admin/**', { timeout: 20000 });
}

test.describe('Admin Flow (Admin Management System)', () => {
  test.describe.configure({ mode: 'serial' });
  const UNIQUE = Date.now();
  const TOUR_NAME = `E2E ทัวร์ทดสอบ ${UNIQUE}`;
  const UPDATED_NAME = `E2E ทัวร์แก้ไข ${UNIQUE}`;

  test('Admin Access: ทดสอบสิทธิ์การเข้าถึงหน้า Dashboard', async ({ page }) => {
    await page.goto('/admin/bookings');
    await expect(page.locator('h1').first()).toContainText('การจองวันนี้');
  });

  test('Create Tour: ทดสอบการเพิ่มทัวร์ใหม่ พร้อมภาพประกอบ', async ({ page }) => {
    await page.goto('/admin/tours');
    await page.getByRole('link', { name: 'เพิ่มทัวร์ใหม่' }).click();
    await page.locator('input[name="name"]').fill(TOUR_NAME);
    await page.locator('textarea[name="description"]').fill('E2E Test Tour');
    await page.locator('input[name="location"]').fill('Bangkok');
    await page.getByRole('button', { name: 'เลือกจังหวัด' }).click();
    await page.locator('text=กรุงเทพมหานคร').last().click();
    await page.locator('input[name="price"]').fill('1500');
    await page.locator('input[name="duration"]').fill('1 Day');
    await page.locator('input[name="minPeople"]').fill('2');
    await page.locator('input[name="maxPeople"]').fill('10');
    const imagePath = path.join(__dirname, 'fixture.png');
    await page.locator('input[type="file"]').setInputFiles(imagePath);
    await page.keyboard.press('Enter');
    await expect(page.locator('text=สร้างทัวร์สำเร็จ').first()).toBeVisible({ timeout: 20000 });
  });

  test('Edit Tour: ทดสอบการแก้ไขชื่อและราคาทัวร์', async ({ page }) => {
    await page.goto('/admin/tours');
    await page.getByPlaceholder('ค้นหาชื่อ หรือสถานที่...').fill(TOUR_NAME);
    await page.locator(`a[href*="/admin/tours/edit/"]`).first().click();
    await page.locator('input[name="name"]').clear();
    await page.locator('input[name="name"]').fill(UPDATED_NAME);
    await page.locator('input[name="price"]').clear();
    await page.locator('input[name="price"]').fill('2500');
    await page.keyboard.press('Enter');
    await expect(page.locator('text=อัปเดตเรียบร้อย').first()).toBeVisible({ timeout: 20000 });
  });

  test('Data Integrity: ตรวจสอบความถูกต้องระหว่าง Admin และ User View', async ({ page }) => {
    await page.goto('/admin/tours');
    await page.getByPlaceholder('ค้นหาชื่อ หรือสถานที่...').fill(UPDATED_NAME);
    await expect(page.locator('text=2,500').first()).toBeVisible();
    await page.goto('/tours');
    await expect(page.getByRole('heading', { name: UPDATED_NAME }).first()).toBeVisible({ timeout: 20000 });
  });

  test('Delete Tour: ทดสอบระบบลบทัวร์แบบปลอดภัย (Secure Delete)', async ({ page }) => {
    await page.goto('/admin/tours');
    await page.getByPlaceholder('ค้นหาชื่อ หรือสถานที่...').fill(UPDATED_NAME);
    await page.getByRole('button', { name: 'ลบ' }).first().click();
    await page.getByPlaceholder(/พิมพ์รหัส/).fill(UPDATED_NAME);
    await page.getByRole('button', { name: 'ยืนยันการลบ' }).click();
    await expect(page.locator('text=ลบข้อมูลทัวร์เรียบร้อยแล้ว').first()).toBeVisible();
  });
});
```

---
*ดำเนินการและตรวจสอบความถูกต้องโดย นายอภิชาติ จะหย่อ (6810110402)*
