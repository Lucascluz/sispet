import { Router } from 'express'
import { AuthController } from './auth.controller'
import { authenticate } from '../../middleware/auth'

const router = Router()
const authController = new AuthController()

router.post('/register', (req, res, next) => authController.register(req, res, next))
router.post('/login', (req, res, next) => authController.login(req, res, next))
router.post('/refresh', (req, res, next) => authController.refresh(req, res, next))
router.post('/logout', (req, res, next) => authController.logout(req, res, next))

export default router
