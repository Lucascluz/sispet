import type { Request, Response, NextFunction } from 'express'
import { ClinicalRecordService } from './clinical-records.service.js'
import { BadRequestError } from '../../lib/errors.js'
import { CreateClinicalRecordDtoSchema, UpdateClinicalRecordDtoSchema } from '@shared'

const clinicalRecordService = new ClinicalRecordService()

export class ClinicalRecordController {
  async createRecord(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const validatedData = CreateClinicalRecordDtoSchema.parse(req.body)

      const record = await clinicalRecordService.createClinicalRecord(vetUserId, {
        petId: validatedData.petId,
        title: validatedData.title,
        consultationIds: (validatedData as any).consultationIds,
      })

      res.status(201).json({
        status: 'success',
        data: { record },
      })
    } catch (error) {
      next(error)
    }
  }

  async getRecords(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const petId = req.query.petId as string | undefined

      const records = await clinicalRecordService.getClinicalRecords(vetUserId, petId)

      res.status(200).json({
        status: 'success',
        data: { records },
      })
    } catch (error) {
      next(error)
    }
  }

  async getRecord(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params

      const record = await clinicalRecordService.getClinicalRecordById(vetUserId, id!)

      res.status(200).json({
        status: 'success',
        data: { record },
      })
    } catch (error) {
      next(error)
    }
  }

  async updateRecord(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params
      const body: any = { ...req.body }
      if (body.closedAt && typeof body.closedAt === 'string') {
        const d = new Date(body.closedAt)
        if (isNaN(d.getTime())) throw new BadRequestError('Invalid closedAt date')
        body.closedAt = d
      }
      const validatedData = UpdateClinicalRecordDtoSchema.parse(body)

      const updateData: any = {}
      if (validatedData.title !== undefined) updateData.title = validatedData.title
      if (validatedData.status !== undefined) updateData.status = validatedData.status
      if (validatedData.closedAt !== undefined) updateData.closedAt = validatedData.closedAt
      if (validatedData.consultationIds !== undefined) updateData.consultationIds = validatedData.consultationIds
      if (validatedData.examRequestIds !== undefined) updateData.examRequestIds = validatedData.examRequestIds
      if (validatedData.prescriptionIds !== undefined) updateData.prescriptionIds = validatedData.prescriptionIds

      const record = await clinicalRecordService.updateClinicalRecord(vetUserId, id!, updateData)

      res.status(200).json({
        status: 'success',
        data: { record },
      })
    } catch (error) {
      next(error)
    }
  }

  async deleteRecord(req: Request, res: Response, next: NextFunction) {
    try {
      const vetUserId = req.user!.userId
      const { id } = req.params

      await clinicalRecordService.deleteClinicalRecord(vetUserId, id!)

      res.status(200).json({
        status: 'success',
        message: 'Clinical record deleted successfully',
      })
    } catch (error) {
      next(error)
    }
  }
}
