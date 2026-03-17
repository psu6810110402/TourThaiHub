import { test, expect } from '@playwright/test';

test.describe('Race Condition Booking Demo', () => {
  const CUSTOMER_EMAIL = 'somchai@gmail.com';
  const CUSTOMER_PASSWORD = 'User@1234';

  test('จำลองการจองพร้อมกัน 12 รายการเพื่อทดสอบระบบป้องกันการจองเกิน (Race Condition)', async ({ browser }) => {
    test.setTimeout(300000);

    // 1. Login ครั้งเดียวและหา URL ทัวร์
    const loginContext = await browser.newContext();
    
    // ✅ Bypass Cookie Consent by setting localStorage
    await loginContext.addInitScript(() => {
      window.localStorage.setItem('cookie_consent', 'accepted');
    });

    const loginPage = await loginContext.newPage();
    
    console.log('🔐 กำลังเข้าสู่ระบบและหา URL ทัวร์...');
    await loginPage.goto('/login');
    
    // ✅ Use getByPlaceholder which is more robust
    await loginPage.getByPlaceholder('name@example.com').fill(CUSTOMER_EMAIL);
    await loginPage.getByPlaceholder('••••••••').fill(CUSTOMER_PASSWORD);
    await loginPage.getByRole('button', { name: 'เข้าสู่ระบบ' }).click();
    
    // รอให้ Login สำเร็จ (ไป Dashboard หรือหน้าแรก)
    await loginPage.waitForURL(/\/dashboard|\//, { timeout: 30000 });
    
    // บันทึกสถานะการ Login
    const storageState = await loginContext.storageState();
    
    // ไปหน้าแรกเพื่อหาทัวร์
    await loginPage.goto('/');
    
    // รอให้การโหลดข้อมูลเสร็จสิ้น
    await loginPage.waitForLoadState('networkidle');

    // ค้นหาทัวร์ Flash Sale (รองรับทั้งชื่อเต็มและชื่อย่อ)
    const tourLink = loginPage.locator('a').filter({ hasText: /Flash Sale: ทัวร์เกาะล้าน/ }).first();
    
    try {
      await tourLink.waitFor({ state: 'visible', timeout: 20000 });
      console.log('✅ พบทัวร์ Flash Sale!');
    } catch (e) {
      console.error('❌ ไม่พบทัวร์ Flash Sale ในหน้าแรก - ลองพิมพ์ URL ตรงๆ');
      // หากหาลิงก์ไม่เจอ อาจจะลองหาด้วย URL pattern
      const alternateLink = loginPage.locator('a[href*="/tours/"]').filter({ has: loginPage.locator('text=/ทัวร์เกาะล้าน/') }).first();
      await alternateLink.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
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
