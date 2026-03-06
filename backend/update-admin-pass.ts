import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// ⚠️ ใช้ env variable — ห้าม hardcode password
const NEW_PASSWORD = process.env.RESET_PASSWORD;
const SALT_ROUNDS = 12;

async function main() {
    if (!NEW_PASSWORD) {
        console.error('❌ กรุณาตั้ง RESET_PASSWORD environment variable');
        console.error('   ตัวอย่าง: RESET_PASSWORD=MySecure@123 npx ts-node update-admin-pass.ts');
        process.exit(1);
    }

    const hashedPassword = await bcrypt.hash(NEW_PASSWORD, SALT_ROUNDS);

    await prisma.user.update({
        where: { email: 'admin@tourthaihub.com' },
        data: { password: hashedPassword }
    });
    console.log('✅ Admin password updated successfully');

    const userHashedPassword = await bcrypt.hash(NEW_PASSWORD, SALT_ROUNDS);
    await prisma.user.update({
        where: { email: 'user@tourthaihub.com' },
        data: { password: userHashedPassword }
    });
    console.log('✅ User password updated successfully');
}

main().finally(async () => {
    await prisma.$disconnect();
});
