const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const promotions = [
    {
      code: 'SUMMER20',
      discountType: 'PERCENTAGE',
      discountValue: 20,
      minSpend: 0,
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31'),
      isActive: true,
      description: 'ส่วนลดรับซัมเมอร์สำหรับทัวร์ทะเล'
    },
    {
      code: 'THAIHUBNEW',
      discountType: 'FIXED_AMOUNT',
      discountValue: 500,
      minSpend: 1000,
      startDate: new Date('2024-01-01'),
      endDate: new Date('2099-12-31'),
      isActive: true,
      description: 'ส่วนลดสำหรับลูกค้าใหม่จองครั้งแรก'
    }
  ];

  for (const promo of promotions) {
    const { description, ...promoData } = promo;
    await prisma.promotion.upsert({
      where: { code: promo.code },
      update: {
        ...promoData,
        // Assuming description might need to be stored in metadata or similar if not in schema
      },
      create: {
        ...promoData,
      },
    });
  }

  console.log('Promotions seeded successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
