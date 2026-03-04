//frontend/tests/e2e/booking-flow.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Tour Booking Flow E2E', () => {
    // รันก่อนทุกเทส: ล็อกอินเข้าสู่ระบบ (จำลองการล็อกอินหรือใช้งาน UI เพื่อล็อกอิน)
    test.beforeEach(async ({ page }) => {
        // กำหนด URL ของ Frontend (ตามที่ตั้งไว้ใน package.json คือ 3010)
        await page.goto('http://localhost:3010/login');

        // ตรงจุดนี้อาจจะต้องปรับตาม ID หรือ Name ของช่องกรอกข้อมูลของคุณ
        await page.fill('input[type="email"]', 'customer@example.com');
        await page.fill('input[type="password"]', 'password123');
        await page.click('button[type="submit"]');

        // รอให้หน้าโหลดเสร็จและเช็คว่าเข้าระบบสำเร็จไปที่หน้าแรก
        await page.waitForURL('http://localhost:3010/');
    });

    test('Customer can search, pick a tour, and book successfully', async ({ page }) => {
        // 1. ไปที่หน้าค้นหาทัวร์
        await page.goto('http://localhost:3010/tours');

        // 2. พิมพ์ค้นหาและกดเลือกทัวร์แรกที่เจอ
        // * เปลี่ยน placeholder กลับเป็นของจริงที่คุณมีในหน้า Tours
        await page.fill('input[placeholder*="ค้นหา"]', 'ภูเก็ต');
        await page.waitForTimeout(1000); // รอ results โหลด

        // คลิกไปที่ card ทัวร์ตัวแรก
        const firstTourCard = page.locator('a[href^="/tours/"]').first();
        await firstTourCard.click();

        // 3. เข้าสู่หน้ารายละเอียดทัวร์
        // รอดูหัวข้อทัวร์ว่าโหลดขึ้นมาไหม
        await expect(page.locator('h1').first()).toBeVisible();

        // 4. เลือกรอบทัวร์ (Schedule) และจำนวนคน
        await page.click('button:has-text("เลือกรอบเดินทาง")');
        await page.click('button:has-text("เลือก"):not(:disabled)'); // เลือกรอบแรกที่ว่าง

        // 5. กดปุ่ม 'จองเลย' 
        await page.click('button:has-text("จองเลย")');

        // 6. ไปที่หน้าฟอร์มกรอกข้อมูลการจอง (Booking Form)
        await page.waitForURL(/.*\/booking\/.*/);

        // กรอกข้อมูลติดต่อ
        await page.fill('input[name="contactName"]', 'สมชาย ทดสอบ');
        await page.fill('input[name="contactPhone"]', '0812345678');
        await page.fill('input[name="contactEmail"]', 'somchai.test@example.com');

        // กรอกข้อมูลผู้เดินทาง (สมมติว่าจอง 1 คน)
        await page.fill('input[name="attendees.0.firstName"]', 'สมชาย');
        await page.fill('input[name="attendees.0.lastName"]', 'ใจดี');
        await page.selectOption('select[name="attendees.0.gender"]', 'MALE');

        // 7. กดตกลงเงื่อนไขและยืนยันการจอง
        const termsCheckbox = page.locator('input[type="checkbox"]');
        if (await termsCheckbox.count() > 0) {
            await termsCheckbox.check();
        }
        await page.click('button:has-text("ยืนยันการจอง")');

        // 8. รอรับข้อความสำเร็จ หรือไปที่หน้า My Bookings (ประวัติการจอง)
        await page.waitForURL(/.*\/bookings.*/);

        // หาป้ายที่บอกว่าสำเร็จ หรือมีรหัสการจองขึ้นมาใหม่
        await expect(page.locator('text=การเดินทางของฉัน')).toBeVisible();
        await expect(page.locator('text=รอชำระ/รอตรวจสอบ')).toBeVisible();
    });
});
