const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    // 1) หา User และ TourSchedule 
    const user = await prisma.user.findFirst({ where: { role: 'CUSTOMER' } });
    const schedule = await prisma.tourSchedule.findFirst({
        include: { tour: true },
    });

    if (!user || !schedule) {
        console.error('❌ ไม่พบ User หรือ TourSchedule ในฐานข้อมูล กรุณา seed ก่อน');
        return;
    }

    console.log(`✅ ใช้ User: ${user.email} (id: ${user.id})`);
    console.log(`✅ ใช้ Tour: ${schedule.tour.name} (tourId: ${schedule.tourId})`);
    console.log(`✅ ใช้ Schedule: ${schedule.id}`);

    // ลบ Booking เก่า (ถ้ามี) เพื่อกัน unique key error
    await prisma.booking.deleteMany({
        where: { userId: user.id, scheduleId: schedule.id }
    });

    // 2) สร้าง Booking ที่มีสถานะ CONFIRMED
    const booking = await prisma.booking.create({
        data: {
            bookingCode: `TEST-REV-${Date.now()}`,
            idempotencyKey: `test-review-${Date.now()}`,
            userId: user.id,
            scheduleId: schedule.id,
            totalPeople: 2,
            totalPrice: schedule.price || 1000,
            discountAmount: 0,
            netPrice: schedule.price || 1000,
            pricePerPersonSnapshot: schedule.price || 500,
            tourNameSnapshot: schedule.tour.name,
            scheduleDateSnapshot: schedule.startDate,
            contactName: 'Test User',
            contactPhone: '0812345678',
            contactEmail: user.email,
            status: 'CONFIRMED',       // ✅ สถานะยืนยันแล้ว
            paymentStatus: 'PAID',
            confirmedAt: new Date(),
        },
    });

    console.log(`\n🎉 สร้าง CONFIRMED Booking สำเร็จ!`);
    console.log(`   Booking ID: ${booking.id}`);
    console.log(`\n📋 ข้อมูลที่ต้องใช้ใน Postman:`);
    console.log(`   tourId : ${schedule.tourId}`);
    console.log(`   URL    : POST http://localhost:8000/api/reviews/tour/${schedule.tourId}`);
    console.log(`   Login  : POST http://localhost:8000/api/auth/login`);
    console.log(`            { "email": "${user.email}", "password": "password123" }`);
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
