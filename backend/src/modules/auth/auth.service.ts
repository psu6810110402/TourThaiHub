import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { CompleteProfileDto } from './dto/complete-profile.dto';
import * as bcrypt from 'bcrypt';
import { User, Role, UserStatus } from '@prisma/client';

/** Excludes password from user entity — Principle of Least Privilege */
type SafeUser = Omit<User, 'password' | 'deletedAt'>;

interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
}

interface AuthResponse {
  access_token: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string | null;
    role: Role;
    status: UserStatus;
  };
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) { }

  /**
   * Validates user credentials.
   * Returns SafeUser (without password) on success, null on failure.
   * 
   * Security checks:
   * - bcrypt.compare for timing-safe password verification
   * - isActive check (banned users cannot login)
   * - Fail-Safe Default: return null (deny) on any failure
   */
  async validateUser(email: string, pass: string): Promise<SafeUser | null> {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    // Fail-Safe Default: deny if user not found
    if (!user) {
      return null;
    }

    // Security: Blocked/banned users cannot login
    if (!user.isActive) {
      this.logger.warn(`Login attempt by deactivated user: ${email}`);
      return null;
    }

    // Security: Soft-deleted users cannot login
    if (user.deletedAt) {
      return null;
    }

    // Guard: Users registered via Google might not have a password
    if (!user.password) {
      this.logger.warn(`Login attempt with password for SSO user: ${email}`);
      return null;
    }

    // Timing-safe password comparison via bcrypt
    const isPasswordValid = await bcrypt.compare(pass, user.password);
    if (!isPasswordValid) {
      return null;
    }

    // Principle of Least Privilege: strip password before returning
    const { password: _password, deletedAt: _deleted, ...safeUser } = user;
    return safeUser as SafeUser;
  }

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const user = await this.validateUser(loginDto.email, loginDto.password);

    if (!user) {
      // Economy of Mechanism: single generic error message
      // prevents email enumeration
      throw new UnauthorizedException('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        status: user.status,
      },
    };
  }

  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    // Check for existing user
    const existingUser = await this.prisma.user.findUnique({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new ConflictException('อีเมลนี้ถูกใช้งานแล้ว');
    }

    // bcrypt with salt rounds 12 (stronger than default 10)
    const hashedPassword = await bcrypt.hash(registerDto.password, 12);

    const newUser = await this.prisma.user.create({
      data: {
        email: registerDto.email,
        password: hashedPassword,
        firstName: registerDto.firstName,
        lastName: registerDto.lastName,
        // Fail-Safe Default: new local users are always CUSTOMER and ACTIVE (since they fill all fields)
        role: Role.CUSTOMER,
        status: UserStatus.ACTIVE,
      },
    });

    const payload: JwtPayload = {
      sub: newUser.id,
      email: newUser.email,
      role: newUser.role,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: newUser.id,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        role: newUser.role,
        status: newUser.status,
      },
    };
  }

  async forgotPassword(email: string) {
    // Constant-time response prevents email enumeration
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (user) {
      // TODO: Implement real password reset with:
      // 1. Generate crypto.randomUUID() reset token
      // 2. Hash token, save to DB with 1-hour expiry
      // 3. Send email via AWS SES / SendGrid
      this.logger.log(`[Mock Email] Password reset link sent to ${email}`);
    }

    // Constant-time response prevents email enumeration
    return { message: 'หากอีเมลนี้ลงทะเบียนอยู่ ลิงก์รีเซ็ตรหัสผ่านจะถูกส่งไปให้' };
  }

  async googleLogin(reqUser: any, registrationData?: CompleteProfileDto): Promise<AuthResponse> {
    if (!reqUser) {
      throw new UnauthorizedException('No user from google');
    }

    // Check if user exists by email
    let user = await this.prisma.user.findUnique({
      where: { email: reqUser.email },
    });

    if (!user) {
      // User doesn't exist, create a new one using Google profile data
      user = await this.prisma.user.create({
        data: {
          email: reqUser.email,
          firstName: reqUser.firstName,
          lastName: reqUser.lastName,
          avatar: reqUser.avatar,
          provider: 'GOOGLE',
          googleId: reqUser.googleId,
          role: Role.CUSTOMER,
          // Left password undefined/null
        },
      });
    } else {
      // If user exists but doesn't have a googleId (e.g., they registered locally first)
      // we can link the accounts here by updating the googleId and provider.
      if (!user.googleId) {
        user = await this.prisma.user.update({
          where: { id: user.id },
          data: {
            googleId: reqUser.googleId,
            provider: 'GOOGLE',
            avatar: user.avatar || reqUser.avatar, // keep existing avatar if present
          },
        });
      }
    }

    // Check for banned / deleted users
    if (!user.isActive || user.deletedAt) {
      this.logger.warn(`SSO Login attempt by deactivated/deleted user: ${user.email}`);
      throw new UnauthorizedException('บัญชีผู้ใช้นี้ถูกระงับการใช้งาน');
    }

    // Generate JWT token
    const isTemporary = user.status === UserStatus.INCOMPLETE;
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      isTemporary,
    };

    // Registration Token (Temporary) stays for 15 mins, Real token stays for 24h (default in module)
    const tokenOptions: any = isTemporary ? { expiresIn: '15m' } : {};

    return {
      access_token: this.jwtService.sign(payload, tokenOptions),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        status: user.status,
      },
    };
  }

  async completeProfile(userId: string, data: CompleteProfileDto): Promise<AuthResponse> {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        status: UserStatus.ACTIVE,
      },
    });

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        status: user.status,
      },
    };
  }
}
