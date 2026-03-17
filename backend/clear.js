const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
    console.log('Clearing Schedule related tables...');
    await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0;');
    await prisma.$executeRawUnsafe('DELETE FROM `Booking`;');
    await prisma.$executeRawUnsafe('DELETE FROM `TourSchedule`;');
    await prisma.$executeRawUnsafe('DELETE FROM `Tour`;');
    await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1;');
    console.log('Tables cleared.');
}
main().catch(console.error).finally(() => prisma.$disconnect());
