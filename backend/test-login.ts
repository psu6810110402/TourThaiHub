import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    const email = 'admin@tourthaihub.com';
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
        console.log('User not found!');
        return;
    }

    console.log('Stored hashed password:', user.password);

    const match = await bcrypt.compare('password123', user.password);
    console.log('Password match:', match);
}

main().finally(async () => {
    await prisma.$disconnect();
});
