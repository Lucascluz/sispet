import type { Request, Response, NextFunction } from 'express'
import { PrescriptionService } from './prescriptions.service.js'
import { BadRequestError } from '../../lib/errors.js'
import { CreatePrescriptionDtoSchema, UpdatePrescriptionDtoSchema } from '@shared'

const prescriptionService = new PrescriptionService()

export class PrescriptionController {
  async createPrescription(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const validatedData = CreatePrescriptionDtoSchema.parse(req.body)

      const prescription = await prescriptionService.createPrescription(vetUserId, {
        petID: validatedData.petID,
        clinicalRecordId: validatedData.clinicalRecordId,
        kind: validatedData.kind,
        instructions: validatedData.instructions,
        restrictions: validatedData.restrictions,
        prescribedAt: validatedData.prescribedAt ? new Date(validatedData.prescribedAt) : undefined,
        prescribedUntil: validatedData.prescribedUntil ? new Date(validatedData.prescribedUntil) : undefined,
      })

      res.status(201).json({
        status: 'success',
        data: { prescription },
      })
    } catch (error) {
      next(error)
    }
  }

  async getPrescriptions(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const petId = req.query.petId as string | undefined

      const prescriptions = await prescriptionService.getPrescriptions(vetUserId, { petId })

      res.status(200).json({
        status: 'success',
        data: { prescriptions },
      })
    } catch (error) {
      next(error)
    }
  }

  async getPrescription(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params

      const prescription = await prescriptionService.getPrescriptionById(vetUserId, id!)

      res.status(200).json({
        status: 'success',
        data: { prescription },
      })
    } catch (error) {
      next(error)
    }
  }

  async updatePrescription(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params
      const validatedData = UpdatePrescriptionDtoSchema.parse(req.body)

      const prescription = await prescriptionService.updatePrescription(vetUserId, id!, {
        kind: validatedData.kind,
        instructions: validatedData.instructions,
        restrictions: validatedData.restrictions,
        prescribedUntil: validatedData.prescribedUntil ? new Date(validatedData.prescribedUntil) : undefined,
        clinicalRecordId: validatedData.clinicalRecordId,
      })

      res.status(200).json({
        status: 'success',
        data: { prescription },
      })
    } catch (error) {
      next(error)
    }
  }
}
