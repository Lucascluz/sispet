import { Router } from 'express'
import { ExamResultController } from './exam-results.controller.js'
import { authenticate, requireVet } from '../../middleware/auth.js'

const router = Router()
const examResultController = new ExamResultController()

router.use(authenticate, requireVet)

router.post('/', (req, res, next) => examResultController.createResult(req, res, next))
router.get('/', (req, res, next) => examResultController.getResults(req, res, next))
router.get('/:id', (req, res, next) => examResultController.getResult(req, res, next))
router.patch('/:id', (req, res, next) => examResultController.updateResult(req, res, next))

export default router
