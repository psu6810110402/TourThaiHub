import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from '../../prisma/prisma.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('UsersService', () => {
    let service: UsersService;
    let prismaService: PrismaService;

    const mockPrismaService = {
        user: {
            findMany: jest.fn(),
            findUnique: jest.fn(),
            update: jest.fn(),
        },
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UsersService,
                { provide: PrismaService, useValue: mockPrismaService },
            ],
        }).compile();

        service = module.get<UsersService>(UsersService);
        prismaService = module.get<PrismaService>(PrismaService);
        jest.clearAllMocks();
    });

    describe('updateProfile', () => {
        it('should update user profile successfully without email change', async () => {
            const updateDto = { firstName: 'NewName' };
            mockPrismaService.user.update.mockResolvedValue({ id: '1', ...updateDto });

            const result = await service.updateProfile('1', updateDto);

            expect(mockPrismaService.user.update).toHaveBeenCalledWith({
                where: { id: '1' },
                data: updateDto,
                select: expect.any(Object),
            });
            expect(result.firstName).toBe('NewName');
        });

        it('should update user profile with email and no conflict', async () => {
            const updateDto = { email: 'new@example.com' };
            mockPrismaService.user.findUnique.mockResolvedValue(null);
            mockPrismaService.user.update.mockResolvedValue({ id: '1', email: 'new@example.com' });

            const result = await service.updateProfile('1', updateDto);

            expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({ where: { email: updateDto.email } });
            expect(result.email).toBe('new@example.com');
        });

        it('should throw BadRequestException if email already in use', async () => {
            const updateDto = { email: 'used@example.com' };
            mockPrismaService.user.findUnique.mockResolvedValue({ id: '2', email: 'used@example.com' });

            await expect(service.updateProfile('1', updateDto)).rejects.toThrow(BadRequestException);
            expect(mockPrismaService.user.update).not.toHaveBeenCalled();
        });
    });

    describe('changePassword', () => {
        const userId = '1';
        const changePasswordDto = { oldPassword: 'old', newPassword: 'new' };

        it('should throw NotFoundException if user not found', async () => {
            mockPrismaService.user.findUnique.mockResolvedValue(null);

            await expect(service.changePassword(userId, changePasswordDto)).rejects.toThrow(NotFoundException);
        });

        it('should throw BadRequestException if old password is invalid', async () => {
            mockPrismaService.user.findUnique.mockResolvedValue({ id: userId, password: 'hashedOld' });
            (bcrypt.compare as jest.Mock).mockResolvedValue(false);

            await expect(service.changePassword(userId, changePasswordDto)).rejects.toThrow(
                new BadRequestException('Invalid old password')
            );
        });

        it('should hash new password and update user if valid', async () => {
            mockPrismaService.user.findUnique.mockResolvedValue({ id: userId, password: 'hashedOld' });
            (bcrypt.compare as jest.Mock).mockResolvedValue(true);
            (bcrypt.hash as jest.Mock).mockResolvedValue('hashedNew');
            mockPrismaService.user.update.mockResolvedValue({ id: userId });

            const result = await service.changePassword(userId, changePasswordDto);

            expect(bcrypt.compare).toHaveBeenCalledWith('old', 'hashedOld');
            expect(bcrypt.hash).toHaveBeenCalledWith('new', 10);
            expect(mockPrismaService.user.update).toHaveBeenCalledWith({
                where: { id: userId },
                data: { password: 'hashedNew' },
            });
            expect(result).toEqual({ success: true });
        });
    });
});
