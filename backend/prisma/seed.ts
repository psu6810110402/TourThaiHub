import * as bcrypt from 'bcrypt';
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
      name: 'ภูเก็ต - พีพี - กระบี่ 4 วัน 3 คืน',
      description: 'สัมผัสทะเลอันดามันที่สวยงามที่สุด ดำน้ำชมปะการัง เที่ยว 3 เกาะในทริปเดียว',
      price: 25800.00,
      duration: '4 วัน 3 คืน',
      location: 'ภูเก็ต, กระบี่',
      province: ThaiProvince.PHUKET,
      region: ThaiRegion.SOUTH,
      category: TourCategory.NATURE,
      type: TourType.PACKAGE,
      images: [
        'https://images.unsplash.com/photo-1537953391147-f459c0ec2ad1', // Maya Bay
        'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a'  // Phi Phi boat
      ],
      highlights: ['เกาะพีพี', 'อ่าวมาหยา', 'หาดไร่เลย์'],
      included: ['ที่พัก 3 คืน', 'อาหาร 8 มื้อ', 'เรือ Speedboat'],
      excluded: ['ตั๋วเครื่องบิน'],
      avgRating: 4.8,
      revCount: 15,
    },
    {
      name: 'เชียงใหม่ ยอดดอยอินทนนท์ - วัดพระธาตุดอยสุเทพ',
      description: 'สัมผัสอากาศหนาวที่จุดสูงสุดของไทย ชมความงามของเจดีย์คู่และวัดเก่าแก่',
      price: 4500.00,
      duration: '1 วัน',
      location: 'จ.เชียงใหม่',
      province: ThaiProvince.CHIANG_MAI,
      region: ThaiRegion.NORTH,
      category: TourCategory.CULTURE,
      type: TourType.ONE_DAY,
      images: [
        'https://images.unsplash.com/photo-1584286595398-a59f21d313f5', // Doi Suthep
        'https://images.unsplash.com/photo-1565018939202-27fd39538685'  // Chiang Mai Old City
      ],
      highlights: ['ยอดดอยอินทนนท์', 'วัดพระธาตุดอยสุเทพ', 'น้ำตกวชิรธาร'],
      included: ['รถรับส่ง', 'อาหารกลางวัน', 'ค่าเข้าอุทยาน'],
      excluded: ['ของใช้ส่วนตัว'],
      avgRating: 4.9,
      revCount: 22,
    },
    {
      name: 'ตะลุยสตรีทฟู้ดเยาวราชยามค่ำคืน',
      description: 'ชิมอาหารอร่อยระดับมิชลินไกด์ เดินชมบรรยากาศตลาดเก่าแก่ที่สุดของกรุงเทพฯ',
      price: 1200.00,
      duration: '4 ชั่วโมง',
      location: 'เยาวราช, กรุงเทพฯ',
      province: ThaiProvince.BANGKOK,
      region: ThaiRegion.CENTRAL,
      category: TourCategory.FOOD,
      type: TourType.ONE_DAY,
      images: [
        'https://images.unsplash.com/photo-1563245339-df08cdfd9867', // Yaowarat Neon
        'https://images.unsplash.com/photo-1555939594-58d7cb561ad1'  // Street food
      ],
      highlights: ['เกี้ยวน้ำเยาวราช', 'บัวลอยเซ็นหลุยส์', 'ร้านขนมปังเจ้าเด็ด'],
      included: ['ไกด์นำชิม', 'อาหาร 5 เมนูหลัก', 'น้ำดื่ม'],
      excluded: ['ค่าเดินทางมาจุดนัดพบ'],
      avgRating: 4.7,
      revCount: 30,
    },
    {
      name: 'กาญจนบุรี ประวัติศาสตร์สะพานข้ามแม่น้ำแคว - ทางรถไฟสายมรณะ',
      description: 'เรียนรู้ประวัติศาสตร์สมัยสงครามโลกครั้งที่ 2 ชมทางรถไฟที่สร้างยากที่สุด',
      price: 2500.00,
      duration: '1 วัน',
      location: 'จ.กาญจนบุรี',
      province: ThaiProvince.KANCHANABURI,
      region: ThaiRegion.CENTRAL,
      category: TourCategory.HISTORICAL,
      type: TourType.ONE_DAY,
      images: [
        'https://images.unsplash.com/photo-1508939202083-fdfad2c8acac', // Bridge River Kwai
        'https://images.unsplash.com/photo-1589308078059-be1415eab4c3'  // Train
      ],
      highlights: ['สะพานข้ามแม่น้ำแคว', 'ถ้ำกระแซ', 'สุสานทหารสัมพันธมิตร'],
      included: ['รถนำเที่ยว', 'อาหารกลางวัน'],
      excluded: ['เครื่องดื่มแอลกอฮอล์'],
      avgRating: 4.5,
      revCount: 12,
    },
    {
      name: 'เขาใหญ่ ฟาร์มโชคชัย - ปากช่อง ผจญภัยธรรมชาติ',
      description: 'สูดอากาศบริสุทธิ์ใกล้กรุง เที่ยวฟาร์มโชคชัย ชมไร่ไวน์ และน้ำตกเหวนรารก',
      price: 5800.00,
      duration: '2 วัน 1 คืน',
      location: 'จ.นครราชสีมา',
      province: ThaiProvince.NAKHON_RATCHASIMA,
      region: ThaiRegion.NORTHEAST,
      category: TourCategory.NATURE,
      type: TourType.PACKAGE,
      images: [
        'https://images.unsplash.com/photo-1580137181313-11116248354c', // Khao Yai Greenery
        'https://images.unsplash.com/photo-1551225573-047535496417'  // Winery
      ],
      highlights: ['ฟาร์มโชคชัย', 'อุทยานแห่งชาติเขาใหญ่', 'Primo Piazza'],
      included: ['โรงแรม 1 คืน', 'อาหาร 4 มื้อ', 'รถนำเที่ยว'],
      excluded: ['ค่าเข้าชมสถานที่บางแห่ง'],
      avgRating: 4.6,
      revCount: 18,
    },
    {
      name: 'พัทยา ผจญภัยเกาะล้าน - เจ็ตสกี & พาราเซล',
      description: 'สนุกสุดเหวี่ยงกับกิจกรรมทางน้ำที่เกาะล้าน น้ำใส ทรายขาว ใกล้กรุงเทพฯ',
      price: 3200.00,
      duration: '1 วัน',
      location: 'พัทยา, จ.ชลบุรี',
      province: ThaiProvince.CHONBURI,
      region: ThaiRegion.CENTRAL,
      category: TourCategory.ADVENTURE,
      type: TourType.ONE_DAY,
      images: [
        'https://images.unsplash.com/photo-1537996194471-e657df975ab4', // Pattaya Beach
        'https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3'  // Jet Ski
      ],
      highlights: ['เจ็ตสกี', 'พาราเซล', 'หาดตาแหวน'],
      included: ['เรือ Speedboat', 'อุปกรณ์ความปลอดภัย', 'อาหารกลางวัน'],
      excluded: ['ค่าทิปไกด์'],
      avgRating: 4.4,
      revCount: 25,
    },
    {
      name: 'กระบี่ ปีนผาอ่าวไร่เลย์ - พายคายัคทะลุถ้ำ',
      description: 'สำหรับสายลุย! สนุกกับการปีนหน้าผาระดับโลกที่ไร่เลย์ และพายคายัคชมป่าชายเลน',
      price: 2800.00,
      duration: '1 วัน',
      location: 'ไร่เลย์, จ.กระบี่',
      province: ThaiProvince.KRABI,
      region: ThaiRegion.SOUTH,
      category: TourCategory.ADVENTURE,
      type: TourType.ONE_DAY,
      images: [
        'https://images.unsplash.com/photo-1522301416750-6216a6552554', // Railay Beach
        'https://images.unsplash.com/photo-1590523741831-ab7e8b38992c'  // Rock Climbing
      ],
      highlights: ['ปีนผาไร่เลย์', 'พายคายัคถ้ำลอด', 'ชมพระอาทิตย์ตก'],
      included: ['อุปกรณ์ปีนผา', 'เรือรับส่ง', 'อาหารกลางวันเกรดพรีเมียม'],
      excluded: ['ที่พัก'],
      avgRating: 4.9,
      revCount: 10,
    },
    {
      name: 'อยุธยา ปั่นจักรยานชมกรุงเก่า - ไหว้พระ 9 วัด',
      description: 'ซึมซับบรรยากาศอดีตราชธานี ปั่นจักรยานชมโบราณสถานมรดกโลก',
      price: 990.00,
      duration: '1 วัน',
      location: 'จ.พระนครศรีอยุธยา',
      province: ThaiProvince.PHRA_NAKHON_SI_AYUTTHAYA,
      region: ThaiRegion.CENTRAL,
      category: TourCategory.HISTORICAL,
      type: TourType.ONE_DAY,
      images: [
        'https://images.unsplash.com/photo-1545569341-9eb8b30979d9', // Ayutthaya Temple
        'https://images.unsplash.com/photo-1527786356703-4b100091cd2c'  // Buddha Head
      ],
      highlights: ['วัดมหาธาตุ', 'วัดไชยวัฒนาราม', 'โรตีสายไหมเจ้าดัง'],
      included: ['ค่าเช่าจักรยาน', 'ประกันการเดินทาง', 'อาหารกลางวันริมน้ำ'],
      excluded: ['ค่ารถจากกรุงเทพฯ'],
      avgRating: 4.8,
      revCount: 40,
    },
    {
      name: 'แม่ฮ่องสอน ภูโคลน - บ้านรักไทย พักกายกลางสายหมอก',
      description: 'สัมผัสวิถีชีวิตชาวไทยภูเขา จิบชาอูหลงที่บ้านรักไทย ชมทะเลหมอกปางอุ๋ง',
      price: 8500.00,
      duration: '3 วัน 2 คืน',
      location: 'บ้านรักไทย, จ.แม่ฮ่องสอน',
      province: ThaiProvince.MAE_HONG_SON,
      region: ThaiRegion.NORTH,
      category: TourCategory.RELAXATION,
      type: TourType.PACKAGE,
      images: [
        'https://images.unsplash.com/photo-1623942004263-652f7596541f', // Ban Rak Thai
        'https://images.unsplash.com/photo-1589308078059-be1415eab4c3'  // Scenic road
      ],
      highlights: ['บ้านรักไทย', 'ปางอุ๋ง', 'ภูโคลน คันทรีคลับ'],
      included: ['ที่พักบ้านพักดิน', 'อาหาร 6 มื้อ', 'รถตู้ VIP'],
      excluded: ['ค่าเครื่องบินลงเชียงใหม่'],
      avgRating: 4.9,
      revCount: 8,
    },
    {
      name: 'สมุย พูลวิลล่าหรู & สปาระดับ 5 ดาว',
      description: 'ที่สุดของการพักผ่อนระดับพรีเมียม พักวิลล่าส่วนตัวริมหาด พร้อมสปานวดผ่อนคลาย',
      price: 45000.00,
      duration: '3 วัน 2 คืน',
      location: 'เกาะสมุย, จ.สุราษฎร์ธานี',
      province: ThaiProvince.SURAT_THANI,
      region: ThaiRegion.SOUTH,
      category: TourCategory.RELAXATION,
      type: TourType.PACKAGE,
      images: [
        'https://images.unsplash.com/photo-1540541338287-41700207dee6', // Luxury Hotel Samui
        'https://images.unsplash.com/photo-1573843502621-c34862b3f92c'  // Pool Villa
      ],
      highlights: ['พูลวิลล่าริมหาด', 'นวดสปาอโรม่า', 'ดินเนอร์ใต้แสงเทียน'],
      included: ['Luxury Villa', 'สปา 2 ชั่วโมง', 'รถรับส่งสนามบิน'],
      excluded: ['อาหารมื้อค่ำ'],
      avgRating: 4.7,
      revCount: 5,
    },
    {
      name: 'ผ้าไหมขอนแก่น - ทอเสื่อท้องถิ่น สัมผัสวิถีอีสาน',
      description: 'เรียนรู้กระบวนการทำผ้าไหมมัดหมี่แบบดั้งเดิม และกิจกรรม DIY ทำผ้ามัดย้อม',
      price: 1500.00,
      duration: '1 วัน',
      location: 'จ.ขอนแก่น',
      province: ThaiProvince.KHON_KAEN,
      region: ThaiRegion.NORTHEAST,
      category: TourCategory.CULTURE,
      type: TourType.ONE_DAY,
      images: [
        'https://images.unsplash.com/photo-1544641747-0e6e7371587a', // Thai Silk Weaving
        'https://images.unsplash.com/photo-1598501022312-3004bb980753'  // Isan village
      ],
      highlights: ['หมู่บ้านผ้าไหม', 'Workshop มัดย้อม', 'อาหารอีสานท้องถิ่น'],
      included: ['อุปกรณ์ Workshop', 'อาหารกลางวันแบบสำรับอีสาน'],
      excluded: ['ของซื้อส่วนตัว'],
      avgRating: 4.6,
      revCount: 12,
    },
    {
      name: 'เกาะเต่าสวรรค์คนรักการดำน้ำ - คอร์สดำน้ำเบื้องต้น',
      description: 'สำรวจโลกใต้ทะเลที่สวยงามที่สุดในอ่าวไทย ดำน้ำตื้นชมเต่าและฉลามหูขาว',
      price: 12500.00,
      duration: '4 วัน 3 คืน',
      location: 'เกาะเต่า, จ.สุราษฎร์ธานี',
      province: ThaiProvince.SURAT_THANI,
      region: ThaiRegion.SOUTH,
      category: TourCategory.ADVENTURE,
      type: TourType.PACKAGE,
      images: [
        'https://images.unsplash.com/photo-1544551763-46a013bb70d5', // Underwater Tau
        'https://images.unsplash.com/photo-1534067783941-51c9c23ecefd'  // Island view
      ],
      highlights: ['ดำน้ำเกาะนางยวน', 'ชมปลาการ์ตูน', 'ดินเนอร์ริมหาด'],
      included: ['ค่าคอร์สดำน้ำ', 'ที่พักติดทะเล', 'อุปกรณ์ครบชุด'],
      excluded: ['ค่าเรือข้ามฟาก'],
      avgRating: 5.0,
      revCount: 20,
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

  const tour1 = allTours.find(t => t.name.includes('ภูเก็ต - พีพี'))!;
  const tour2 = allTours.find(t => t.name.includes('พัทยา ผจญภัยเกาะล้าน'))!;
  const tour3 = allTours.find(t => t.name.includes('ญี่ปุ่น')) || allTours.find(t => t.name.includes('กระบี่ ปีนผาอ่าวไร่เลย์'))!; // Use Krabi as fallback for Japan
  const tour4 = allTours.find(t => t.name.includes('อัมพวา')) || allTours.find(t => t.name.includes('ตะลุยสตรีทฟู้ดเยาวราช'))!; // Use Yaowarat as fallback
  const tour5 = allTours.find(t => t.name.includes('เชียงราย')) || allTours.find(t => t.name.includes('เชียงใหม่ ยอดดอยอินทนนท์'))!; // Use Chiang Mai as fallback

  const schedule1 = allSchedules.find(s => s.tourId === tour1?.id)!;
  const schedule2_morning = allSchedules.find(s => s.tourId === tour2?.id && s.timeSlotName === 'รอบเช้า') || allSchedules.find(s => s.tourId === tour2?.id)!;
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

  // booking 3: วิชัย — ทัวร์ที่ 3 — ยืนยันแล้ว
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

  // booking 4: มานี — ทัวร์ที่ 4 — ยืนยันแล้ว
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
      userId: customers[0].id, // Note: customers length is 4 (0 to 3). customers[4] would be undefined.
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
