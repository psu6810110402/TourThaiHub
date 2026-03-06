import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// ⚠️ ใช้ env variable หรือ argument — ห้าม hardcode password
const TEST_PASSWORD = process.env.TEST_PASSWORD || process.argv[2];

async function main() {
    if (!TEST_PASSWORD) {
        console.error('❌ กรุณาระบุ password ที่ต้องการทดสอบ');
        console.error('   ตัวอย่าง: TEST_PASSWORD=Admin@1234 npx ts-node test-login.ts');
        console.error('   หรือ:     npx ts-node test-login.ts Admin@1234');
        process.exit(1);
    }

    const email = 'admin@tourthaihub.com';
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
        console.log('❌ User not found!');
        return;
    }

    console.log('📧 Email:', email);
    console.log('🔐 Stored hash:', user.password.substring(0, 20) + '...');

    const match = await bcrypt.compare(TEST_PASSWORD, user.password);
    console.log('✅ Password match:', match);
}

main().finally(async () => {
    await prisma.$disconnect();
});
