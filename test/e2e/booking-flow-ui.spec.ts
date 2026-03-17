import { test, expect } from '@playwright/test';

// Set global timeout for the whole file
test.setTimeout(180000);

const delay = (ms = 1000) => new Promise(resolve => setTimeout(resolve, ms));

test.describe.serial('🟢 TourThaiHub - Sequential Booking Flow UI Tests', () => {
  test('Fast Real-World Walkthrough: Login to Booking', async ({ page }) => {
    const actionDelay = 1500; // Faster delays (1.5s)
    console.log('🚀 Starting FAST Visual Walkthrough...');

    // --- STEP 0: LOGIN ---
    await page.goto('http://localhost:3010/login', { timeout: 60000 });
    
    // Cookie handling (quick check)
    const cookieBtn = page.locator('button:has-text("ยอมรับทั้งหมด")');
    if (await cookieBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
      console.log('🍪 Cookie Modal Detected. Clicking Accept...');
      await cookieBtn.click();
      await page.waitForTimeout(500);
    }

    console.log('📧 Login as Somchai...');
    await page.getByPlaceholder('name@example.com').fill('somchai@gmail.com');
    await page.getByPlaceholder('••••••••').fill('User@1234');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'เข้าสู่ระบบ' }).click();

    // Verify login via user name in Navbar
    console.log('⏳ Confirming login...');
    await expect(page.getByText('สมชาย').first()).toBeVisible({ timeout: 20000 });
    console.log('✅ Login Successful!');
    await page.waitForTimeout(actionDelay);

    // --- STEP 1: REAL TOUR PAGE ---
    console.log('🏝️ Navigating to Home for Real Tour selection...');
    await page.goto('http://localhost:3010/', { timeout: 30000 });
    await page.waitForTimeout(actionDelay);

    console.log('🔍 Selecting a tour from FeaturedTours...');
    // Scroll to see featured tours
    await page.evaluate(() => window.scrollBy(0, 800));
    await page.waitForTimeout(actionDelay);

    // Look for a known button text OR a card link
    // Based on FeaturedTours.tsx, the button text is "จองตอนนี้"
    const viewButton = page.locator('a:has-text("จองตอนนี้")').first();
    console.log('   - Waiting for Tour Card to be visible...');
    await viewButton.scrollIntoViewIfNeeded({ timeout: 15000 });
    await viewButton.click();
    
    console.log('⏳ Waiting for Tour Detail page to load...');
    await expect(page.locator('h1')).toBeVisible({ timeout: 30000 });
    console.log('✅ On Real Tour Details Page');
    await page.waitForTimeout(actionDelay);

    // --- STEP 2: BOOKING FLOW (Inside TourDetails) ---
    console.log('🛒 Starting Booking Flow...');
    
    // Look for the "จองทัวร์นี้เลย" button in the sidebar (TourDetails.tsx)
    const bookNowButton = page.locator('button:has-text("จองทัวร์นี้เลย")');
    await bookNowButton.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await bookNowButton.click();

    console.log('📋 Booking Form (Step 1): Attendees...');
    // Replace non-existent #booking-form-section with heading check
    await expect(page.getByRole('heading', { name: 'การยืนยัน' })).toBeVisible({ timeout: 20000 });
    
    // Quick handle cookies again if they reappeared
    if (await page.locator('button:has-text("ยอมรับทั้งหมด")').isVisible({ timeout: 2000 }).catch(() => false)) {
      await page.locator('button:has-text("ยอมรับทั้งหมด")').click();
    }
    await page.waitForTimeout(actionDelay);

    console.log('📝 Filling Contact Details...');
    await page.locator('input[name="contactName"]').fill('Somchai Jaidee');
    await page.locator('input[name="contactEmail"]').fill('somchai@gmail.com');
    await page.locator('input[name="contactPhone"]').fill('0812345678');
    await page.waitForTimeout(1000);
    
    // Fill first attendee details
    console.log('👥 Filling Attendee Details...');
    await page.locator('input[name="attendees.0.firstName"]').fill('Somchai');
    await page.locator('input[name="attendees.0.lastName"]').fill('Jaidee');
    await page.waitForTimeout(actionDelay);

    console.log('⏭️ Next to Step 2 (Date Selection)...');
    await page.getByRole('button', { name: 'ถัดไป' }).click();
    await page.waitForTimeout(actionDelay);

    console.log('📅 Selecting Travel Date...');
    // A date might be auto-selected (it will be dark slate instead of emerald)
    // We check for the price block that appears when a date is selected
    const priceBlock = page.locator('button:has-text("Price per person")').first();
    if (await priceBlock.isVisible({ timeout: 10000 }).catch(() => false)) {
        console.log('   - Date already auto-selected.');
        await priceBlock.click();
    } else {
        console.log('   - Waiting for emerald date button...');
        const dateBtn = page.locator('button.bg-emerald-500').first();
        await dateBtn.click();
        console.log('   - Date selected manually.');
    }

    console.log('🎟️ Testing Promo Code (Step 2)...');
    await page.getByPlaceholder('กรอกโค้ดส่วนลด').fill('SUMMER20');
    await page.getByRole('button', { name: 'ใช้โค้ด' }).click();
    console.log('   - Promo "SUMMER20" applied.');
    await page.waitForTimeout(actionDelay);

    console.log('⏭️ Next to Step 3 (Summary)...');
    await page.getByRole('button', { name: 'ถัดไป' }).click();
    await page.waitForTimeout(actionDelay);

    console.log('💰 Verifying Summary and Payment Method selection...');
    // Use a clearer selector for the payment section
    await expect(page.getByText('เลือกช่องทางการชำระเงิน')).toBeVisible({ timeout: 15000 });
    
    await page.waitForTimeout(actionDelay);

    console.log('🏁 Final Check: Discount applied?');
    // Verify discount text or net price change
    await expect(page.locator('text=- ฿500')).toBeVisible({ timeout: 10000 }); 
    
    console.log('🏆 WALKTHROUGH COMPLETE: ALL STEPS VERIFIED!');
    await page.waitForTimeout(2000);
  });
});
