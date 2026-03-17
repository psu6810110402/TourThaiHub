import { PrismaClient, BookingStatus, PaymentStatus, Gender } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting to seed bookings & attendees for all tours...');

  const tours = await prisma.tour.findMany();
  const customers = await prisma.user.findMany({ where: { role: 'CUSTOMER' } });

  if (customers.length === 0) {
    console.log('❌ No customers found. Please run seed.ts first.');
    return;
  }

  const now = new Date();
  const future = (days: number) => new Date(now.getTime() + days * 86400000);
  const past = (days: number) => new Date(now.getTime() - days * 86400000);

  const firstNames = ['สมพร', 'วิไล', 'ประทีป', 'กานต์', 'อารี', 'มงคล', 'นภา', 'สิงหา', 'ธิดา', 'เดชา', 'ทวี', 'สุชาติ', 'นพพล', 'จินตนา', 'ลัดดา', 'วินัย'];
  const lastNames = ['บุญมา', 'มีทรัพย์', 'จันทร์ดี', 'สว่างวงษ์', 'รักชาติ', 'ทองคำ', 'เจริญผล', 'สุดประเสริฐ', 'พิทักษ์ไท', 'สมหวัง'];

  let totalSchedules = 0;
  let totalBookings = 0;
  let totalAttendees = 0;

  for (const tour of tours) {
    let schedules = await prisma.tourSchedule.findMany({ where: { tourId: tour.id } });
    if (schedules.length === 0) {
      const durationMatch = tour.duration.match(/\d+/);
      const durationDays = durationMatch ? parseInt(durationMatch[0]) : 1;
      
      const sch1 = await prisma.tourSchedule.create({
        data: {
          tourId: tour.id,
          startDate: future(14),
          endDate: future(14 + durationDays),
          maxSeats: tour.maxPeople || 20,
          price: tour.price,
          status: 'AVAILABLE',
        }
      });
      const sch2 = await prisma.tourSchedule.create({
        data: {
          tourId: tour.id,
          startDate: future(30),
          endDate: future(30 + durationDays),
          maxSeats: tour.maxPeople || 20,
          price: tour.price,
          status: 'AVAILABLE',
        }
      });
      schedules = [sch1, sch2];
      totalSchedules += 2;
    }

    // Create 3 to 8 bookings per schedule to make it look active
    for (const schedule of schedules) {
      const numBookings = Math.floor(Math.random() * 6) + 3;
      
      for (let i = 0; i < numBookings; i++) {
        const customer = customers[Math.floor(Math.random() * customers.length)];
        const totalPeople = Math.floor(Math.random() * 4) + 1; // 1 to 4 people per booking
        const pricePerPerson = Number(schedule.price || tour.price);
        const totalPrice = pricePerPerson * totalPeople;

        const bookingCode = `BK${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}-${schedule.id.substring(0, 4)}`;
        const idemKey = `idem-${Date.now()}-${Math.random()}`;

        const isPast = schedule.startDate && schedule.startDate < now;
        const status = isPast ? 'COMPLETED' : 'CONFIRMED';
        const paymentStatus = 'PAID';

        const booking = await prisma.booking.create({
          data: {
            bookingCode,
            idempotencyKey: idemKey,
            userId: customer.id,
            scheduleId: schedule.id,
            tourNameSnapshot: tour.name,
            pricePerPersonSnapshot: pricePerPerson,
            scheduleDateSnapshot: schedule.startDate || future(7),
            contactName: `${customer.firstName} ${customer.lastName || ''}`.trim(),
            contactPhone: customer.phone || '0812345678',
            contactEmail: customer.email,
            totalPeople: totalPeople,
            totalPrice: totalPrice,
            discountAmount: 0,
            netPrice: totalPrice,
            status: status as BookingStatus,
            paymentStatus: paymentStatus as PaymentStatus,
            version: 1,
            bookedAt: past(Math.floor(Math.random() * 10) + 1),
            confirmedAt: past(Math.floor(Math.random() * 5) + 1),
          }
        });
        totalBookings++;

        // Add Attendees
        for (let j = 0; j < totalPeople; j++) {
          let fName: string = (customer.firstName || 'Customer') as string;
          let lName: string = (customer.lastName || '') as string;

          if (j > 0) {
            fName = firstNames[Math.floor(Math.random() * firstNames.length)];
            lName = lastNames[Math.floor(Math.random() * lastNames.length)];
          }

          await prisma.bookingAttendee.create({
            data: {
              bookingId: booking.id,
              firstName: fName,
              lastName: lName,
              gender: j % 2 === 0 ? Gender.MALE : Gender.FEMALE,
              dateOfBirth: past(365 * (20 + Math.floor(Math.random() * 30))) // 20-50 years old
            }
          });
          totalAttendees++;
        }
      }
    }
  }

  console.log(`✅ Seeded ${totalSchedules} new schedules.`);
  console.log(`✅ Seeded ${totalBookings} new bookings.`);
  console.log(`✅ Seeded ${totalAttendees} new booking attendees.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
