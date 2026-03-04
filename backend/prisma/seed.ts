import * as bcrypt from 'bcrypt';
import { PrismaClient, TourType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // --- Clear old data in safe order ---
  await prisma.auditLog.deleteMany({});
  await prisma.refund.deleteMany({});
  await prisma.bookingStatusHistory.deleteMany({});
  await prisma.bookingAttendee.deleteMany({});
  await prisma.promotionEvent.deleteMany({});
  await prisma.booking.deleteMany({});
  await prisma.promotion.deleteMany({});
  await prisma.tourSchedule.deleteMany({});
  await prisma.tour.deleteMany({});
  await prisma.allergy.deleteMany({});
  await prisma.user.deleteMany({});
  // -------------------------------------------------------

  // 1. Create Admin User
  const adminEmail = 'admin@tourthaihub.com';
  const hashedPassword = await bcrypt.hash('admin123', 10);

  const admin = await prisma.user.create({
    data: {
      email: adminEmail,
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      phone: '0812345678',
    }
  });
  console.log(`👤 Admin created: ${admin.email}`);

  // 2. Create Customer User
  const userTempPassword = await bcrypt.hash('user123', 10);
  const customer = await prisma.user.create({
    data: {
      email: 'user@tourthaihub.com',
      password: userTempPassword,
      firstName: 'Customer',
      lastName: 'One',
      role: 'CUSTOMER',
      phone: '0998887777',
    }
  });
  console.log(`👤 Customer created: ${customer.email}`);

  // 3. Create Master Data: Allergies
  const allergies = [
    { name: 'Seafood', description: 'Allergy to seafood and shellfish' },
    { name: 'Peanuts', description: 'Severe allergy to peanuts and tree nuts' },
    { name: 'Dairy', description: 'Lactose intolerance or dairy allergy' },
    { name: 'Gluten', description: 'Celiac disease or gluten sensitivity' },
    { name: 'Vegetarian', description: 'Strict vegetarian diet (No meat)' },
    { name: 'Vegan', description: 'Strict vegan diet (No animal products)' }
  ];

  for (const allergy of allergies) {
    await prisma.allergy.create({ data: allergy });
  }
  console.log(`🥗 Categories / Allergies seeded (${allergies.length} items)`);

  // 4. Create Sample Tours
  const tours = [
    {
      name: 'ทัวร์ไหว้พระวัดพระแก้ว & ล่องเรือแม่น้ำเจ้าพระยา',
      description: 'ชมความงามของวัดพระศรีรัตนศาสดาราม และสัมผัสบรรยากาศริมแม่น้ำเจ้าพระยา พร้อมบุฟเฟต์อาหารค่ำสุดหรู',
      price: 1590.00,
      duration: '1 วัน',
      location: 'กรุงเทพมหานคร',
      images: [
        'https://images.unsplash.com/photo-1563492065599-3520f775eeed?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&q=80&w=800'
      ],
      highlights: ['วัดพระแก้ว', 'ล่องเรือ', 'บุฟเฟต์'],
      included: ['บัตรเข้าชม', 'อาหารค่ำ', 'ไกด์'],
      excluded: ['ค่าเดินทางมาท่าเรือ'],
      type: TourType.ONE_DAY,
      minPeople: 1,
      maxPeople: 50,
      isActive: true,
    },
    {
      name: 'ดำน้ำเกาะเต่า & นางยวน (3 วัน 2 คืน)',
      description: 'สัมผัสโลกใต้ทะเลที่สวยงามที่สุดในอ่าวไทย พักรีสอร์ทหรูติดหาด พร้อมอุปกรณ์ดำน้ำครบชุด',
      price: 5900.00,
      duration: '3 วัน 2 คืน',
      location: 'สุราษฎร์ธานี',
      images: [
        'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1544551763-46a42a463658?auto=format&fit=crop&q=80&w=800'
      ],
      highlights: ['เกาะเต่า', 'เกาะนางยวน', 'ปะการัง'],
      included: ['ที่พัก 2 คืน', 'อาหาร 6 มื้อ', 'เรือ Speedboat'],
      excluded: ['ตั๋วเครื่องบิน'],
      type: TourType.PACKAGE,
      minPeople: 2,
      maxPeople: 20,
      isActive: true,
    },
    {
      name: 'เดินป่าดอยอินทนนท์ สัมผัสอากาศหนาว',
      description: 'พิชิตยอดเขาที่สูงที่สุดในประเทศไทย เดินเส้นทางศึกษาธรรมชาติกิ่วแม่ปาน ชมทะเลหมอกยามเช้า',
      price: 2500.00,
      duration: '2 วัน 1 คืน',
      location: 'เชียงใหม่',
      images: [
        'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1533246714080-60580436d418?auto=format&fit=crop&q=80&w=800'
      ],
      highlights: ['ดอยอินทนนท์', 'กิ่วแม่ปาน', 'ทะเลหมอก'],
      included: ['รถตู้ VIP', 'ที่พัก', 'อาหาร 4 มื้อ'],
      excluded: ['ของใช้ส่วนตัว'],
      type: TourType.PACKAGE,
      minPeople: 4,
      maxPeople: 10,
      isActive: true,
    },
  ];

  for (const tourData of tours) {
    const tour = await prisma.tour.create({
      data: tourData,
    });
    console.log(`🏝️ Tour created: ${tour.name}`);

    // Create a schedule for each tour
    await prisma.tourSchedule.create({
      data: {
        tourId: tour.id,
        startDate: new Date(new Date().setDate(new Date().getDate() + 7)), // Next week
        endDate: tourData.type === TourType.PACKAGE ? new Date(new Date().setDate(new Date().getDate() + 9)) : null,
        maxSeats: 20,
        price: tourData.price,
        status: 'AVAILABLE',
      },
    });
    console.log(`   📅 Schedule added for: ${tour.name}`);
  }

  // 5. Create Promotions
  const promotion = await prisma.promotion.create({
    data: {
      code: 'SUMMER2026',
      discountType: 'PERCENTAGE',
      discountValue: 10.00,
      maxDiscount: 500.00,
      minSpend: 1000.00,
      startDate: new Date(),
      endDate: new Date(new Date().setMonth(new Date().getMonth() + 1)),
      maxUses: 100,
      isActive: true,
    }
  });
  console.log(`🎟️ Promotion created: ${promotion.code}`);

  // 6. Create A Dummy Booking
  const sampleSchedule = await prisma.tourSchedule.findFirst();
  if (sampleSchedule) {
    const booking = await prisma.booking.create({
      data: {
        bookingCode: 'BK-TEST-001',
        idempotencyKey: 'idem-test-01',
        userId: customer.id,
        scheduleId: sampleSchedule.id,
        promotionId: promotion.id,
        totalPeople: 2,
        totalPrice: 3180.00,
        discountAmount: 318.00,
        netPrice: 2862.00,
        currency: 'THB',
        pricePerPersonSnapshot: 1590.00,
        tourNameSnapshot: 'Dummy Tour Mock',
        scheduleDateSnapshot: sampleSchedule.startDate,
        contactName: 'Customer One',
        contactPhone: '0998887777',
        contactEmail: 'user@tourthaihub.com',
        status: 'PENDING',
        paymentStatus: 'UNPAID',
        attendees: {
          create: [
            { firstName: 'A', lastName: 'B', gender: 'MALE' },
            { firstName: 'C', lastName: 'D', gender: 'FEMALE' }
          ]
        },
        statusHistory: {
          create: [{ status: 'PENDING', note: 'Created via seeder' }]
        }
      }
    });
    console.log(`🎫 Dummy Booking created: ${booking.bookingCode}`);
  }

  // 7. Create Dummy Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: customer.id,
        title: 'ยินดีต้อนรับสู่ TourThaiHub',
        message: 'ขอบคุณที่สมัครสมาชิกกับเรา ค้นหาทัวร์ที่ใช่สำหรับคุณได้เลย!',
        type: 'INFO',
        isRead: false,
      },
      {
        userId: customer.id,
        title: 'มีโปรโมชันใหม่!',
        message: 'ลด 10% สำหรับทุกทัวร์ในหน้าร้อนนี้ ห้ามพลาด',
        type: 'SUCCESS',
        isRead: false,
      }
    ]
  });
  console.log('🔔 Dummy Notifications created');

  console.log('✅ Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
