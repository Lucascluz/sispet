
import { Router } from 'express';
import { VetController } from './vets.controller.js';
import { authenticate, requireVet } from '../../middleware/auth.js';

const router = Router();
const vetController = new VetController();

// All routes require authentication and vet role
router.use(authenticate, requireVet);

router.post('/', (req, res, next) => vetController.createVet(req, res, next));
router.get('/', (req, res, next) => vetController.getVets(req, res, next));
router.get('/:id', (req, res, next) => vetController.getVet(req, res, next));
router.patch('/:id', (req, res, next) => vetController.updateVet(req, res, next));

export default router;
