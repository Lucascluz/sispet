import type { Request, Response, NextFunction } from 'express'
import { ExamResultService } from './exam-results.service.js'
import { BadRequestError } from '../../lib/errors.js'
import { CreateExamResultDtoSchema, UpdateExamResultDtoSchema } from '@shared'

const examResultService = new ExamResultService()

export class ExamResultController {
  async createResult(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const validatedData = CreateExamResultDtoSchema.parse(req.body)

      const examResult = await examResultService.createExamResult(vetUserId, {
        requestId: validatedData.requestId,
        petId: validatedData.petId,
        result: validatedData.result!,
        notes: validatedData.notes,
        performedAt: validatedData.performedAt ? new Date(validatedData.performedAt) : undefined,
      })

      res.status(201).json({
        status: 'success',
        data: { result: examResult },
      })
    } catch (error) {
      next(error)
    }
  }

  async getResults(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const petId = req.query.petId as string | undefined

      const results = await examResultService.getExamResults(vetUserId, petId)

      res.status(200).json({
        status: 'success',
        data: { results },
      })
    } catch (error) {
      next(error)
    }
  }

  async getResult(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params

      const result = await examResultService.getExamResultById(vetUserId, id!)

      res.status(200).json({
        status: 'success',
        data: { result },
      })
    } catch (error) {
      next(error)
    }
  }

  async updateResult(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params
      const validatedData = UpdateExamResultDtoSchema.parse(req.body)

      const examResult = await examResultService.updateExamResult(vetUserId, id!, {
        result: validatedData.result,
        notes: validatedData.notes,
      })

      res.status(200).json({
        status: 'success',
        data: { result: examResult },
      })
    } catch (error) {
      next(error)
    }
  }
}
