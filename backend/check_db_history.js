const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const targetId = 'fd2f9989-b8d7-403d-bed1-cf0b319d1d16'; // The cancelled one
  
  const hists = await prisma.bookingStatusHistory.findMany({
    where: { bookingId: targetId },
    orderBy: { createdAt: 'asc' }
  });

  console.log('\n--- STATUS HISTORY for BK260317-IBHCFB ---');
  console.log(JSON.stringify(hists, null, 2));

  // Also check the PENDING one
  const pendingId = 'fd908b98-952c-4971-8b21-4ea2d076d375';
  const histsPending = await prisma.bookingStatusHistory.findMany({
    where: { bookingId: pendingId },
    orderBy: { createdAt: 'asc' }
  });

  console.log('\n--- STATUS HISTORY for BK260317-LCO75J ---');
  console.log(JSON.stringify(histsPending, null, 2));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
