import { Router } from 'express';
import * as toursController from './tours.controller';

const router = Router();

router.get('/', toursController.getTours);
router.get('/:id', toursController.getTourById);

export default router;
