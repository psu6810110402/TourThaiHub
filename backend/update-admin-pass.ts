import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    const hashedPassword = await bcrypt.hash('password123', 10);

    await prisma.user.update({
        where: { email: 'admin@tourthaihub.com' },
        data: { password: hashedPassword }
    });
    console.log('Admin password updated successfully to password123');

    const userHashedPassword = await bcrypt.hash('password123', 10);
    await prisma.user.update({
        where: { email: 'user@tourthaihub.com' },
        data: { password: userHashedPassword }
    });
    console.log('User password updated successfully to password123');
}

main().finally(async () => {
    await prisma.$disconnect();
});
