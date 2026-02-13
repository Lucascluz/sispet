import { prisma } from '../../lib/prisma'
import { NotFoundError, ForbiddenError, BadRequestError } from '../../lib/errors.js'
import { examRequestWithRelations } from '../../lib/prisma-includes'

export class ExamRequestService {
  async getVetProfile(userId: string) {
    const vetProfile = await prisma.vetProfile.findUnique({
      where: { userId },
    })
    if (!vetProfile) throw new ForbiddenError('Vet profile not found')
    return vetProfile
  }

  async createExamRequest(vetUserId: string, data: {
    consultationId?: string
    petId: string
    examType: string
    notes?: string
    clinicalRecordId?: string
  }) {
    const vetProfile = await this.getVetProfile(vetUserId)

    const pet = await prisma.pet.findFirst({
      where: {
        id: data.petId,
        vetsWithAccess: { some: { id: vetProfile.id } },
      },
    })

    if (!pet) throw new ForbiddenError('No access to this pet')

    // Verify clinical record exists, is OPEN, belongs to the same pet, and was created by this vet
    if (data.clinicalRecordId) {
      const clinicalRecord = await prisma.clinicalRecord.findFirst({
        where: {
          id: data.clinicalRecordId,
          petId: data.petId,
          vetId: vetProfile.id,
          status: 'OPEN',
        },
      })
      if (!clinicalRecord) {
        throw new BadRequestError('Clinical record not found, is closed, does not belong to this pet, or was not created by you')
      }
    }

    const examRequest = await prisma.examRequest.create({
      data: {
        consultationId: data.consultationId,
        petId: data.petId,
        vetId: vetProfile.id,
        examType: data.examType,
        notes: data.notes,
        clinicalRecordId: data.clinicalRecordId,
      },
      ...examRequestWithRelations,
    })

    return examRequest
  }

  async getExamRequests(vetUserId: string, options?: { petId?: string; unlinked?: boolean; q?: string }) {
    const vetProfile = await this.getVetProfile(vetUserId)

    const where: any = {
      requestedFor: {
        vetsWithAccess: { some: { id: vetProfile.id } },
      },
    }

    if (options?.petId) where.petId = options.petId
    if (options?.unlinked) where.clinicalRecordId = null
    if (options?.q) {
      where.OR = [
        { examType: { contains: options.q, mode: 'insensitive' } },
        { notes: { contains: options.q, mode: 'insensitive' } },
      ]
    }

    const requests = await prisma.examRequest.findMany({
      where,
      ...examRequestWithRelations,
      orderBy: { requestedAt: 'desc' },
    })

    return requests
  }

  async getExamRequestById(vetUserId: string, requestId: string) {
    const vetProfile = await this.getVetProfile(vetUserId)

    const request = await prisma.examRequest.findFirst({
      where: {
        id: requestId,
        requestedFor: {
          vetsWithAccess: { some: { id: vetProfile.id } },
        },
      },
      ...examRequestWithRelations,
    })

    if (!request) throw new NotFoundError('Exam request not found or no access')
    return request
  }

  async updateExamRequest(vetUserId: string, requestId: string, data: {
    examName?: string
    status?: string
    notes?: string
    clinicalRecordId?: string
  }) {
    const existing = await this.getExamRequestById(vetUserId, requestId)

    // Get the vet profile for validation
    const vetProfile = await this.getVetProfile(vetUserId)

    // If clinicalRecordId is provided, validate it's OPEN, belongs to the same pet, and was created by this vet
    if (data.clinicalRecordId) {
      const clinicalRecord = await prisma.clinicalRecord.findFirst({
        where: {
          id: data.clinicalRecordId,
          petId: existing.petId,
          vetId: vetProfile.id,
          status: 'OPEN',
        },
      })
      if (!clinicalRecord) {
        throw new BadRequestError('Clinical record not found, is closed, does not belong to this pet, or was not created by you')
      }
    }

    const request = await prisma.examRequest.update({
      where: { id: requestId },
      data: {
        ...(data.status && { status: data.status as any }),
        ...(data.clinicalRecordId && { clinicalRecordId: data.clinicalRecordId }),
        examType: data.examName,
        notes: data.notes,
      },
      ...examRequestWithRelations,
    })

    return request
  }
}
