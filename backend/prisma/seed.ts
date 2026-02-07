import { prisma } from '../src/shared/config/database';

async function main() {
  // Seed Tours
  await prisma.tour.createMany({
    data: [
      {
        title: 'เกาะสมุย 3 วัน 2 คืน',
        description: 'ทัวร์เกาะสมุย พักโรงแรม 5 ดาว รวมอาหาร 3 มื้อ',
        price: 5990,
        duration: 3,
        location: 'เกาะสมุย, สุราษฎร์ธานี',
        startDate: new Date('2026-03-01'),
        endDate: new Date('2026-03-03'),
      },
      {
        title: 'เชียงใหม่ดอยอินทนนท์ 2 วัน 1 คืน',
        description: 'สัมผัสความหนาวบนยอดดอยสูงที่สุดในไทย',
        price: 3490,
        duration: 2,
        location: 'เชียงใหม่',
        startDate: new Date('2026-03-15'),
        endDate: new Date('2026-03-16'),
      },
    ],
  });

  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
