# TourThaiHub - User Profile & Review System E2E Test

**ชื่อ (Name):** อาณกร อินทวงค์  
**รหัสนักศึกษา (Student ID):** 6810110424  

---

## ขั้นตอนการทดสอบ แผนผังการทดสอบ E2E (Test Plan)

การทดสอบนี้เป็นการทดสอบแบบต่อเนื่องตั้งแต่ต้นจนจบ (Sequential Test) เนื่องจากแต่ละเคสมีการเชื่อมโยงกัน โดยครอบคลุมระบบข้อมูลส่วนตัวและการรีวิวผู้ใช้ (User Profile & Review System) ดังนี้:

**0. การอนุมัติการจองโดยแอดมิน (Admin Approval - ส่วนเสริม)**
*   **ขั้นตอน (Action):** ไปที่หน้าล็อกอิน เข้าใชับัญชีแอดมิน (`admin@tourthaihub.com`)
*   **ขั้นตอน (Action):** เข้าไปที่ส่วนจัดการการจองของแอดมิน (Admin Bookings Manager)
*   **ขั้นตอน (Action):** กดอนุมัติการจอง เพื่อเปลี่ยนสถานะทัวร์เป็น "ยืนยันแล้ว"
*   **ขั้นตอน (Action):** ล็อกเอาต์ออกจากระบบแอดมิน เพื่อเตรียมพร้อมให้ลูกค้ายูสเซอร์ล็อกอินต่อ

**1. การเตรียมพร้อม (Setup - การเข้าสู่ระบบของลูกค้า)**
*   **ขั้นตอน (Action):** ไปที่หน้าล็อกอิน `/login`
*   **ขั้นตอน (Action):** กรอกอีเมลลูกค้า (`somchai@gmail.com`) และรหัสผ่าน แล้วกดเข้าสู่ระบบ
*   **ตรวจสอบ (Assertion):** ยืนยันว่าเข้าสู่ระบบสำเร็จ โดยตรวจสอบปุ่มโปรไฟล์ที่มีชื่อผู้ใช้แสดงที่มุมขวาบน

**2. การจัดการข้อมูลส่วนตัว (Profile Management)**
*   **ขั้นตอน (Action):** ไปที่หน้าการจัดการข้อมูลส่วนตัว `/profile`
*   **ขั้นตอน (Action):** กดปุ่ม "แก้ไข" และหาช่องกรอกชื่อ (First Name) และเบอร์โทรศัพท์ (Phone Number)
*   **ขั้นตอน (Action):** ลบข้อมูลเก่า และกรอกข้อมูลใหม่ลงไป (เพิ่ม "E2E" ต่อท้ายชื่อ)
*   **ขั้นตอน (Action):** กดปุ่ม "บันทึก"
*   **ตรวจสอบ (Assertion):** ยืนยันว่ามีข้อความ Toast แจ้งเตือนว่าบันทึกสำเร็จ (Success) และระบบแสดงข้อมูลรายละเอียดใหม่ทันที

**3. ตรวจสอบประวัติการจอง (Booking History)**
*   **ขั้นตอน (Action):** เลื่อนดูส่วน "ประวัติการจอง" ที่แสดงอยู่ด้านล่างของหน้าโปรไฟล์
*   **ตรวจสอบ (Assertion):** ยืนยันว่ามีรายการจองแสดงขึ้นมา ไม่เกิดข้อผิดพลาด
*   **ตรวจสอบ (Assertion):** ตรวจสอบว่าในรายการแสดงผลทัวร์ที่แอดมินเพิ่งกดยืนยันไปในขั้นตอนที่ 0 ด้วยป้ายสถานะ "ยืนยันแล้ว" อย่างถูกต้อง

**4. ระบบเขียนรีวิว (Review System)**
*   **ขั้นตอน (Action):** กดเข้าไปที่ลิงก์รายชื่อทัวร์ในประวัติการจองที่มีสถานะ "ยืนยันแล้ว"
*   **ขั้นตอน (Action):** กดปุ่ม "เขียนรีวิว" ในหน้ารายละเอียดทัวร์นั้นๆ
*   **ขั้นตอน (Action):** ในส่วนให้คะแนน ให้กดเลือกระดับ 5 ดาว
*   **ขั้นตอน (Action):** พิมพ์ข้อความแสดงความคิดเห็น (เช่น "Great tour experience! Verified by E2E test...")
*   **ขั้นตอน (Action):** กดปุ่ม "ส่งรีวิว" (Submit)
*   **ตรวจสอบ (Assertion):** ระบบหน่วงเวลาตรวจสอบให้แน่ใจว่าบันทึกเข้าฐานข้อมูลเสร็จสิ้น

**5. การแสดงผลรีวิวให้บุคคลทั่วไปเห็น (Social Proof - Tour Detail)**
*   **ขั้นตอน (Action):** เลื่อนไปที่หมวดหมู่รีวิวจากผู้ใช้งาน (Customer Reviews) ในหน้ารายละเอียดทัวร์เดิม
*   **ตรวจสอบ (Assertion):** ยืนยันว่าข้อความรีวิวที่เราเพิ่งเขียนไป ถูกแสดงบนหน้าเว็บไซต์ให้บุคคลทั่วไปเห็นจริงๆ อย่างรวดเร็ว
*   **ตรวจสอบ (Assertion):** การทดสอบหน้าลูกค้าและการตรวจสอบข้อมูลรีวิวเสร็จสมบูรณ์

---

## วิธีการรันเทส (How to run)
1. เปิด Terminal และชี้ไปที่โฟลเดอร์ของโปรเจกต์ `TourThaiHub`
2. รันคำสั่งต่อไปนี้เพื่อเปิดเบราว์เซอร์จำลองดูการทดสอบ (Headed mode):
   ```bash
   npx playwright test test/e2e/6810110424/profile.spec.ts --headed
   ```

---

## ผลลัพธ์โค้ด E2E (Execution Results)
สามารถตรวจสอบโค้ดการทดสอบแบบเต็มได้ในไฟล์ `profile.spec.ts`

**ตัวอย่างผลลัพธ์จากการรัน Playwright สำเร็จ:**
```text
Running 1 test using 1 worker
[chromium] › test/e2e/6810110424/profile.spec.ts:10:3 › TourThaiHub - User Profile & Review System Flow (6810110424) › E2E Profile & Review Walkthrough
  [START] Starting Profile & Review Walkthrough with Admin Approval...
  --- STEP 0: ADMIN APPROVAL ---
  [ADMIN] Logging in as Admin to approve a booking...
  [✓] Logged in as Admin. Going to Bookings Manager...
  [✓] Admin marked a booking as Completed.
  [EXIT] Admin logging out...
  --- STEP 1: LOGIN AS USER ---
  [USER] Logging in as User...
  [✓] Login Successful!
  --- STEP 2: PROFILE MANAGEMENT ---
  [PROFILE] Navigating to Profile Page...
  [EDIT] Editing Profile Information...
  [✓] Profile updated successfully!
  --- STEP 3: BOOKING HISTORY ---
  [HISTORY] Checking Booking History...
  [✓] Booking History loaded successfully with Confirmed tours.
  --- STEP 4: REVIEW SYSTEM ---
  [NAV] Navigating to Tour Detail to Write a Review...
  [INPUT] Filling Review Details...
  [✓] Review submitted successfully!
  --- STEP 5: SOCIAL Proof ---
  [SEARCH] Locating Review Section...
  [✓] Social Proof Verified! Review is present.
  [DONE] E2E Profile & Review Walkthrough COMPLETE!
  1 passed (30.0s)
```
