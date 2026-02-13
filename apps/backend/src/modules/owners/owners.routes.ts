import { Router } from 'express'
import { OwnerController } from './owners.controller.js'
import { authenticate, requireVet } from '../../middleware/auth.js'
import { requireOwnerAccess } from '../../middleware/authorization.js'

const router = Router()
const ownerController = new OwnerController()

// All routes require authentication and vet role
router.use(authenticate, requireVet)

router.post('/', (req, res, next) => ownerController.createOwner(req, res, next))
router.get('/', (req, res, next) => ownerController.getOwners(req, res, next))
router.get('/:id', requireOwnerAccess, (req, res, next) => ownerController.getOwner(req, res, next))
router.patch('/:id', requireOwnerAccess, (req, res, next) => ownerController.updateOwner(req, res, next))
router.post('/:id/grant-access', requireOwnerAccess, (req, res, next) => ownerController.grantAccess(req, res, next))
router.post('/:id/revoke-access', requireOwnerAccess, (req, res, next) => ownerController.revokeAccess(req, res, next))
router.delete('/:id', requireOwnerAccess, (req, res, next) => ownerController.deleteOwner(req, res, next))

export default router
