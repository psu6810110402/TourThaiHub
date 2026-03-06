const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
    console.log('Clearing Schedule related tables...');
    await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0;');
    await prisma.$executeRawUnsafe('TRUNCATE TABLE `Booking`;');
    await prisma.$executeRawUnsafe('TRUNCATE TABLE `TourSchedule`;');
    await prisma.$executeRawUnsafe('TRUNCATE TABLE `Tour`;');
    await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1;');
    console.log('Tables cleared.');
}
main().catch(console.error).finally(() => prisma.$disconnect());
