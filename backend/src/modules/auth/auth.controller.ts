import { Body, Controller, Post, HttpCode, HttpStatus, Res, UseGuards } from '@nestjs/common';
import { Throttle, SkipThrottle } from '@nestjs/throttler';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

// ── Cookie Options ──
const COOKIE_OPTIONS = (isProduction: boolean) => ({
  httpOnly: true,
  secure: isProduction,
  sameSite: 'strict' as const,
  path: '/',
  maxAge: 24 * 60 * 60 * 1000, // 1 day (ตรงกับ JWT expiresIn)
});

@Controller('auth')
@SkipThrottle() // Override global throttle — use custom per endpoint
export class AuthController {
  constructor(private authService: AuthService) {}

  // S10: Login — strict rate limit (5 per minute to prevent brute force)
  @Throttle({ default: { ttl: 60000, limit: 5 } })
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(loginDto);
    const isProduction = process.env.NODE_ENV === 'production';

    res.cookie('access_token', result.access_token, COOKIE_OPTIONS(isProduction));

    // ✅ ส่งแค่ user data — ไม่ส่ง token ใน body
    return {
      success: true,
      message: 'เข้าสู่ระบบสำเร็จ',
      user: result.user,
    };
  }

  // S10: Register — moderate rate limit (3 per minute)
  @Throttle({ default: { ttl: 60000, limit: 3 } })
  @HttpCode(HttpStatus.CREATED)
  @Post('register')
  async register(
    @Body() registerDto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.register(registerDto);
    const isProduction = process.env.NODE_ENV === 'production';

    res.cookie('access_token', result.access_token, COOKIE_OPTIONS(isProduction));

    // ✅ ส่งแค่ user data — ไม่ส่ง token ใน body
    return {
      success: true,
      message: 'สมัครสมาชิกสำเร็จ',
      user: result.user,
    };
  }

  // ✅ Logout — clear cookie
  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async logout(@Res({ passthrough: true }) res: Response) {
    const isProduction = process.env.NODE_ENV === 'production';

    res.clearCookie('access_token', {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'strict',
      path: '/',
    });

    return {
      success: true,
      message: 'ออกจากระบบสำเร็จ',
    };
  }

  // S10: Forgot password — strict rate limit (3 per minute)
  @Throttle({ default: { ttl: 60000, limit: 3 } })
  @HttpCode(HttpStatus.OK)
  @Post('forgot-password')
  async forgotPassword(@Body() body: ForgotPasswordDto) {
    return this.authService.forgotPassword(body.email);
  }
}
