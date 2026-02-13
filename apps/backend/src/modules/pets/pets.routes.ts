import { Router } from 'express'
import { PetController } from './pets.controller.js'
import { authenticate, requireVet } from '../../middleware/auth.js'
import { requirePetAccess } from '../../middleware/authorization.js'

const router = Router()
const petController = new PetController()

router.use(authenticate, requireVet)

router.post('/', (req, res, next) => petController.createPet(req, res, next))
router.get('/', (req, res, next) => petController.getPets(req, res, next))
router.get('/:id', requirePetAccess, (req, res, next) => petController.getPet(req, res, next))
router.patch('/:id', requirePetAccess, (req, res, next) => petController.updatePet(req, res, next))
router.post('/:id/grant-access', requirePetAccess, (req, res, next) => petController.grantAccess(req, res, next))
router.post('/:id/revoke-access', requirePetAccess, (req, res, next) => petController.revokeAccess(req, res, next))

export default router
