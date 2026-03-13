import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const tourNameFragment = 'แพ็คเกจทัวร์ภูเก็ต 1 ฟรี 1';
  
  const tour = await prisma.tour.findFirst({
    where: {
      name: {
        contains: 'ภูเก็ต 1 ฟรี 1',
      }
    }
  });

  if (!tour) {
    console.error(`Tour containing "ภูเก็ต 1 ฟรี 1" not found.`);
    return;
  }

  console.log(`Found tour: ${tour.name} (${tour.id})`);

  // Create 5 schedules starting from next week
  const today = new Date();
  
  for (let i = 1; i <= 5; i++) {
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() + (i * 7)); // Every week
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 2); // 3 days 2 nights
    
    await prisma.tourSchedule.create({
      data: {
        tourId: tour.id,
        startDate,
        endDate,
        price: tour.price,
        maxSeats: 30,
        bookedSeats: Math.floor(Math.random() * 10), // Random starting bookings
      }
    });
    
    console.log(`Created schedule: ${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
