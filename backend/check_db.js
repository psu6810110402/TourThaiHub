const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
    select: {
      id: true,
      bookingCode: true,
      status: true,
      paymentStatus: true,
      netPrice: true,
      createdAt: true
    }
  });

  console.log('\n--- RECENT BOOKINGS ---');
  console.log(JSON.stringify(bookings, null, 2));

  const payments = await prisma.payment.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5
  });

  console.log('\n--- RECENT PAYMENTS ---');
  console.log(JSON.stringify(payments, null, 2));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
