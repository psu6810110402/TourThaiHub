const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

async function check() {
  const prisma = new PrismaClient();
  try {
    const allUsers = await prisma.user.findMany();
    console.log('--- USER LIST ---');
    allUsers.forEach(u => {
      console.log(`Email: [${u.email}] (Len: ${u.email.length}), Role: ${u.role}`);
    });
    
    const admin = allUsers.find(u => u.email.trim() === 'admin@tourthaihub.com');
    if (admin) {
      const match = await bcrypt.compare('12345678', admin.password);
      console.log('--- VERIFICATION ---');
      console.log(`Testing admin login with "12345678": ${match ? '✅ MATCH' : '❌ FAIL'}`);
    }
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await prisma.$disconnect();
  }
}
check();
