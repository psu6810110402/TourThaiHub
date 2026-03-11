import * as bcrypt from 'bcrypt';
import { PrismaClient, TourType } from '@prisma/client';

const prisma = new PrismaClient();

// ⚠️ ใช้ env variable — ห้าม hardcode password ใน source code
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin@1234';
const USER_PASSWORD = process.env.SEED_USER_PASSWORD || 'User@1234';
const SALT_ROUNDS = 12;

async function main() {
  console.log('🌱 Starting seed...');

  // --- Clear old data in safe order using Raw SQL (Bypass Triggers) ---
  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0;');

  // TRUNCATE bypasses row-level DELETE triggers (like ERR_AUDITLOG_IMMUTABLE)
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `AuditLog`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `Refund`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `Review`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `Wishlist`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `BookingStatusHistory`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `BookingAttendee`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `PromotionEvent`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `Payment`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `Booking`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `Promotion`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `TourSchedule`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `Tour`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `Allergy`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `User`;');

  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1;');
  console.log('🗑️  Old data cleared');

  // ─── 1. Users ──────────────────────────────────────────────
  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, SALT_ROUNDS);
  const userHash = await bcrypt.hash(USER_PASSWORD, SALT_ROUNDS);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@tourthaihub.com',
      password: adminHash,
      firstName: 'Admin',
      lastName: 'ผู้ดูแลระบบ',
      role: 'ADMIN',
      phone: '0812345678',
    },
  });
  console.log(`👤 Admin: ${admin.email}`);

  const customers = await Promise.all([
    prisma.user.create({
      data: {
        email: 'somchai@gmail.com',
        password: userHash,
        firstName: 'สมชาย',
        lastName: 'ใจดี',
        role: 'CUSTOMER',
        phone: '0891234567',
      },
    }),
    prisma.user.create({
      data: {
        email: 'somying@gmail.com',
        password: userHash,
        firstName: 'สมหญิง',
        lastName: 'รักไทย',
        role: 'CUSTOMER',
        phone: '0867654321',
      },
    }),
    prisma.user.create({
      data: {
        email: 'wichai@gmail.com',
        password: userHash,
        firstName: 'วิชัย',
        lastName: 'สุขใจ',
        role: 'CUSTOMER',
        phone: '0934567890',
      },
    }),
    prisma.user.create({
      data: {
        email: 'manee@gmail.com',
        password: userHash,
        firstName: 'มานี',
        lastName: 'มีสุข',
        role: 'CUSTOMER',
        phone: '0956789012',
      },
    }),
    prisma.user.create({
      data: {
        email: 'prayuth@gmail.com',
        password: userHash,
        firstName: 'ประยุทธ์',
        lastName: 'รักษ์ธรรม',
        role: 'CUSTOMER',
        phone: '0978901234',
      },
    }),
  ]);
  console.log(`👤 Customers created: ${customers.length} คน`);

  // ─── 2. Allergies ──────────────────────────────────────────
  const allergies = [
    { name: 'Seafood', description: 'แพ้อาหารทะเล' },
    { name: 'Peanuts', description: 'แพ้ถั่ว' },
    { name: 'Dairy', description: 'แพ้นม' },
    { name: 'Gluten', description: 'แพ้กลูเตน' },
    { name: 'Vegetarian', description: 'ทานมังสวิรัติ' },
    { name: 'Vegan', description: 'วีแกน' },
  ];
  for (const a of allergies) await prisma.allergy.create({ data: a });
  console.log(`🥗 Allergies: ${allergies.length} items`);

  // ─── 3. Tours ──────────────────────────────────────────────
  const tour1 = await prisma.tour.create({
    data: {
      name: 'ภูเก็ต - พีพี - กระบี่ 4 วัน 3 คืน',
      description: 'สัมผัสทะเลอันดามันที่สวยงามที่สุด ดำน้ำชมปะการัง เที่ยว 3 เกาะในทริปเดียว',
      price: 25800.00,
      duration: '4 วัน 3 คืน',
      location: 'ภูเก็ต, กระบี่',
      province: 'PHUKET',
      region: 'SOUTH',
      category: 'NATURE',
      type: TourType.PACKAGE,
      minPeople: 2,
      maxPeople: 20,
      isActive: true,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1589394815804-964ed0be2eb5?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&q=80&w=800',
      ]),
      highlights: JSON.stringify(['เกาะพีพี', 'อ่าวมาหยา', 'หาดไร่เลย์']),
      included: JSON.stringify(['ที่พัก 3 คืน', 'อาหาร 8 มื้อ', 'เรือ Speedboat', 'ไกด์']),
      excluded: JSON.stringify(['ตั๋วเครื่องบิน', 'ของใช้ส่วนตัว']),
    },
  });

  const tour2 = await prisma.tour.create({
    data: {
      name: 'เกาะล้าน วันเดียวเที่ยวสบาย',
      description: 'เที่ยวเกาะล้าน ดำน้ำ ขี่เจ็ตสกี เล่นพาราเซล เที่ยวเต็มอิ่มแล้วกลับ',
      price: 2990.00,
      duration: '1 วัน',
      location: 'พัทยา, ชลบุรี',
      province: 'CHONBURI',
      region: 'CENTRAL',
      category: 'ADVENTURE',
      type: TourType.ONE_DAY,
      minPeople: 1,
      maxPeople: 40,
      isActive: true,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&q=80&w=800',
      ]),
      highlights: JSON.stringify(['เจ็ตสกี', 'พาราเซล', 'ดำน้ำ']),
      included: JSON.stringify(['เรือไปกลับ', 'อาหารกลางวัน', 'อุปกรณ์ดำน้ำ']),
      excluded: JSON.stringify(['กิจกรรมพิเศษ']),
    },
  });

  const tour3 = await prisma.tour.create({
    data: {
      name: 'ญี่ปุ่น โตเกียว - ฟูจิ 5 วัน 4 คืน',
      description: 'เที่ยวโตเกียว ชมภูเขาไฟฟูจิ ช้อปปิ้งชินจูกุ ทานซูชิตลาดปลาสึกิจิ',
      price: 39900.00,
      duration: '5 วัน 4 คืน',
      location: 'โตเกียว, ญี่ปุ่น',
      province: 'BANGKOK',
      region: 'CENTRAL',
      category: 'CULTURE',
      type: 'PACKAGE',
      minPeople: 10,
      maxPeople: 30,
      isActive: true,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&q=80&w=800',
      ]),
      highlights: JSON.stringify(['ภูเขาไฟฟูจิ', 'วัดเซนโซจิ', 'ชินจูกุ']),
      included: JSON.stringify(['ตั๋วเครื่องบิน', 'โรงแรม 4 คืน', 'อาหาร', 'ไกด์ภาษาไทย']),
      excluded: JSON.stringify(['ค่าวีซ่า', 'ประกันเดินทาง']),
    },
  });

  const tour4 = await prisma.tour.create({
    data: {
      name: 'ตลาดน้ำอัมพวา + หิ่งห้อย',
      description: 'ล่องเรือตลาดน้ำอัมพวา ชมหิ่งห้อยยามค่ำคืน ทานอาหารทะเลสด',
      price: 899.00,
      duration: '1 วัน',
      location: 'สมุทรสงคราม',
      province: 'SAMUT_SONGKHRAM',
      region: 'CENTRAL',
      category: 'FOOD',
      type: TourType.ONE_DAY,
      minPeople: 1,
      maxPeople: 30,
      isActive: true,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&q=80&w=800',
      ]),
      highlights: JSON.stringify(['ตลาดน้ำอัมพวา', 'หิ่งห้อย', 'อาหารทะเล']),
      included: JSON.stringify(['เรือไปกลับ', 'อาหาร 2 มื้อ']),
      excluded: JSON.stringify(['ค่ารถส่วนตัว']),
    },
  });

  const tour5 = await prisma.tour.create({
    data: {
      name: 'เชียงราย วัดร่องขุ่น - ดอยตุง 3 วัน 2 คืน',
      description: 'เที่ยวเชียงราย ชมวัดร่องขุ่น สวนดอกไม้ดอยตุง พระตำหนักดอยตุง',
      price: 6500.00,
      duration: '3 วัน 2 คืน',
      location: 'เชียงราย',
      province: 'CHIANG_RAI',
      category: 'CULTURE',
      type: TourType.PACKAGE,
      minPeople: 4,
      maxPeople: 15,
      isActive: true,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&q=80&w=800',
      ]),
      highlights: JSON.stringify(['วัดร่องขุ่น', 'ดอยตุง', 'สามเหลี่ยมทองคำ']),
      included: JSON.stringify(['รถตู้ VIP', 'โรงแรม 2 คืน', 'อาหาร 6 มื้อ']),
      excluded: JSON.stringify(['ค่าเครื่องบิน']),
    },
  });

  console.log(`🏝️ Tours created: 5`);

  // ─── 4. Schedules ──────────────────────────────────────────
  const now = new Date();
  const nextWeek = (days: number) => new Date(now.getTime() + days * 86400000);

  const schedule1 = await prisma.tourSchedule.create({
    data: {
      tourId: tour1.id,
      startDate: nextWeek(7),
      endDate: nextWeek(10),
      maxSeats: 20,
      bookedSeats: 4,
      price: 25800.00,
      status: 'AVAILABLE',
    },
  });

  const schedule2_morning = await prisma.tourSchedule.create({
    data: {
      tourId: tour2.id,
      startDate: nextWeek(3),
      timeSlotName: 'รอบเช้า',
      startTime: '08:00',
      endTime: '12:00',
      maxSeats: 40,
      bookedSeats: 5,
      price: 2990.00,
      status: 'AVAILABLE',
    },
  });

  const schedule2_afternoon = await prisma.tourSchedule.create({
    data: {
      tourId: tour2.id,
      startDate: nextWeek(3),
      timeSlotName: 'รอบบ่าย',
      startTime: '13:00',
      endTime: '17:00',
      maxSeats: 40,
      bookedSeats: 2,
      price: 2990.00,
      status: 'AVAILABLE',
    },
  });

  const schedule3 = await prisma.tourSchedule.create({
    data: {
      tourId: tour3.id,
      startDate: nextWeek(14),
      endDate: nextWeek(18),
      maxSeats: 30,
      bookedSeats: 12,
      price: 39900.00,
      status: 'AVAILABLE',
    },
  });

  const schedule4 = await prisma.tourSchedule.create({
    data: {
      tourId: tour4.id,
      startDate: nextWeek(1),
      timeSlotName: 'รอบบ่าย-ค่ำ',
      startTime: '14:00',
      endTime: '21:00',
      maxSeats: 30,
      bookedSeats: 3,
      price: 899.00,
      status: 'AVAILABLE',
    },
  });

  const schedule5 = await prisma.tourSchedule.create({
    data: {
      tourId: tour5.id,
      startDate: nextWeek(10),
      endDate: nextWeek(12),
      maxSeats: 15,
      bookedSeats: 6,
      price: 6500.00,
      status: 'AVAILABLE',
    },
  });

  console.log('📅 Schedules created: 6 (including 2 time slots for 1 Day tour)');

  // ─── 5. Bookings ───────────────────────────────────────────
  const bookingCode = (n: number) => `BK-${String(n).padStart(6, '0')}`;
  const idemKey = (n: number) => `seed-idem-key-${n}`;

  // booking 1: สมชาย — ภูเก็ต — ยืนยันแล้ว
  await prisma.booking.create({
    data: {
      bookingCode: bookingCode(1),
      idempotencyKey: idemKey(1),
      userId: customers[0].id,
      scheduleId: schedule1.id,
      tourNameSnapshot: tour1.name,
      pricePerPersonSnapshot: 25800.00,
      scheduleDateSnapshot: nextWeek(7),
      contactName: 'สมชาย ใจดี',
      contactPhone: '0891234567',
      contactEmail: 'somchai@gmail.com',
      totalPeople: 2,
      totalPrice: 51600.00,
      discountAmount: 0,
      netPrice: 51600.00,
      status: 'CONFIRMED',
      paymentStatus: 'PAID',
      version: 1,
    },
  });

  // booking 2: สมหญิง — เกาะล้าน — รอชำระเงิน
  await prisma.booking.create({
    data: {
      bookingCode: bookingCode(2),
      idempotencyKey: idemKey(2),
      userId: customers[1].id,
      scheduleId: schedule2_morning.id,
      tourNameSnapshot: tour2.name,
      pricePerPersonSnapshot: 2990.00,
      scheduleDateSnapshot: nextWeek(3),
      contactName: 'สมหญิง รักไทย',
      contactPhone: '0867654321',
      contactEmail: 'somying@gmail.com',
      totalPeople: 2,
      totalPrice: 5980.00,
      discountAmount: 0,
      netPrice: 5980.00,
      status: 'PENDING',
      paymentStatus: 'PENDING_VERIFICATION',
      version: 1,
    },
  });

  // booking 3: วิชัย — ญี่ปุ่น — ยืนยันแล้ว
  await prisma.booking.create({
    data: {
      bookingCode: bookingCode(3),
      idempotencyKey: idemKey(3),
      userId: customers[2].id,
      scheduleId: schedule3.id,
      tourNameSnapshot: tour3.name,
      pricePerPersonSnapshot: 39900.00,
      scheduleDateSnapshot: nextWeek(14),
      contactName: 'วิชัย สุขใจ',
      contactPhone: '0934567890',
      contactEmail: 'wichai@gmail.com',
      totalPeople: 1,
      totalPrice: 39900.00,
      discountAmount: 0,
      netPrice: 39900.00,
      status: 'CONFIRMED',
      paymentStatus: 'PAID',
      version: 1,
    },
  });

  // booking 4: มานี — ตลาดน้ำอัมพวา — ยืนยันแล้ว
  await prisma.booking.create({
    data: {
      bookingCode: bookingCode(4),
      idempotencyKey: idemKey(4),
      userId: customers[3].id,
      scheduleId: schedule4.id,
      tourNameSnapshot: tour4.name,
      pricePerPersonSnapshot: 899.00,
      scheduleDateSnapshot: nextWeek(1),
      contactName: 'มานี มีสุข',
      contactPhone: '0956789012',
      contactEmail: 'manee@gmail.com',
      totalPeople: 3,
      totalPrice: 2697.00,
      discountAmount: 0,
      netPrice: 2697.00,
      status: 'CONFIRMED',
      paymentStatus: 'PAID',
      version: 1,
    },
  });

  // booking 5: ประยุทธ์ — ภูเก็ต — รอชำระเงิน
  await prisma.booking.create({
    data: {
      bookingCode: bookingCode(5),
      idempotencyKey: idemKey(5),
      userId: customers[4].id,
      scheduleId: schedule1.id,
      tourNameSnapshot: tour1.name,
      pricePerPersonSnapshot: 25800.00,
      scheduleDateSnapshot: nextWeek(7),
      contactName: 'ประยุทธ์ รักษ์ธรรม',
      contactPhone: '0978901234',
      contactEmail: 'prayuth@gmail.com',
      totalPeople: 2,
      totalPrice: 51600.00,
      discountAmount: 25800.00,
      netPrice: 25800.00,
      status: 'PENDING',
      paymentStatus: 'PENDING_VERIFICATION',
      version: 1,
    },
  });

  // booking 6: สมชาย — เชียงราย — ยืนยันแล้ว
  await prisma.booking.create({
    data: {
      bookingCode: bookingCode(6),
      idempotencyKey: idemKey(6),
      userId: customers[0].id,
      scheduleId: schedule5.id,
      tourNameSnapshot: tour5.name,
      pricePerPersonSnapshot: 6500.00,
      scheduleDateSnapshot: nextWeek(10),
      contactName: 'สมชาย ใจดี',
      contactPhone: '0891234567',
      contactEmail: 'somchai@gmail.com',
      totalPeople: 3,
      totalPrice: 19500.00,
      discountAmount: 0,
      netPrice: 19500.00,
      status: 'CONFIRMED',
      paymentStatus: 'PAID',
      version: 1,
    },
  });

  console.log('📝 Bookings created: 6 (4 ยืนยัน, 2 รอตรวจสอบ)');

  // ─── 6. Promotions ─────────────────────────────────────────
  await prisma.promotion.create({
    data: {
      code: 'WELCOME500',
      discountType: 'FIXED_AMOUNT',
      discountValue: 500.00,
      minSpend: 2000.00,
      startDate: new Date('2026-01-01'),
      endDate: new Date('2026-12-31'),
      maxUses: 100,
      usedCount: 12,
      isActive: true,
    },
  });

  await prisma.promotion.create({
    data: {
      code: 'SUMMER20',
      discountType: 'PERCENTAGE',
      discountValue: 20.00,
      maxDiscount: 3000.00,
      minSpend: 5000.00,
      startDate: new Date('2026-03-01'),
      endDate: new Date('2026-05-31'),
      maxUses: 50,
      usedCount: 5,
      isActive: true,
    },
  });

  console.log('🎫 Promotions created: 2');

  // ─── 7. Reviews (Mock คะแนนรีวิว) ───────────────────────────
  const mockReviews = [
    // ภูเก็ต - พีพี - กระบี่
    { userId: customers[0].id, tourId: tour1.id, rating: 5, message: 'ทริปสุดยอดมาก! ทะเลสวย น้ำใส ไกด์ดูแลดีเยี่ยม แนะนำเลยครับ' },
    { userId: customers[2].id, tourId: tour1.id, rating: 4, message: 'สนุกมากค่ะ อาหารอร่อย แต่เรือค่อนข้างแน่น' },
    { userId: customers[3].id, tourId: tour1.id, rating: 5, message: 'คุ้มค่ามากกก วิวสวยทุกจุด ได้ภาพสวยเยอะเลย' },
    // เกาะล้าน
    { userId: customers[1].id, tourId: tour2.id, rating: 4, message: 'เที่ยวสนุก กิจกรรมเยอะ แต่คนเยอะไปหน่อย' },
    { userId: customers[4].id, tourId: tour2.id, rating: 5, message: 'พาราเซลมันส์สุดๆ! ต้องมาอีกแน่นอน 🪂' },
    // ญี่ปุ่น
    { userId: customers[2].id, tourId: tour3.id, rating: 5, message: 'ญี่ปุ่นสวยมากครับ ไกด์พูดไทยเก่ง อาหารอร่อยทุกมื้อ ฟูจิสวยตระการตา' },
    { userId: customers[0].id, tourId: tour3.id, rating: 4, message: 'ทริปโอเคมาก แต่เวลาช้อปปิ้งน้อยไปนิด' },
    // ตลาดน้ำอัมพวา
    { userId: customers[3].id, tourId: tour4.id, rating: 5, message: 'หิ่งห้อยสวยมากเลย บรรยากาศดี อาหารทะเลสดมากก' },
    { userId: customers[1].id, tourId: tour4.id, rating: 3, message: 'ก็โอเคค่ะ แต่ช่วงที่ไปคนเยอะมาก รอเรือนาน' },
    // เชียงราย
    { userId: customers[4].id, tourId: tour5.id, rating: 5, message: 'วัดร่องขุ่นสวยมาก ไม่ผิดหวัง อากาศดี คนไม่เยอะ ❤️' },
    { userId: customers[0].id, tourId: tour5.id, rating: 4, message: 'ทริปเชียงรายน่ารักมาก ดอยตุงสวย อาหารเหนืออร่อย' },
  ];

  for (const r of mockReviews) {
    await prisma.review.create({ data: r });
  }
  console.log(`⭐ Reviews created: ${mockReviews.length} (avg ~4.5 ดาว)`);

  console.log('\n✅ Seed completed successfully!');
  console.log('📧 Admin: admin@tourthaihub.com / Admin@1234');
  console.log('📧 Customer: somchai@gmail.com / User@1234');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
