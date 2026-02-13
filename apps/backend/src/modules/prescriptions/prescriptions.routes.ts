import { Router } from 'express'
import { PrescriptionController } from './prescriptions.controller.js'
import { authenticate, requireVet } from '../../middleware/auth.js'

const router = Router()
const prescriptionController = new PrescriptionController()

router.use(authenticate, requireVet)

router.post('/', (req, res, next) => prescriptionController.createPrescription(req, res, next))
router.get('/', (req, res, next) => prescriptionController.getPrescriptions(req, res, next))
router.get('/:id', (req, res, next) => prescriptionController.getPrescription(req, res, next))
router.patch('/:id', (req, res, next) => prescriptionController.updatePrescription(req, res, next))

export default router
