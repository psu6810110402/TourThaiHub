import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

const API_URL = 'http://localhost:8000/api'; 
const CUSTOMER_EMAIL = 'somchai@gmail.com';
const CUSTOMER_PASSWORD = 'User@1234';

const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 5000,
});

async function runTest() {
  console.log('🚀 เริ่มการทดสอบ Race Condition...');

  try {
    // 1. เข้าสู่ระบบเพื่อเอา Token
    console.log('🔑 กำลังเข้าสู่ระบบ...');
    const loginRes = await axiosInstance.post('/auth/login', {
      email: CUSTOMER_EMAIL,
      password: CUSTOMER_PASSWORD,
    });
    const token = loginRes.data.accessToken;
    console.log('✅ เข้าสู่ระบบสำเร็จ');

    // ตั้งค่า Token ให้กับทุุก request ต่อจากนี้
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    // 2. ค้นหารอบทัวร์ Flash Sale
    console.log('🔍 กำลังค้นหารอบทัวร์ Flash Sale (Bypassing cache)...');
    const toursRes = await axiosInstance.get('/tours?all=true&limit=100');
    
    // จัดการกรณี API ส่งกลับมาเป็นออบเจ็กต์ที่มี metadata (Pagination)
    const tours = Array.isArray(toursRes.data) ? toursRes.data : (toursRes.data.items || []);
    const flashSaleTour = tours.find((t: any) => t.name.includes('Flash Sale'));
    
    if (!flashSaleTour) {
      console.log('❌ ทัวร์ที่มีอยู่:', tours.map((t: any) => t.name));
      throw new Error('ไม่พบทัวร์ Flash Sale กรุณารัน npx prisma db seed ก่อน');
    }

    const tourDetailRes = await axiosInstance.get(`/tours/${flashSaleTour.id}`);
    const schedule = tourDetailRes.data.schedules[0];
    
    if (!schedule) {
      throw new Error('ไม่พบรอบการเดินทางของทัวร์ Flash Sale');
    }

    console.log(`📌 พบรอบทัวร์: ${flashSaleTour.name}`);
    console.log(`📌 ID: ${schedule.id} | ที่นั่งสูงสุด: ${schedule.maxSeats} | จองแล้ว: ${schedule.bookedSeats}`);

    // 3. เตรียมส่งคำขอจอง 20 รายการพร้อมกัน
    const numRequests = 20;
    console.log(`⚡ กำลังส่งคำขอจอง ${numRequests} รายการพร้อมกัน...`);

    const requests = Array.from({ length: numRequests }).map((_, i) => {
      return axios.post(
        `${API_URL}/bookings`,
        {
          idempotencyKey: uuidv4(),
          scheduleId: schedule.id,
          totalPeople: 1,
          attendees: [
            {
              firstName: `Tester-${i}`,
              lastName: 'RaceCondition',
              gender: 'MALE',
            },
          ],
          contactName: `Tester ${i}`,
          contactEmail: `test${i}@example.com`,
          contactPhone: '0812345678',
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      ).catch(err => err.response);
    });

    const results = await Promise.all(requests);

    // 4. สรุปผล
    let successCount = 0;
    let conflictCount = 0;
    let otherErrorCount = 0;

    results.forEach((res, i) => {
      if (res.status === 201) {
        successCount++;
      } else if (res.status === 409) {
        conflictCount++;
      } else {
        otherErrorCount++;
        console.error(`❌ รายการที่ ${i} ผิดพลาด: ${res.status}`, res.data);
      }
    });

    console.log('\n📊 --- สรุปผลการทดสอบ ---');
    console.log(`✅ จองสำเร็จ (201 Created): ${successCount}`);
    console.log(`❌ จองไม่สำเร็จเนื่องจากที่นั่งเต็ม (409 Conflict): ${conflictCount}`);
    if (otherErrorCount > 0) {
      console.log(`⚠️ ข้อผิดพลาดอื่นๆ: ${otherErrorCount}`);
    }
    console.log('--------------------------');

    if (successCount === schedule.maxSeats - schedule.bookedSeats) {
      console.log('🎉 ผลการทดสอบ: ถูกต้อง! ระบบป้องกันการจองเกินได้สำเร็จ');
    } else {
      console.log('🚨 ผลการทดสอบ: พบความผิดปกติ! จำนวนการจองสำเร็จไม่ตรงกับที่นั่งที่เหลือ');
    }

  } catch (error: any) {
    if (error.response) {
      console.error('💥 เกิดข้อผิดพลาดจาก Server:', error.response.status, error.response.data);
    } else {
      console.error('💥 เกิดข้อผิดพลาดในการรันสคริปต์:', error.message || error);
      if (!error.message) console.error(JSON.stringify(error, null, 2));
    }
  }
}

runTest();
