// eslint-disable-next-line @typescript-eslint/no-var-requires
const bcrypt = require('bcrypt');
import { PrismaClient, TourType, ThaiProvince, ThaiRegion, TourCategory, ScheduleStatus, BookingStatus, PaymentStatus, ContactStatus } from '@prisma/client';
import { Queue } from 'bullmq';

const prisma = new PrismaClient();

const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin@1234';
const USER_PASSWORD = process.env.SEED_USER_PASSWORD || 'User@1234';
const SALT_ROUNDS = 12;

async function main() {
  console.log('🌱 Starting enhanced seed...');

  const telegramQueue = new Queue('telegram-queue', {
    connection: {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
    },
  });

  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `AuditLog`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `Review`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `Refund`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `Review`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `Wishlist`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `BookingStatusHistory`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `BookingAttendee`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `PromotionEvent`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `Promotion`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `Payment`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `Booking`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `TourSchedule`;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE `Tour`;');
  // We skip truncating the User table to preserve sessions and dev account IDs
  // await prisma.$executeRawUnsafe('TRUNCATE TABLE `User`;');
  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1;');

  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, SALT_ROUNDS);
  const userHash = await bcrypt.hash(USER_PASSWORD, SALT_ROUNDS);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@tourthaihub.com' },
    update: {
      password: adminHash,
      firstName: 'Admin',
      lastName: 'ผู้ดูแลระบบ',
      role: 'ADMIN',
      phone: '0812345678',
      status: 'ACTIVE',
      isActive: true,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      email: 'admin@tourthaihub.com',
      password: adminHash,
      firstName: 'Admin',
      lastName: 'ผู้ดูแลระบบ',
      role: 'ADMIN',
      phone: '0812345678',
      status: 'ACTIVE',
      isActive: true,
    },
  });

  const firstNames = ['ปิติ', 'ชูใจ', 'วีระ', 'ธนา', 'ณัฐพล', 'พลอย', 'ศิริพร', 'สุดา', 'พัชทรี', 'กิตติ', 'วารี', 'ณกานต์', 'อารียา', 'สุรชัย', 'พิมพ์จันทร์', 'จิรายุ', 'ชลธร', 'สุพรรณษา', 'เกรียงไกร', 'วรรณา'];
  const lastNames = ['เดชอุดม', 'สิริวรรณ', 'วงศ์สว่าง', 'พิทักษ์', 'เจริญรุ่ง', 'อัศวิน', 'รักเรียน', 'เพียรทำ', 'นำชัย', 'วิไลวรรณ', 'ทองประเสริฐ', 'สุขเกษม', 'ยอดเยี่ยม', 'คงกระพัน', 'บุญรักษา'];
  
  const customerEmails = ['somchai@gmail.com', 'somying@gmail.com', 'wichai@gmail.com', 'manee@gmail.com'];
  const customerInfos = [
    { email: 'somchai@gmail.com', firstName: 'สมชาย', lastName: 'ใจดี' },
    { email: 'somying@gmail.com', firstName: 'สมหญิง', lastName: 'รักไทย' },
    { email: 'wichai@gmail.com', firstName: 'วิชัย', lastName: 'สุขใจ' },
    { email: 'manee@gmail.com', firstName: 'มานี', lastName: 'มีสุข' },
  ];

  const customerPasswords = {
    'somchai@gmail.com': '395ec065-797c-4051-a8bf-af8bac9a101f',
  };

  const customerPromises = customerInfos.map(info => 
    prisma.user.upsert({
       where: { email: info.email },
       update: { 
         password: userHash, 
         firstName: info.firstName, 
         lastName: info.lastName, 
         role: 'CUSTOMER', 
         status: 'ACTIVE',
         isActive: true,
       },
       create: { 
         id: (customerPasswords as any)[info.email] || undefined,
         email: info.email, 
         password: userHash, 
         firstName: info.firstName, 
         lastName: info.lastName, 
         role: 'CUSTOMER', 
         phone: '08' + Math.floor(10000000 + Math.random() * 90000000), 
         status: 'ACTIVE',
         isActive: true,
       }
    })
  );

  for (let i = 1; i <= 50; i++) {
    const fName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const phone = `08${Math.floor(10000000 + Math.random() * 90000000)}`;
    
    customerPromises.push(
      prisma.user.upsert({
        where: { email: `customer${i}@gmail.com` },
        update: {
          password: userHash,
          firstName: fName,
          lastName: lName,
          role: 'CUSTOMER',
          status: 'ACTIVE'
        },
        create: {
          email: `customer${i}@gmail.com`,
          password: userHash,
          firstName: fName,
          lastName: lName,
          role: 'CUSTOMER',
          phone: phone,
          status: 'ACTIVE'
        }
      })
    );
  }

  const customers = await Promise.all(customerPromises);
  console.log(`👤 Seeded ${customers.length} customers.`);

  const toursData = [
    {
      name: 'ภูเก็ต พรีเมียม พีพี-ไร่เลย์ - ล่องเรือยอร์ชชมพระอาทิตย์ตก',
      description: 'สัมผัสความหรูหราเหนือระดับกับการล่องเรือยอร์ชคาตามารันชมความงามของเกาะพีพีและอ่าวมาหยา พักผ่อนริมหาดทรายขาวที่ไร่เลย์ และปิดท้ายวันด้วยการชมพระอาทิตย์ตกกลางทะเลพร้อมดินเนอร์สุดพิเศษ',
      price: 12500.00,
      duration: '1 วัน (09:00 - 19:00)',
      location: 'จ.ภูเก็ต',
      province: ThaiProvince.PHUKET,
      region: ThaiRegion.SOUTH,
      category: TourCategory.ADVENTURE,
      type: TourType.PREMIUM,
      images: [
        'https://images.unsplash.com/photo-1514282401447-da166992a00e?auto=format&fit=crop&w=800&q=80', // Boat
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80'  // Beach
      ],
      highlights: ['ดินเนอร์บนเรือยอร์ชคิวอาร์', 'ดำน้ำจุดลับเกาะพีพี', 'ถ่ายรูปเช็คอินอ่าวมาหยา'],
      included: ['เรือยอร์ชส่วนตัว', 'อาหารค่ำแบบพรีเมียม', 'ประกันอุบัติเหตุ', 'ไกด์ผู้เชี่ยวชาญ'],
      excluded: ['ค่าธรรมเนียมเข้าอุทยานคนต่างชาติ'],
      avgRating: 4.9,
      revCount: 48,
    },
    {
      name: 'เชียงใหม่ ยอดดอยอินทนนท์ - เดินป่ากิ่วแม่ปาน & กาแฟสดกลางหุบเขา',
      description: 'สูดอากาศบริสุทธิ์ ณ จุดสูงสุดของประเทศไทย เดินศึกษาเส้นทางธรรมชาติกิ่วแม่ปาน สัมผัสทะเลหมอกแบบใกล้ชิด และเรียนรู้วิถีชีวิตชาวโพล่งพร้อมชิมกาแฟสดคั่วเองกลางหุบเขา',
      price: 2500.00,
      duration: '1 วัน (07:30 - 17:30)',
      location: 'อ.จอมทอง จ.เชียงใหม่',
      province: ThaiProvince.CHIANG_MAI,
      region: ThaiRegion.NORTH,
      category: TourCategory.NATURE,
      type: TourType.ONE_DAY,
      images: [
        'https://images.unsplash.com/photo-1584286595398-a59f21d313f5?auto=format&fit=crop&w=800&q=80', // Pagoda
        'https://images.unsplash.com/photo-1596422846543-75c6fc18a593?auto=format&fit=crop&w=800&q=80'  // Forest
      ],
      highlights: ['จุดชมวิวทิวทัศน์ 360 องศา', 'ชมดอกกุหลาบพันปี', 'น้ำตกวชิรธาร'],
      included: ['รถตู้ VIP รับส่ง', 'อาหารกลางวันท้องถิ่น', 'เสื้อกันฝน/ไม้เท้าเดินป่า'],
      excluded: ['ของที่ระลึก'],
      avgRating: 4.8,
      revCount: 156,
    },
    {
      name: 'เยาวราช ไนท์ทัวร์ - ตะลุยชิมร้านดังมิชลินไกด์ 10 เมนูเด็ด',
      description: 'เจาะลึกแหล่งของกินที่ใหญ่ที่สุดในกรุงเทพฯ พาทัวร์โดยไกด์ผู้เชี่ยวชาญด้านอาหาร ชิมรายการเด็ดทั้งคาว-หวาน ตั้งแต่ก๋วยจั๊บนายเอ็ก คั่วไก่พรีเมียม จนถึงขนมปังเจ้าเด็ดในตำนาน',
      price: 1500.00,
      duration: '4 ชั่วโมง (18:00 - 22:00)',
      location: 'เยาวราช, กรุงเทพฯ',
      province: ThaiProvince.BANGKOK,
      region: ThaiRegion.CENTRAL,
      category: TourCategory.FOOD,
      type: TourType.ONE_DAY,
      images: [
        'https://images.unsplash.com/photo-1563245339-df08cdfd9867?auto=format&fit=crop&w=800&q=80', // Yaowarat
        'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80'  // Food
      ],
      highlights: ['ร้านระดับมิชลินไกด์', 'เล่าประวัติศาสตร์ย่านเยาวราช', 'มุมถ่ายรูป Street Photo'],
      included: ['อาหาร 10 เมนู', 'เครื่องดื่มสมุนไพร', 'ไกด์บรรยายภาษาไทย/อังกฤษ'],
      excluded: ['ค่ารถไป-กลับโรงแรม'],
      avgRating: 4.7,
      revCount: 220,
    },
    {
      name: 'กาญจนบุรี แพริมน้ำ - รถไฟสายมรณะ & ล่องแพเปียกคลายร้อน',
      description: 'ย้อนรอยประวัติศาสตร์เส้นทางรถไฟสายมรณะ ชมความงามของสะพานข้ามแม่น้ำแคว และสนุกสุดเหวี่ยงกับกิจกรรมล่องแพเปียกในแม่น้ำแควน้อย สัมผัสธรรมชาติและการพักผ่อนที่ลงตัว',
      price: 3900.00,
      duration: '2 วัน 1 คืน',
      location: 'จ.กาญจนบุรี',
      province: ThaiProvince.KANCHANABURI,
      region: ThaiRegion.CENTRAL,
      category: TourCategory.ADVENTURE,
      type: TourType.PACKAGE,
      images: [
        'https://images.unsplash.com/photo-1508939202083-fdfad2c8acac?auto=format&fit=crop&w=800&q=80', // Bridge
        'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=800&q=80'  // River
      ],
      highlights: ['ล่องแพเปียกชมวิวสองข้างทาง', 'ถ้ำกระแซทางรถไฟสายมรณะ', 'พักแพหรูริมน้ำ'],
      included: ['ที่พัก 1 คืน', 'อาหาร 4 มื้อ', 'รถนำเที่ยวตลอดทริป'],
      excluded: ['เครื่องดื่มแอลกอฮอล์'],
      avgRating: 4.6,
      revCount: 84,
    },
    {
      name: 'เขาใหญ่ กรามอัลบัม - ชมไร่ไวน์ พักรีสอร์ทยุโรปจำลอง',
      description: 'เปลี่ยนบรรยากาศมาเป็นชาวยุโรปที่เขาใหญ่ ชมไร่องุ่นกว้างสุดลูกหูลูกตา เที่ยวน้ำตกเหวนรารก และเพลิดเพลินกับบรรยากาศสุดโรแมนติกที่ทอสคานา แวลลีย์ ทริปที่สาย Content ห้ามพลาด!',
      price: 6500.00,
      duration: '2 วัน 1 คืน',
      location: 'อ.ปากช่อง จ.นครราชสีมา',
      province: ThaiProvince.NAKHON_RATCHASIMA,
      region: ThaiRegion.NORTHEAST,
      category: TourCategory.RELAXATION,
      type: TourType.PACKAGE,
      images: [
        'https://images.unsplash.com/photo-1580137181313-11116248354c?auto=format&fit=crop&w=800&q=80', // Khao Yai
        'https://images.unsplash.com/photo-1551225573-047535496417?auto=format&fit=crop&w=800&q=80'  // Winery
      ],
      highlights: ['ชมไร่ไวน์ GranMonte', 'ถ่ายรูปสไตล์อิตาลี', 'น้ำตกเหวสุวัต'],
      included: ['คลาสชิมไวน์ (สำหรับผู้ใหญ่)', 'รถรับส่งสนามบิน/ในพื้นที่', 'อาหารเช้าโรงแรม'],
      excluded: ['ค่าเข้าชมสถานที่บางจุด'],
      avgRating: 4.8,
      revCount: 92,
    },
    {
      name: 'Flash Sale: ทัวร์เกาะล้าน 1 วัน - ราคาพิเศษจำนวนจำกัด!',
      description: 'ทัวร์พิเศษนาทีทองราคาถูกที่สุด! เที่ยวเกาะล้าน น้ำใส ทรายขาว พร้อมกิจกรรมทางน้ำครบครัน จองด่วน ที่นั่งมีจำนวนจำกัดเพียง 10 ที่ต่อรอบเท่านั้น!',
      price: 999.00,
      duration: '1 วัน (08:00 - 16:00)',
      location: 'พัทยา, จ.ชลบุรี',
      province: ThaiProvince.CHONBURI,
      region: ThaiRegion.CENTRAL,
      category: TourCategory.ADVENTURE,
      type: TourType.ONE_DAY,
      images: [
        'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80', // Pattaya
        'https://images.unsplash.com/photo-1544124499-58d350cc6203?auto=format&fit=crop&w=800&q=80'  // Water sports
      ],
      highlights: ['กิจกรรม Banana Boat ฟรี', 'จุดถ่ายรูปสวยรอบเกาะ', 'สปีดโบ๊ทรับส่ง'],
      included: ['เรือ Speedboat', 'อุปกรณ์ความปลอดภัย', 'เครื่องดื่มน้ำอัดลม'],
      excluded: ['อาหารกลางวัน', 'ค่าทิปไกด์'],
      avgRating: 4.5,
      revCount: 12,
    },
  ];

  const now = new Date();
  const future = (days: number) => new Date(now.getTime() + days * 86400000);

  for (const t of toursData) {
    const { avgRating, revCount, ...tourCore } = t;
    const tour = await prisma.tour.create({
      data: {
        ...tourCore,
        averageRating: avgRating,
        reviewCount: revCount,
        minPeople: 1,
        maxPeople: 50,
        isActive: true,
      } as any, // Bypass strict typing for Json fields
    });

    // Create Schedules
    if (tourCore.type === TourType.ONE_DAY) {
      await prisma.tourSchedule.create({
        data: {
          tourId: tour.id,
          startDate: future(3),
          timeSlotName: 'รอบเช้า',
          startTime: '08:00',
          endTime: '12:00',
          maxSeats: 30,
          price: tour.price,
          status: ScheduleStatus.AVAILABLE,
        },
      });
    } else {
      await prisma.tourSchedule.create({
        data: {
          tourId: tour.id,
          startDate: future(7),
          endDate: future(10),
          maxSeats: 20,
          price: tour.price,
          status: ScheduleStatus.AVAILABLE,
        },
      });
    }

    // Seed Reviews
    for (let i = 0; i < 3; i++) {
      await prisma.review.create({
        data: {
          userId: customers[i % 4].id,
          tourId: tour.id,
          rating: Math.floor(avgRating) + (i % 2 === 0 ? 0 : 1),
          message: 'ทริปสนุกมากครับ/ค่ะ ประทับใจการบริการมาก',
        },
      });
    }

    console.log(`🏝️ Created tour: ${tour.name}`);
  }

  // ─── Query newly created tours and schedules ───
  const allTours = await prisma.tour.findMany();
  const allSchedules = await prisma.tourSchedule.findMany();

  const tour1 = allTours.find(t => t.name.includes('ภูเก็ต พรีเมียม พีพี-ไร่เลย์'))!;
  const tour2 = allTours.find(t => t.name.includes('Flash Sale: ทัวร์เกาะล้าน'))!;
  const tour3 = allTours.find(t => t.name.includes('เชียงใหม่ ยอดดอยอินทนนท์'))!;
  const tour4 = allTours.find(t => t.name.includes('เยาวราช ไนท์ทัวร์'))!;
  const tour5 = allTours.find(t => t.name.includes('เขาใหญ่ กรามอัลบัม'))!;

  const schedule1 = allSchedules.find(s => s.tourId === tour1?.id)!;
  const schedule2 = allSchedules.find(s => s.tourId === tour2?.id)!;
  const schedule3 = allSchedules.find(s => s.tourId === tour3?.id)!;
  const schedule4 = allSchedules.find(s => s.tourId === tour4?.id)!;
  const schedule5 = allSchedules.find(s => s.tourId === tour5?.id)!;

  const nextWeek = (days: number) => new Date(now.getTime() + days * 86400000);

  console.log('📅 Schedules processed from previously bulk created records.');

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
      pricePerPersonSnapshot: tour1.price,
      scheduleDateSnapshot: nextWeek(7),
      contactName: 'สมชาย ใจดี',
      contactPhone: '0891234567',
      contactEmail: 'somchai@gmail.com',
      totalPeople: 2,
      totalPrice: Number(tour1.price) * 2,
      discountAmount: 0,
      netPrice: Number(tour1.price) * 2,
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
      scheduleId: schedule2.id,
      tourNameSnapshot: tour2.name,
      pricePerPersonSnapshot: tour2.price,
      scheduleDateSnapshot: nextWeek(3),
      contactName: 'สมหญิง รักไทย',
      contactPhone: '0867654321',
      contactEmail: 'somying@gmail.com',
      totalPeople: 2,
      totalPrice: Number(tour2.price) * 2,
      discountAmount: 0,
      netPrice: Number(tour2.price) * 2,
      status: 'PENDING',
      paymentStatus: 'PENDING_VERIFICATION',
      version: 1,
    },
  });

  // booking 3: วิชัย — ทัวร์ที่ 3 — ยืนยันแล้ว
  await prisma.booking.create({
    data: {
      bookingCode: bookingCode(3),
      idempotencyKey: idemKey(3),
      userId: customers[2].id,
      scheduleId: schedule3.id,
      tourNameSnapshot: tour3.name,
      pricePerPersonSnapshot: tour3.price,
      scheduleDateSnapshot: nextWeek(14),
      contactName: 'วิชัย สุขใจ',
      contactPhone: '0934567890',
      contactEmail: 'wichai@gmail.com',
      totalPeople: 1,
      totalPrice: tour3.price,
      discountAmount: 0,
      netPrice: tour3.price,
      status: 'CONFIRMED',
      paymentStatus: 'PAID',
      version: 1,
    },
  });

  // booking 4: มานี — ทัวร์ที่ 4 — ยืนยันแล้ว
  await prisma.booking.create({
    data: {
      bookingCode: bookingCode(4),
      idempotencyKey: idemKey(4),
      userId: customers[3].id,
      scheduleId: schedule4.id,
      tourNameSnapshot: tour4.name,
      pricePerPersonSnapshot: tour4.price,
      scheduleDateSnapshot: nextWeek(1),
      contactName: 'มานี มีสุข',
      contactPhone: '0956789012',
      contactEmail: 'manee@gmail.com',
      totalPeople: 3,
      totalPrice: Number(tour4.price) * 3,
      discountAmount: 0,
      netPrice: Number(tour4.price) * 3,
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
      userId: customers[0].id,
      scheduleId: schedule1.id,
      tourNameSnapshot: tour1.name,
      pricePerPersonSnapshot: tour1.price,
      scheduleDateSnapshot: nextWeek(7),
      contactName: 'ประยุทธ์ รักษ์ธรรม',
      contactPhone: '0978901234',
      contactEmail: 'prayuth@gmail.com',
      totalPeople: 2,
      totalPrice: Number(tour1.price) * 2,
      discountAmount: Number(tour1.price),
      netPrice: Number(tour1.price),
      status: 'PENDING',
      paymentStatus: 'PENDING_VERIFICATION',
      version: 1,
    },
  });

  // booking 6: สมชาย — เชียงใหม่ — ยืนยันแล้ว
  await prisma.booking.create({
    data: {
      bookingCode: bookingCode(6),
      idempotencyKey: idemKey(6),
      userId: customers[0].id,
      scheduleId: schedule5.id,
      tourNameSnapshot: tour5.name,
      pricePerPersonSnapshot: tour5.price,
      scheduleDateSnapshot: nextWeek(10),
      contactName: 'สมชาย ใจดี',
      contactPhone: '0891234567',
      contactEmail: 'somchai@gmail.com',
      totalPeople: 3,
      totalPrice: Number(tour5.price) * 3,
      discountAmount: 0,
      netPrice: Number(tour5.price) * 3,
      status: 'CONFIRMED',
      paymentStatus: 'PAID',
      version: 1,
    },
  });

  console.log('📝 Bookings created: 6 (4 ยืนยัน, 2 รอตรวจสอบ)');

  // ── 🌿 Telegram Notifications for Bookings ──
  const seedBookings = await prisma.booking.findMany({
    take: 6,
    orderBy: { createdAt: 'desc' },
  });

  for (const b of seedBookings) {
    await telegramQueue.add('send-notification', {
      type: b.status === 'CONFIRMED' ? 'BOOKING_APPROVED' : 'BOOKING_CREATED',
      entityId: b.id,
      entityType: 'BOOKING',
      data: {
        bookingCode: b.bookingCode,
        tourName: b.tourNameSnapshot,
        contactName: b.contactName,
        contactPhone: b.contactPhone,
        totalPeople: b.totalPeople,
        netPrice: b.netPrice.toNumber(),
        scheduleDate: b.scheduleDateSnapshot,
      },
      triggerSource: 'SEED',
    });
  }
  console.log('📢 Telegram notifications queued for seeded bookings.');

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
    { userId: customers[0].id, tourId: tour2.id, rating: 5, message: 'พาราเซลมันส์สุดๆ! ต้องมาอีกแน่นอน 🪂' },
    // ญี่ปุ่น / กระบี่
    { userId: customers[2].id, tourId: tour3.id, rating: 5, message: 'วิวสวยมาก ไกด์ดูแลเป็นกันเอง ทริปคุ้มค่าเกินราคา' },
    { userId: customers[0].id, tourId: tour3.id, rating: 4, message: 'ทริปโอเคมาก แนะนำเลยสำหรับคนชอบความท้าทาย' },
    // ตลาดน้ำ / เยาวราช
    { userId: customers[3].id, tourId: tour4.id, rating: 5, message: 'บรรยากาศดี ของกินอร่อยจนพุงกาง' },
    { userId: customers[1].id, tourId: tour4.id, rating: 3, message: 'ก็โอเคค่ะ แต่ช่วงที่ไปคนเยอะไปนิด' },
    // เชียงราย / เชียงใหม่
    { userId: customers[1].id, tourId: tour5.id, rating: 5, message: 'สวยมาก ไม่ผิดหวัง อากาศดี คนไม่เยอะ ❤️' },
    { userId: customers[0].id, tourId: tour5.id, rating: 4, message: 'น่ารักมาก สถานที่สวยงาม อาหารเหนืออร่อย' },
  ];

  for (const r of mockReviews) {
    await prisma.review.create({ data: r });
  }
  console.log(`⭐ Extra manual Reviews created: ${mockReviews.length}`);

  // ── 📞 Seed Contact Inquiry ──
  const contact = await prisma.contactMessage.create({
    data: {
      firstName: 'อรรถพล',
      lastName: 'ใจสู้',
      email: 'attapol@example.com',
      subject: 'สนใจทัวร์ส่วนตัว สำหรับ 20 ท่าน',
      message: 'รบกวนขอรายละเอียดทัวร์ภูเก็ตแบบเหมาลำ สำหรับกรุ๊ปบริษัท 20 ท่าน ช่วงเดือนหน้าด้วยครับ',
      status: ContactStatus.PENDING,
    },
  });
  console.log('📩 Seeded 1 contact inquiry.');

  await telegramQueue.add('send-notification', {
    type: 'CONTACT_INQUIRY',
    entityId: contact.id,
    entityType: 'CONTACT',
    data: {
      name: `${contact.firstName} ${contact.lastName}`,
      email: contact.email,
      phone: contact.phone || undefined,
      subject: contact.subject,
      message: contact.message,
    },
    triggerSource: 'SEED',
  });
  console.log('📢 Telegram notification queued for seeded contact inquiry.');

  await telegramQueue.close();

  console.log('\n✅ Enhanced seed completed successfully!');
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
