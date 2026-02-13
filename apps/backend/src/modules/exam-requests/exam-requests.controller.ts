import type { Request, Response, NextFunction } from 'express'
import { ExamRequestService } from './exam-requests.service.js'
import { BadRequestError } from '../../lib/errors.js'
import { CreateExamRequestDtoSchema, UpdateExamRequestDtoSchema } from '@shared'

const examRequestService = new ExamRequestService()

export class ExamRequestController {
  async createRequest(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const validatedData = CreateExamRequestDtoSchema.parse(req.body)

      const request = await examRequestService.createExamRequest(vetUserId, {
        consultationId: validatedData.consultationId,
        petId: validatedData.petId!,
        examType: validatedData.examType,
        notes: validatedData.notes,
        clinicalRecordId: validatedData.clinicalRecordId,
      })

      res.status(201).json({
        status: 'success',
        data: { request },
      })
    } catch (error) {
      next(error)
    }
  }

  async getRequests(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const petId = req.query.petId as string | undefined
      const unlinked = req.query.unlinked === 'true'
      const q = typeof req.query.q === 'string' ? req.query.q : undefined

      const requests = await examRequestService.getExamRequests(vetUserId, { petId, unlinked, q })

      res.status(200).json({
        status: 'success',
        data: { requests },
      })
    } catch (error) {
      next(error)
    }
  }

  async getRequest(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params

      const request = await examRequestService.getExamRequestById(vetUserId, id!)

      res.status(200).json({
        status: 'success',
        data: { request },
      })
    } catch (error) {
      next(error)
    }
  }

  async updateRequest(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params
      const validatedData = UpdateExamRequestDtoSchema.parse(req.body)

      const request = await examRequestService.updateExamRequest(vetUserId, id!, {
        examName: validatedData.examType,
        status: validatedData.status,
        notes: validatedData.notes,
        clinicalRecordId: validatedData.clinicalRecordId,
      })

      res.status(200).json({
        status: 'success',
        data: { request },
      })
    } catch (error) {
      next(error)
    }
  }
}
