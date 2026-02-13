import type { Request, Response, NextFunction } from 'express'
import { PetService } from './pets.service.js'
import { BadRequestError } from '../../lib/errors.js'
import { CreatePetDtoSchema, UpdatePetDtoSchema, GrantPetAccessDtoSchema, RevokePetAccessDtoSchema } from '@shared'

const petService = new PetService()

export class PetController {
  async createPet(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      console.log('Creating pet with data:', JSON.stringify(req.body, null, 2))
      
      const validatedData = CreatePetDtoSchema.parse(req.body)
      console.log('Validated data:', JSON.stringify(validatedData, null, 2))

      const pet = await petService.createPet(vetUserId, {
        name: validatedData.name,
        birthDay: validatedData.birthDay ? new Date(validatedData.birthDay) : undefined,
        breed: validatedData.breed,
        species: validatedData.species,
      })

      res.status(201).json({
        status: 'success',
        data: { pet },
      })
    } catch (error) {
      console.error('Error creating pet:', error)
      next(error)
    }
  }

  async getPets(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const pets = await petService.getAccessiblePets(vetUserId)

      res.status(200).json({
        status: 'success',
        data: { pets },
      })
    } catch (error) {
      next(error)
    }
  }

  async getPet(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params

      if (!id) throw new BadRequestError('Pet ID is required')

      const pet = await petService.getPetById(vetUserId, id)

      res.status(200).json({
        status: 'success',
        data: { pet },
      })
    } catch (error) {
      next(error)
    }
  }

  async updatePet(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params
      const validatedData = UpdatePetDtoSchema.parse(req.body)

      if (!id) throw new BadRequestError('Pet ID is required')

      const pet = await petService.updatePet(vetUserId, id, {
        name: validatedData.name,
        birthDay: validatedData.birthDay ? new Date(validatedData.birthDay) : undefined,
        breed: validatedData.breed,
        species: validatedData.species,
      })

      res.status(200).json({
        status: 'success',
        data: { pet },
      })
    } catch (error) {
      next(error)
    }
  }

  async grantAccess(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params
      const validatedData = GrantPetAccessDtoSchema.parse(req.body)

      if (!id) throw new BadRequestError('Pet ID is required')

      const result = await petService.grantAccessToVet(vetUserId, id, validatedData.petId)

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
      const validatedData = RevokePetAccessDtoSchema.parse(req.body)

      if (!id) throw new BadRequestError('Pet ID is required')

      const result = await petService.revokeAccessFromVet(vetUserId, id, validatedData.petId)

      res.status(200).json({
        status: 'success',
        data: result,
      })
    } catch (error) {
      next(error)
    }
  }
}
