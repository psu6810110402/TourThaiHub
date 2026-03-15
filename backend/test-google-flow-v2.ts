import { PrismaClient, Role, UserStatus } from '@prisma/client';
import { AuthService } from './src/modules/auth/auth.service';
import { JwtService } from '@nestjs/jwt';

const prisma = new PrismaClient();
const jwtService = new JwtService({ secret: 'secret' }); // Mock secret
const authService = new AuthService(prisma as any, jwtService);

async function test() {
  const testEmail = 'new-user-google@example.com';
  
  console.log('--- Cleanup ---');
  await prisma.user.deleteMany({ where: { email: testEmail } });

  console.log('--- Case: Google Login for New User ---');
  const result = await authService.googleLogin({ 
    email: testEmail, 
    googleId: 'google-123',
    firstName: 'Google',
    lastName: 'User',
    avatar: 'http://avatar.url'
  });

  if (result.user.status === UserStatus.INCOMPLETE) {
    console.log('PASSED: New Google user created with INCOMPLETE status');
    
    // Verify values from Google are saved
    const user = await prisma.user.findUnique({ where: { email: testEmail } });
    if (user && user.firstName === 'Google' && user.lastName === 'User' && user.googleId === 'google-123') {
      console.log('PASSED: User data from Google correctly saved');
    } else {
      console.error('FAILED: User data not saved correctly', user);
    }
  } else {
    console.error('FAILED: User status is', result.user.status);
  }

  console.log('--- Case: Google Login for Existing User ---');
  const existingEmail = 'existing@example.com';
  await prisma.user.deleteMany({ where: { email: existingEmail } });
  await prisma.user.create({
    data: {
      email: existingEmail,
      firstName: 'Existing',
      lastName: 'User',
      status: UserStatus.ACTIVE,
      role: Role.CUSTOMER
    }
  });

  const result2 = await authService.googleLogin({ 
    email: existingEmail, 
    googleId: 'google-456',
    firstName: 'Existing',
    lastName: 'User'
  });

  if (result2.user.status === UserStatus.ACTIVE) {
    console.log('PASSED: Existing ACTIVE user remains ACTIVE');
  } else {
    console.error('FAILED: User status changed', result2.user.status);
  }

  console.log('--- Cleanup ---');
  await prisma.user.deleteMany({ where: { email: testEmail } });
  await prisma.user.deleteMany({ where: { email: existingEmail } });
}

test()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
