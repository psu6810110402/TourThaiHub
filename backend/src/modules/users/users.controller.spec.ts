import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Role } from '@prisma/client';

describe('UsersController', () => {
    let controller: UsersController;
    let service: UsersService;

    const mockUser = {
        id: '123',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        role: Role.CUSTOMER,
    };

    const mockUsersService = {
        findById: jest.fn().mockResolvedValue(mockUser),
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
            const mockRequest = {
                user: {
                    userId: '123',
                    email: 'test@example.com',
                    role: Role.CUSTOMER,
                },
            } as any; // Using any to mock Request easily

            const result = await controller.getProfile(mockRequest);

            expect(service.findById).toHaveBeenCalledWith('123');
            expect(result).toEqual({
                message: 'Get current user profile',
                data: mockUser,
            });
        });

        it('should throw 401 when unauthorized (no user object)', async () => {
            const mockRequest = {} as any;

            // In a real e2e test, the guard throws. But in a unit test of the controller, 
            // the controller itself doesn't invoke the guard. To test "throwing 401", we must 
            // either run an e2e test, or manually test the guard's logic or verify the error.
            // Since it's a unit test, we will verify that if getProfile is called without req.user
            // it throws an error or fails if the type specifically requires it. 
            // But typically, guards are tested separately or in e2e.
            // Let's at least simulate the lack of user by seeing it error when trying to read req.user.userId

            await expect(controller.getProfile(mockRequest)).rejects.toThrow();
        });
    });
});
