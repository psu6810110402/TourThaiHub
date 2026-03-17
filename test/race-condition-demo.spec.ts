import { test, expect } from '@playwright/test';

test.describe('Race Condition Booking Demo', () => {
  const CUSTOMER_EMAIL = 'somchai@gmail.com';
  const CUSTOMER_PASSWORD = 'User@1234';

  test('จำลองการจองพร้อมกัน 12 รายการเพื่อทดสอบระบบป้องกันการจองเกิน (Race Condition)', async ({ browser }) => {
    test.setTimeout(300000);

    // 1. Login ครั้งเดียวและหา URL ทัวร์
    const loginContext = await browser.newContext();
    const loginPage = await loginContext.newPage();
    
    console.log('🔐 กำลังเข้าสู่ระบบและหา URL ทัวร์...');
    await loginPage.goto('/login');
    await loginPage.fill('input[name="email"]', CUSTOMER_EMAIL);
    await loginPage.fill('input[name="password"]', CUSTOMER_PASSWORD);
    await loginPage.click('button[type="submit"]');
    await loginPage.waitForURL(/\/dashboard|\//);
    
    // บันทึกสถานะการ Login
    const storageState = await loginContext.storageState();
    
    await loginPage.goto('/');
    const tourLink = loginPage.locator('a').filter({ hasText: 'Flash Sale: ทัวร์เกาะล้าน' }).first();
    try {
      await tourLink.waitFor({ state: 'visible', timeout: 15000 });
    } catch (e) {
      console.error('❌ ไม่พบทัวร์ Flash Sale ในหน้าแรก');
      await loginContext.close();
      throw new Error('ไม่พบทัวร์ Flash Sale กรุณารัน Seed ก่อน');
    }
    
    const tourUrl = await tourLink.getAttribute('href');
    await loginContext.close();

    if (!tourUrl) throw new Error('ไม่พบลิงก์ไปยังหน้าทัวร์ Flash Sale');
    console.log(`✅ เตรียมการสำเร็จ! URL: ${tourUrl}`);

    // 2. จำลองการจองพร้อมกันโดยใช้ Storage State เดิม
    const numRequests = 12; 
    console.log(`⚡ กำลังเริ่มจำลองการจอง ${numRequests} รายการพร้อมกัน (Reusing Login State)...`);

    const results = await Promise.all(
      Array.from({ length: numRequests }).map(async (_, i) => {
        // สร้าง Context ใหม่โดยใช้สถานะการ Login เดิม
        const newContext = await browser.newContext({ storageState });
        const newPage = await newContext.newPage();
        const logPrefix = `[ชุดที่ ${i + 1}]`;
        
        try {
          await newPage.goto(tourUrl);
          
          // ── กดจอง ──
          const bookingBtn = newPage.getByRole('button', { name: 'จองเลย' }).or(newPage.locator('text=จองเลย')).first();
          await bookingBtn.waitFor({ state: 'visible', timeout: 20000 });
          await bookingBtn.scrollIntoViewIfNeeded();
          await bookingBtn.click();
          
          // รอหน้ายืนยัน
          const confirmBtn = newPage.getByRole('button', { name: 'ยืนยันการจอง' }).or(newPage.locator('text=ยืนยันการจอง')).first();
          await confirmBtn.waitFor({ state: 'visible', timeout: 20000 });
          await confirmBtn.click();

          // ตรวจสอบผลลัพธ์
          const successMsg = newPage.locator('text=จองสำเร็จ');
          const errorMsg = newPage.locator('text=ขออภัย ที่นั่งเต็มแล้ว');

          const result = await Promise.race([
            successMsg.waitFor({ timeout: 30000 }).then(() => 'SUCCESS'),
            errorMsg.waitFor({ timeout: 30000 }).then(() => 'FULL'),
          ]);

          console.log(`${logPrefix} ผลลัพธ์: ${result}`);
          return result;
        } catch (e: any) {
          console.error(`${logPrefix} เกิดข้อผิดพลาด: ${e.message}`);
          return 'ERROR';
        } finally {
          if (!newPage.isClosed()) {
            await newPage.waitForTimeout(2000);
            await newPage.close();
          }
          await newContext.close();
        }
      })
    );

    const successCount = results.filter(r => r === 'SUCCESS').length;
    const fullCount = results.filter(r => r === 'FULL').length;

    console.log('\n📊 --- สรุปผลการทดสอบผ่าน Browser ---');
    console.log(`✅ จองสำเร็จ: ${successCount}`);
    console.log(`❌ ที่นั่งเต็ม: ${fullCount}`);
    console.log('-----------------------------------');
  });
});
