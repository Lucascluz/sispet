import type { Request, Response, NextFunction } from 'express'
import { ConsultationService } from './consultations.service.js'
import { BadRequestError } from '../../lib/errors.js'
import { CreateConsultationDtoSchema, UpdateConsultationDtoSchema } from '@shared'

const consultationService = new ConsultationService()

export class ConsultationController {
  async createConsultation(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const validatedData = CreateConsultationDtoSchema.parse(req.body)

      const consultation = await consultationService.createConsultation(vetUserId, {
        petId: validatedData.petId,
        reason: validatedData.reason,
        summary: validatedData.summary,
        performedAt: new Date(validatedData.performedAt),
        clinicalRecordId: validatedData.clinicalRecordId,
      })

      res.status(201).json({
        status: 'success',
        data: { consultation },
      })
    } catch (error) {
      next(error)
    }
  }

  async getConsultations(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const petId = req.query.petId as string | undefined
      const unlinked = req.query.unlinked === 'true'
      const q = typeof req.query.q === 'string' ? req.query.q : undefined

      const consultations = await consultationService.getConsultations(vetUserId, { petId, unlinked, q })

      res.status(200).json({
        status: 'success',
        data: { consultations },
      })
    } catch (error) {
      next(error)
    }
  }

  async getConsultation(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params

      if (!id) throw new BadRequestError('Consultation ID is required')

      const consultation = await consultationService.getConsultationById(vetUserId, id)

      res.status(200).json({
        status: 'success',
        data: { consultation },
      })
    } catch (error) {
      next(error)
    }
  }

  async updateConsultation(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params
      const validatedData = UpdateConsultationDtoSchema.parse(req.body)

      if (!id) throw new BadRequestError('Consultation ID is required')

      const consultation = await consultationService.updateConsultation(vetUserId, id, {
        reason: validatedData.reason,
        summary: validatedData.summary,
        performedAt: validatedData.performedAt ? new Date(validatedData.performedAt) : undefined,
        clinicalRecordId: validatedData.clinicalRecordId,
      })

      res.status(200).json({
        status: 'success',
        data: { consultation },
      })
    } catch (error) {
      next(error)
    }
  }
}
