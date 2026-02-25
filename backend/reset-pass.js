const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

async function reset() {
  const prisma = new PrismaClient();
  try {
    const hashedPassword = await bcrypt.hash('12345678', 10);
    
    await prisma.user.update({
      where: { email: 'admin@tourthaihub.com' },
      data: { password: hashedPassword }
    });
    console.log('✅ Admin password reset to: 12345678');

    await prisma.user.update({
      where: { email: 'user@tourthaihub.com' },
      data: { password: hashedPassword }
    });
    console.log('✅ User password reset to: 12345678');
  } catch (err) {
    console.error('Error during reset:', err.message);
  } finally {
    await prisma.$disconnect();
  }
}
reset();
