
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { Role } from '@prisma/client';
import { Request } from 'express';

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
  isTemporary?: boolean;
}

export interface RequestUser {
  userId: string;
  email: string;
  role: Role;
  isTemporary: boolean;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    const secret = configService.get<string>('JWT_SECRET');

    // Fail-Safe Default: REFUSE to start if no JWT_SECRET configured
    if (!secret) {
      throw new Error('JWT_SECRET environment variable is required');
    }

    super({
      // ✅ อ่าน token จาก Cookie ก่อน, fallback เป็น Bearer header (สำหรับ Swagger/API testing)
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request) => request?.cookies?.access_token,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  /**
   * Complete Mediation: Every request re-validates the user from DB.
   * This catches:
   * - Banned users (isActive = false)
   * - Deleted users (deletedAt not null)
   * - Users whose role changed after token was issued
   */
  async validate(payload: JwtPayload): Promise<RequestUser> {
    if (!payload || !payload.sub) {
      throw new UnauthorizedException('Invalid token payload');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true, isActive: true, deletedAt: true },
    });

    // Fail-Safe: deny if user not found
    if (!user) {
      this.logger.warn(`Auth failed: User not found in DB (ID: ${payload.sub}, Email: ${payload.email})`);
      throw new UnauthorizedException('ไม่พบผู้ใช้');
    }

    // Security: banned users' tokens are immediately invalid
    if (!user.isActive) {
      this.logger.warn(`Auth failed: Account in-active (Email: ${user.email})`);
      throw new UnauthorizedException('บัญชีถูกระงับ');
    }

    // Security: deleted users' tokens are immediately invalid
    if (user.deletedAt) {
      this.logger.warn(`Auth failed: Account deleted (Email: ${user.email})`);
      throw new UnauthorizedException('บัญชีถูกลบ');
    }

    // Return fresh role from DB (not stale JWT claim)
    // Principle of Complete Mediation
    return {
      userId: user.id,
      email: user.email,
      role: user.role,
      isTemporary: !!payload.isTemporary,
    };
  }
}
