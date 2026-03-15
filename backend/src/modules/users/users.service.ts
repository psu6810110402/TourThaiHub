import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { UpdateUserDto, UpdateUserProfileDto, ChangePasswordDto, UpdateUserRoleDto } from './users.dto';
import { PrismaService } from '../../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploadService: UploadService,
  ) { }

  async findAll() {
    return this.prisma.user.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
      }
    });
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id, deletedAt: null },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
      }
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async update(id: string, updateUserInput: UpdateUserDto) {
    // Legacy update method
    return { id, ...updateUserInput };
  }

  async updateProfile(id: string, updateProfileDto: UpdateUserProfileDto) {
    if (updateProfileDto.email) {
      const existingUser = await this.prisma.user.findUnique({
        where: { email: updateProfileDto.email }
      });
      if (existingUser && existingUser.id !== id) {
        throw new BadRequestException('Email already in use');
      }
    }

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: updateProfileDto,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      }
    });

    return updatedUser;
  }

  async changePassword(id: string, changePasswordDto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { id }
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.password) {
      throw new BadRequestException('Cannot change password for users registered via Google SSO');
    }

    const isPasswordValid = await bcrypt.compare(changePasswordDto.oldPassword, user.password);
    if (!isPasswordValid) {
      throw new BadRequestException('Invalid old password');
    }

    const hashedPassword = await bcrypt.hash(changePasswordDto.newPassword, 12);

    await this.prisma.user.update({
      where: { id },
      data: { password: hashedPassword }
    });

    return { success: true };
  }

  async updateAvatar(id: string, file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded');

    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    // 1. Upload to S3 in avatars folder
    const avatarKey = await this.uploadService.uploadFile(file, 'avatars');

    // 2. Delete old avatar if it exists in S3 (optional, depends if we store keys or URLs)
    // For now we assume we store the key/URL in the 'avatar' field.
    if (user.avatar && !user.avatar.includes('googleusercontent.com')) {
      await this.uploadService.deleteFile(user.avatar);
    }

    // 3. Update DB
    await this.prisma.user.update({
      where: { id },
      data: { avatar: avatarKey }
    });

    return avatarKey;
  }

  async remove(id: string) {
    await this.prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() }
    });
    return { success: true };
  }

  async updateUserRole(id: string, updateUserRoleDto: UpdateUserRoleDto, actionByAdminId: string) {
    const userToUpdate = await this.prisma.user.findUnique({
      where: { id, deletedAt: null }
    });

    if (!userToUpdate) {
      throw new NotFoundException('User not found');
    }

    // Prevent demoting if they are the only Admin active
    if (userToUpdate.role === 'ADMIN' && updateUserRoleDto.role === 'CUSTOMER') {
      const adminCount = await this.prisma.user.count({
        where: { role: 'ADMIN', deletedAt: null, isActive: true }
      });
      if (adminCount <= 1) {
        throw new BadRequestException('Cannot demote the last active admin.');
      }
    }

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: { role: updateUserRoleDto.role },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
      }
    });

    // Automatically create an audit log
    await this.prisma.auditLog.create({
      data: {
        actorId: actionByAdminId,
        entityType: 'User',
        entityId: id,
        action: 'UPDATE_ROLE',
        beforeData: { role: userToUpdate.role },
        afterData: { role: updateUserRoleDto.role },
      }
    });

    return updatedUser;
  }
}
