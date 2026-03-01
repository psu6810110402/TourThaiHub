import { Test, TestingModule } from '@nestjs/testing';
import { ToursController } from './tours.controller';
import { ToursService } from './tours.service';
import { RolesGuard } from '../auth/roles.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

describe('ToursController', () => {
    let controller: ToursController;
    let service: ToursService;

    const mockTourService = {
        findPopular: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [ToursController],
            providers: [
                {
                    provide: ToursService,
                    useValue: mockTourService,
                },
            ],
        })
            .overrideGuard(JwtAuthGuard)
            .useValue({ canActivate: () => true })
            .overrideGuard(RolesGuard)
            .useValue({ canActivate: () => true })
            .compile();

        controller = module.get<ToursController>(ToursController);
        service = module.get<ToursService>(ToursService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('GET /tours/popular', () => {
        it('should call findPopular with limit 5 when no limit provided', async () => {
            mockTourService.findPopular.mockResolvedValue({ data: [] });

            await controller.findPopular();

            expect(service.findPopular).toHaveBeenCalledWith(5);
        });

        it('should call findPopular with parsed limit when provided', async () => {
            mockTourService.findPopular.mockResolvedValue({ data: [] });

            await controller.findPopular('10');

            expect(service.findPopular).toHaveBeenCalledWith(10);
        });
    });
});
