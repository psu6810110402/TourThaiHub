import { Controller, Get, Param, Patch, Body, Delete, UseGuards, Req, Post, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { AuthenticatedRequest } from '../../shared/types/request.types';
import { UsersService } from './users.service';
import { UpdateUserDto, UpdateUserProfileDto, ChangePasswordDto, UpdateUserRoleDto } from './users.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Req() req: AuthenticatedRequest) {
    const user = await this.usersService.findById(req.user.userId);
    return { message: 'Get current user profile', data: user };
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  async updateProfile(
    @Req() req: AuthenticatedRequest,
    @Body() updateProfileDto: UpdateUserProfileDto,
  ) {
    const user = await this.usersService.updateProfile(req.user.userId, updateProfileDto);
    return { message: 'Update current user profile', data: user };
  }

  @Patch('me/password')
  @UseGuards(JwtAuthGuard)
  async changePassword(
    @Req() req: AuthenticatedRequest,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    await this.usersService.changePassword(req.user.userId, changePasswordDto);
    return { message: 'Password changed successfully' };
  }

  @Post('me/avatar')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('avatar'))
  async updateAvatar(
    @Req() req: AuthenticatedRequest,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const avatarUrl = await this.usersService.updateAvatar(req.user.userId, file);
    return { message: 'Avatar updated successfully', url: avatarUrl };
  }

  @Get()
  async findAll() {
    const users = await this.usersService.findAll();
    return { message: 'Get all users', data: users };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const user = await this.usersService.findById(id);
    return { message: `Get user ${id}`, data: user };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateUserInput: UpdateUserDto) {
    const user = await this.usersService.update(id, updateUserInput);
    return { message: `Update user ${id}`, data: user };
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const result = await this.usersService.remove(id);
    return { message: `Delete user ${id}`, data: result };
  }

  @Patch(':id/role')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async updateRole(
    @Param('id') id: string,
    @Body() updateUserRoleDto: UpdateUserRoleDto,
    @Req() req: AuthenticatedRequest
  ) {
    const user = await this.usersService.updateUserRole(id, updateUserRoleDto, req.user.userId);
    return { message: `User role updated successfully`, data: user };
  }
}
