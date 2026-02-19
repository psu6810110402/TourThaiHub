// backend/src/modules/auth/auth.service.ts
import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { loginSchema, registerSchema } from './auth.dto';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret_jwt_key';

export const authService = {
  async login(data: z.infer<typeof loginSchema>) {
    // 1. Find user by email
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    // 2. Verify password
    if (!user || !(await bcrypt.compare(data.password, user.password))) {
      throw new Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    }

    // 3. Generate JWT token
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    return { 
      token, 
      user: { 
        id: user.id, 
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
      } 
    };
  },

  async register(data: z.infer<typeof registerSchema>) {
    // 1. Check if email exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error('อีเมลนี้ถูกใช้งานแล้ว');
    }

    // 2. Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // 3. Create user (ใช้ข้อมูลตาม Schema ใหม่ของคุณ)
    const newUser = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        firstName: data.firstName, // ตรวจสอบว่าใน dto ใช้ชื่อนี้ไหม
        lastName: data.lastName,
        phone: data.phone,
        role: Role.CUSTOMER,
      },
    });

    return { 
      id: newUser.id, 
      email: newUser.email, 
      firstName: newUser.firstName 
    };
  },
};