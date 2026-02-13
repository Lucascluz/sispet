
import { Router } from 'express';
import { ProfileController } from './profile.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();
const profileController = new ProfileController();

// All routes require authentication and vet role
router.use(authenticate);

// router.post('/', (req, res, next) => profileController.createVet(req, res, next));
router.get('/', (req, res, next) => profileController.getProfile(req, res, next));
router.patch('/', (req, res, next) => profileController.updateProfile(req, res, next));

export default router;
