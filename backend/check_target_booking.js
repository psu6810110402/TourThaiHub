const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const bookingId = '21699b61-5520-4737-b062-12be207ca640';
  
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { payments: true }
  });

  console.log('\n--- TARGET BOOKING ---');
  console.log(JSON.stringify(booking, null, 2));

  const recentPayments = await prisma.payment.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5
  });

  console.log('\n--- RECENT PAYMENTS ---');
  console.log(JSON.stringify(recentPayments, null, 2));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
