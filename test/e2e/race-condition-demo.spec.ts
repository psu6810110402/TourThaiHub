import { test, expect } from '@playwright/test';

/**
 * 🏁 Race Condition Demo — ทัวร์ดูไดโนเสาร์ (เหลือ 1 ที่นั่ง)
 *
 * สคริปต์นี้จะ:
 * 1. เปิดเบราว์เซอร์ 2 หน้าต่าง (User A + User B)
 * 2. ทั้งคู่ Login → เข้าหน้าจองทัวร์ → กรอกข้อมูล → เลือกวัน → ถึงหน้าชำระเงิน
 * 3. กด "แสดงคิวอาร์ (GET QR CODE)" พร้อมกัน → เกิด Race Condition
 * 4. คนหนึ่งจะได้ QR สำเร็จ อีกคนจะเจอ Error (ที่นั่งไม่พอ)
 * 5. บันทึกวิดีโอ 2 ไฟล์เพื่อเอาไปประกอบการนำเสนอ
 */

const BASE_URL = 'http://localhost:3010';
const TOUR_ID = 'f8b11c99-8a81-4215-bf70-dede73a9f634'; // ทัวร์ดูไดโนเสาร์

test.describe('Race Condition Demo', () => {
  test.setTimeout(180000); // 3 minutes for the whole demo

  test('Two users try to book the last seat simultaneously', async ({ browser }) => {
    // ──────── 1. สร้าง Context แยก 2 ตัว พร้อมอัดวิดีโอ ────────
    const contextA = await browser.newContext({
      recordVideo: { dir: 'videos/race-condition/user-a', size: { width: 1280, height: 720 } },
    });
    const contextB = await browser.newContext({
      recordVideo: { dir: 'videos/race-condition/user-b', size: { width: 1280, height: 720 } },
    });

    const pageA = await contextA.newPage();
    const pageB = await contextB.newPage();

    // ──────── 2. Helper: Login ────────
    const login = async (page: any, email: string, password: string, label: string) => {
      console.log(`[${label}] Navigating to login...`);
      await page.goto(`${BASE_URL}/login`);
      await page.waitForSelector('input[name="email"]', { timeout: 10000 });

      await page.fill('input[name="email"]', email);
      await page.fill('input[name="password"]', password);
      await page.click('button:has-text("เข้าสู่ระบบ")');
      await page.waitForTimeout(3000);
      console.log(`[${label}] ✅ Logged in`);
    };

    // ──────── 3. Helper: กรอก Step 1 (ข้อมูลผู้ติดต่อ + ผู้เดินทาง) ────────
    const fillStep1 = async (page: any, label: string) => {
      console.log(`[${label}] Navigating to booking page...`);
      await page.goto(`${BASE_URL}/tours/${TOUR_ID}/book`);
      await page.waitForTimeout(2000);

      // เลือกคำนำหน้า (Main Contact)
      await page.selectOption('select >> nth=0', { index: 1 }); // นาย

      // กรอกชื่อ-นามสกุลผู้ติดต่อ
      const firstNameInputs = page.locator('input[placeholder="สมชาย"]');
      const lastNameInputs = page.locator('input[placeholder="ใจดี"]');
      await firstNameInputs.fill(`เทสเตอร์${label}`);
      await lastNameInputs.fill('ทดสอบ');

      // กรอกเบอร์โทร + อีเมล
      await page.locator('input[placeholder="0812345678"]').fill('0812345678');
      await page.locator('input[placeholder="email@example.com"]').fill(`user${label}@test.com`);

      // เลือกคำนำหน้า (Attendee 1)
      await page.selectOption('select >> nth=1', { index: 1 }); // นาย

      // กรอกชื่อ-นามสกุลผู้เดินทาง
      const attendeeFirst = page.locator('input[placeholder="ชื่อไทย"]');
      const attendeeLast = page.locator('input[placeholder="นามสกุลไทย"]');
      await attendeeFirst.fill(`เทสเตอร์${label}`);
      await attendeeLast.fill('ทดสอบ');

      console.log(`[${label}] ✅ Step 1: Contact info filled`);

      // กดปุ่ม "ถัดไป"
      await page.click('button:has-text("ถัดไป")');
      await page.waitForTimeout(2000);
      console.log(`[${label}] ✅ Step 1 → Step 2`);
    };

    // ──────── 4. Helper: Step 2 (เลือกวันและรอบ) ────────
    const fillStep2 = async (page: any, label: string) => {
      // วันที่ 25 ถูก pre-select อยู่แล้ว (เจอจาก screenshot)
      // ลองคลิกวันที่ที่มี schedule ว่าง
      // ปฏิทินอาจจะแสดงวัน 25 เป็น default
      await page.waitForTimeout(1000);

      // เลือก schedule (คลิกที่ card ราคา ฿555 ที่เจอ)
      const scheduleCard = page.locator('text=PRICE PER PERSON').first();
      if (await scheduleCard.isVisible()) {
        await scheduleCard.click();
        console.log(`[${label}] ✅ Schedule selected`);
      }

      await page.waitForTimeout(500);

      // กดปุ่ม "ถัดไป" เพื่อไป Step 3
      const nextBtn = page.locator('button:has-text("ถัดไป")');
      if (await nextBtn.isVisible()) {
        await nextBtn.click();
      }
      await page.waitForTimeout(2000);
      console.log(`[${label}] ✅ Step 2 → Step 3 (Confirmation)`);
    };

    // ──────── 5. ดำเนินการ: Login ทั้ง 2 คนพร้อมกัน ────────
    console.log('========== 🔑 LOGGING IN ==========');
    await Promise.all([
      login(pageA, 'userA@test.com', 'password123', 'A'),
      login(pageB, 'userB@test.com', 'password123', 'B'),
    ]);

    // ──────── 6. ดำเนินการ: กรอกฟอร์ม Step 1 ทั้ง 2 คน ────────
    console.log('========== 📝 FILLING STEP 1 ==========');
    await Promise.all([
      fillStep1(pageA, 'A'),
      fillStep1(pageB, 'B'),
    ]);

    // ──────── 7. ดำเนินการ: เลือกวัน Step 2 ทั้ง 2 คน ────────
    console.log('========== 📅 SELECTING DATE ==========');
    await Promise.all([
      fillStep2(pageA, 'A'),
      fillStep2(pageB, 'B'),
    ]);

    // ──────── 8. ตรวจสอบว่าอยู่หน้า Payment แล้ว ────────
    console.log('========== 💳 READY TO PAY ==========');
    await pageA.waitForTimeout(2000);
    await pageB.waitForTimeout(2000);

    // ──────── 9. 🚀 THE RACE CONDITION — กด GET QR CODE พร้อมกัน ────────
    console.log('========== 🚀🚀🚀 FIRING CONCURRENT BOOKING REQUESTS 🚀🚀🚀 ==========');

    // PromptPay ถูกเลือกเป็นค่า default แล้ว ไม่ต้องคลิกเลือกเพิ่ม
    // กด "แสดงคิวอาร์ (GET QR CODE)" หรือ "[DEV] Simulate Payment Success" พร้อมกัน
    const payBtnA = pageA.locator('button:has-text("แสดงคิวอาร์")').or(pageA.locator('button:has-text("GET QR CODE")'));
    const payBtnB = pageB.locator('button:has-text("แสดงคิวอาร์")').or(pageB.locator('button:has-text("GET QR CODE")'));

    const [resultA, resultB] = await Promise.allSettled([
      payBtnA.click({ timeout: 10000 }).catch(e => console.log('[A] Pay button click error:', e.message)),
      payBtnB.click({ timeout: 10000 }).catch(e => console.log('[B] Pay button click error:', e.message)),
    ]);

    console.log('[A] Result:', resultA.status);
    console.log('[B] Result:', resultB.status);

    // ──────── 10. รอให้เห็นผลลัพธ์ (QR Code หรือ Error) ────────
    console.log('========== ⏳ WAITING FOR RESULTS ==========');
    await pageA.waitForTimeout(8000);
    await pageB.waitForTimeout(8000);

    // ──────── 11. จับภาพผลลัพธ์ก่อนปิด ────────
    await pageA.screenshot({ path: 'videos/race-condition/user-a/result.png' });
    await pageB.screenshot({ path: 'videos/race-condition/user-b/result.png' });

    console.log('========== 🎬 DONE — Videos saved to videos/race-condition/ ==========');

    // ──────── 12. ปิด Context เพื่อบันทึกวิดีโอ ────────
    await contextA.close();
    await contextB.close();
  });
});
