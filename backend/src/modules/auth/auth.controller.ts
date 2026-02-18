// backend/src/modules/auth/auth.controller.ts
import { Request, Response } from 'express';
import { authService } from './auth.service'; // นำเข้า Service ที่มี Logic จริง
import { loginSchema, registerSchema } from './auth.dto'; // นำเข้าตัวตรวจข้อมูล

export const login = async (req: Request, res: Response) => {
  try {
    // 1. ตรวจสอบข้อมูลที่ส่งมาจากหน้าบ้านด้วย Zod
    const validatedData = loginSchema.parse(req.body);

    // 2. ส่งข้อมูลที่ตรวจแล้วให้ Service จัดการ
    const result = await authService.login(validatedData);

    // 3. ส่งคำตอบกลับไปพร้อม Token จริง
    res.status(200).json({ 
      message: 'Login successful', 
      token: result.token,
      user: result.user 
    });
  } catch (error: any) {
    // ถ้า Zod ตรวจพลาด หรือรหัสผ่านผิด จะมาตกที่นี่
    res.status(400).json({ message: error.message || 'Invalid request' });
  }
};

export const register = async (req: Request, res: Response) => {
  try {
    // 1. ตรวจสอบข้อมูล (firstName, lastName, email, etc.)
    const validatedData = registerSchema.parse(req.body);

    // 2. เรียก Service เพื่อบันทึกลง MySQL
    const user = await authService.register(validatedData);

    res.status(201).json({ 
      message: 'User registered successfully', 
      user 
    });
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Registration failed' });
  }
};