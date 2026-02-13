import { Router } from 'express'
import { ConsultationController } from './consultations.controller.js'
import { authenticate, requireVet } from '../../middleware/auth.js'
import { requireConsultationAccess } from '../../middleware/authorization.js'

const router = Router()
const consultationController = new ConsultationController()

router.use(authenticate, requireVet)

router.post('/', (req, res, next) => consultationController.createConsultation(req, res, next))
router.get('/', (req, res, next) => consultationController.getConsultations(req, res, next))
router.get('/:id', requireConsultationAccess, (req, res, next) => consultationController.getConsultation(req, res, next))
router.patch('/:id', requireConsultationAccess, (req, res, next) => consultationController.updateConsultation(req, res, next))

export default router
