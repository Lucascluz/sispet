import { Router } from 'express'
import { ExamRequestController } from './exam-requests.controller.js'
import { authenticate, requireVet } from '../../middleware/auth.js'

const router = Router()
const examRequestController = new ExamRequestController()

router.use(authenticate, requireVet)

router.post('/', (req, res, next) => examRequestController.createRequest(req, res, next))
router.get('/', (req, res, next) => examRequestController.getRequests(req, res, next))
router.get('/:id', (req, res, next) => examRequestController.getRequest(req, res, next))
router.patch('/:id', (req, res, next) => examRequestController.updateRequest(req, res, next))

export default router
