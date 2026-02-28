const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

async function check() {
  const prisma = new PrismaClient();
  try {
    const user = await prisma.user.findUnique({ where: { email: 'admin@tourthaihub.com' } });
    if (!user) {
      console.log('❌ No admin user found in DB!');
      const allUsers = await prisma.user.findMany({ select: { email: true } });
      console.log('Available users:', allUsers.map(u => u.email));
      return;
    }
    console.log('✅ User found:', user.email, 'Role:', user.role);
    console.log('Password hash:', user.password);
    
    const match = await bcrypt.compare('admin123', user.password);
    console.log('Password match test with "admin123":', match);
  } catch (err) {
    console.error('Error during check:', err);
  } finally {
    await prisma.$disconnect();
  }
}
check();
