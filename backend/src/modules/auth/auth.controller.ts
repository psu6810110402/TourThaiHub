import { Body, Controller, Post, Get, Req, HttpCode, HttpStatus, Res, UseGuards, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Throttle, SkipThrottle } from '@nestjs/throttler';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { CompleteProfileDto } from './dto/complete-profile.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

// ── Cookie Options ──
const COOKIE_OPTIONS = (isProduction: boolean) => ({
  httpOnly: true,
  secure: isProduction,
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 24 * 60 * 60 * 1000, // 1 day (ตรงกับ JWT expiresIn)
});

@Controller('auth')
@SkipThrottle() // Override global throttle — use custom per endpoint
export class AuthController {
  constructor(private authService: AuthService) { }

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

  // ── Google SSO ──
  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth(@Req() req: Request) {
    // Guard initiates the Google OAuth flow
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Req() req: any, @Res({ passthrough: true }) res: Response) {
    // user payload comes from GoogleStrategy.validate
    const result = await this.authService.googleLogin(req.user);
    const isProduction = process.env.NODE_ENV === 'production';
    const frontendUrl = process.env.CORS_ORIGIN?.split(',')[0] || 'http://localhost:3010';

    if (result.user.status === 'INCOMPLETE') {
      // 🚧 ถ้าข้อมูลยังไม่ครบ: ส่ง RegToken ผ่าน URL ไปให้หน้า Complete Profile
      return res.redirect(`${frontendUrl}/auth/complete-profile?regToken=${result.access_token}`);
    }

    // ✅ ถ้าข้อมูลครบ: เซ็ต Cookie ปกติ
    res.cookie('access_token', result.access_token, COOKIE_OPTIONS(isProduction));

    // Redirect to frontend upon successful login
    res.redirect(`${frontendUrl}/login/success`);
  }

  @Post('complete-profile')
  @UseGuards(JwtAuthGuard)
  async completeProfile(
    @Req() req: any,
    @Body() completeProfileDto: CompleteProfileDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    // Check if it's a temporary token
    if (!req.user.isTemporary) {
      throw new UnauthorizedException('Invalid registration token');
    }

    const result = await this.authService.completeProfile(req.user.userId, completeProfileDto);
    const isProduction = process.env.NODE_ENV === 'production';

    // Issue the real access token in cookie
    res.cookie('access_token', result.access_token, COOKIE_OPTIONS(isProduction));

    return {
      success: true,
      message: 'สมัครสมาชิกสมบูรณ์',
      user: result.user,
    };
  }
}
