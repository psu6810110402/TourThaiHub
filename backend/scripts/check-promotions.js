const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const promotions = await prisma.promotion.findMany();
  console.log('Total Promotions in DB:', promotions.length);
  console.log('Promotions:', JSON.stringify(promotions, null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
