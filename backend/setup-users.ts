import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// ⚠️ ใช้ env variable — ห้าม hardcode password
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin@1234';
const USER_PASSWORD = process.env.SEED_USER_PASSWORD || 'User@1234';
const SALT_ROUNDS = 12;

async function main() {
    // Admin User
    const adminEmail = 'admin@tourthaihub.com';

    // Normal User
    const userEmail = 'user@tourthaihub.com';

    console.log('Starting user creation...');

    // Create Admin
    const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (existingAdmin) {
        if (existingAdmin.role !== Role.ADMIN) {
            await prisma.user.update({
                where: { email: adminEmail },
                data: { role: Role.ADMIN }
            });
            console.log('Existing admin user updated to ADMIN role');
        } else {
            console.log('Admin user already exists');
        }
    } else {
        const hashedAdminPassword = await bcrypt.hash(ADMIN_PASSWORD, SALT_ROUNDS);
        await prisma.user.create({
            data: {
                email: adminEmail,
                password: hashedAdminPassword,
                firstName: 'System',
                lastName: 'Admin',
                role: Role.ADMIN,
            },
        });
        console.log(`Created new admin: ${adminEmail}`);
    }

    // Create Normal User
    const existingUser = await prisma.user.findUnique({ where: { email: userEmail } });
    if (existingUser) {
        console.log('Normal user already exists');
    } else {
        const hashedUserPassword = await bcrypt.hash(USER_PASSWORD, SALT_ROUNDS);
        await prisma.user.create({
            data: {
                email: userEmail,
                password: hashedUserPassword,
                firstName: 'Normal',
                lastName: 'Customer',
                role: Role.CUSTOMER,
            },
        });
        console.log(`Created new normal user: ${userEmail}`);
    }

    console.log('User setup complete!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
