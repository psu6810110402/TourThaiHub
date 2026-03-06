import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Role } from '@prisma/client';

import { AuthenticatedRequest } from '../../shared/types/request.types';

type MockRequest = any; // Fallback to any for mock request in tests to avoid complex express mock types

describe('UsersController', () => {
    let controller: UsersController;
    let service: UsersService;

    const mockUser = {
        id: '123',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        phone: '1234567890',
        role: Role.CUSTOMER,
    };

    const mockUsersService = {
        findById: jest.fn().mockResolvedValue(mockUser),
        updateProfile: jest.fn().mockResolvedValue(mockUser),
        changePassword: jest.fn().mockResolvedValue({ success: true }),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [UsersController],
            providers: [
                {
                    provide: UsersService,
                    useValue: mockUsersService,
                },
            ],
        })
            .overrideGuard(JwtAuthGuard)
            .useValue({
                canActivate: (context: ExecutionContext) => {
                    const req = context.switchToHttp().getRequest();
                    if (!req.user) {
                        throw new UnauthorizedException();
                    }
                    return true;
                },
            })
            .compile();

        controller = module.get<UsersController>(UsersController);
        service = module.get<UsersService>(UsersService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('GET /users/me', () => {
        it('should return the current user profile', async () => {
            const mockRequest: MockRequest = {
                user: {
                    userId: '123',
                    email: 'test@example.com',
                    role: Role.CUSTOMER,
                },
            };

            const result = await controller.getProfile(mockRequest as AuthenticatedRequest);

            expect(service.findById).toHaveBeenCalledWith('123');
            expect(result).toEqual({
                message: 'Get current user profile',
                data: mockUser,
            });
        });

        it('should throw 401 when unauthorized (no user object)', async () => {
            const mockRequest = {} as any;
            await expect(controller.getProfile(mockRequest)).rejects.toThrow();
        });
    });
// 
    describe('PATCH /users/me', () => {
        it('should update the current user profile', async () => {
            const mockRequest: MockRequest = {
                user: {
                    userId: '123',
                },
            };
            const updateDto = { firstName: 'Updated' };

            const result = await controller.updateProfile(mockRequest as AuthenticatedRequest, updateDto);

            expect(service.updateProfile).toHaveBeenCalledWith('123', updateDto);
            expect(result).toEqual({
                message: 'Update current user profile',
                data: mockUser,
            });
        });
    });

    describe('PATCH /users/me/password', () => {
        it('should change the current user password', async () => {
            const mockRequest: MockRequest = {
                user: {
                    userId: '123',
                },
            };
            const changePasswordDto = { oldPassword: 'old', newPassword: 'new' };

            const result = await controller.changePassword(mockRequest as AuthenticatedRequest, changePasswordDto);

            expect(service.changePassword).toHaveBeenCalledWith('123', changePasswordDto);
            expect(result).toEqual({
                message: 'Password changed successfully',
            });
        });
    });
});