import { Router } from 'express'
import { ClinicalRecordController } from './clinical-records.controller.js'
import { authenticate, requireVet } from '../../middleware/auth.js'

const router = Router()
const clinicalRecordController = new ClinicalRecordController()

router.use(authenticate, requireVet)

router.post('/', (req, res, next) => clinicalRecordController.createRecord(req, res, next))
router.get('/', (req, res, next) => clinicalRecordController.getRecords(req, res, next))
router.get('/:id', (req, res, next) => clinicalRecordController.getRecord(req, res, next))
router.patch('/:id', (req, res, next) => clinicalRecordController.updateRecord(req, res, next))
router.delete('/:id', (req, res, next) => clinicalRecordController.deleteRecord(req, res, next))

export default router
