import type { Request, Response, NextFunction } from 'express'
import { OwnerService } from './owners.service.js'
import { BadRequestError } from '../../lib/errors.js'
import {
  CreateOwnerProfileDtoSchema,
  UpdateOwnerProfileDtoSchema,
  GrantOwnerAccessDtoSchema,
  RevokeOwnerAccessDtoSchema
} from '@shared'
import { z } from 'zod'

const ownerService = new OwnerService()

export class OwnerController {
  async createOwner(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const validatedData = CreateOwnerProfileDtoSchema.parse(req.body)

      const owner = await ownerService.createOwner(vetUserId, {
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        phone: validatedData.phone,
        address: validatedData.address,
      })

      res.status(201).json({
        status: 'success',
        data: { owner },
      })
    } catch (error) {
      next(error)
    }
  }

  async getOwners(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const owners = await ownerService.getAccessibleOwners(vetUserId)

      res.status(200).json({
        status: 'success',
        data: { owners },
      })
    } catch (error) {
      next(error)
    }
  }

  async getOwner(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params

      if (!id) throw new BadRequestError('Owner ID is required')

      const owner = await ownerService.getOwnerById(vetUserId, id)

      res.status(200).json({
        status: 'success',
        data: { owner },
      })
    } catch (error) {
      next(error)
    }
  }

  async updateOwner(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params
      const validatedData = UpdateOwnerProfileDtoSchema.parse(req.body)

      if (!id) throw new BadRequestError('Owner ID is required')

      const owner = await ownerService.updateOwner(vetUserId, id, {
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        phone: validatedData.phone,
        address: validatedData.address,
      })

      res.status(200).json({
        status: 'success',
        data: { owner },
      })
    } catch (error) {
      next(error)
    }
  }

  async grantAccess(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params
      const validatedData = GrantOwnerAccessDtoSchema.parse(req.body)

      if (!id) throw new BadRequestError('Owner ID is required')

      const result = await ownerService.grantAccessToVet(vetUserId, id, validatedData.ownerId)

      res.status(200).json({
        status: 'success',
        data: result,
      })
    } catch (error) {
      next(error)
    }
  }

  async revokeAccess(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params
      const validatedData = RevokeOwnerAccessDtoSchema.parse(req.body)

      if (!id) throw new BadRequestError('Owner ID is required')

      const result = await ownerService.revokeAccessFromVet(vetUserId, id, validatedData.ownerId)

      res.status(200).json({
        status: 'success',
        data: result,
      })
    } catch (error) {
      next(error)
    }
  }

  async deleteOwner(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params

      if (!id) throw new BadRequestError('Owner ID is required')

      await ownerService.deleteOwner(vetUserId, id)

      res.status(204).json({
        status: 'success',
        data: null,
      })
    } catch (error) {
      next(error)
    }
  }
}
