import { prisma } from '../../lib/prisma'
import { NotFoundError, ForbiddenError, BadRequestError } from '../../lib/errors.js'
import { consultationWithRelations } from '../../lib/prisma-includes'

export class ConsultationService {
  async getVetProfile(userId: string) {
    const vetProfile = await prisma.vetProfile.findUnique({
      where: { userId },
    })
    if (!vetProfile) throw new ForbiddenError('Vet profile not found')
    return vetProfile
  }

  async createConsultation(vetUserId: string, data: {
    petId: string
    reason: string
    summary: string
    performedAt: Date
    clinicalRecordId?: string
  }) {
    const vetProfile = await this.getVetProfile(vetUserId)

    // Verify vet has access to pet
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

    const consultation = await prisma.consultation.create({
      data: {
        vetId: vetProfile.id,
        petId: data.petId,
        reason: data.reason,
        summary: data.summary,
        performedAt: data.performedAt,
        ...(data.clinicalRecordId && {
          clinicalRecords: { connect: { id: data.clinicalRecordId } },
        }),
      },
      ...consultationWithRelations,
    })

    return consultation
  }

  async getConsultations(vetUserId: string, options?: { petId?: string; unlinked?: boolean; q?: string }) {
    const vetProfile = await this.getVetProfile(vetUserId)

    const where: any = {
      pet: {
        vetsWithAccess: { some: { id: vetProfile.id } },
      },
    }

    if (options?.petId) where.petId = options.petId

    if (options?.unlinked) {
      where.clinicalRecords = { none: {} }
    }

    if (options?.q) {
      where.OR = [
        { reason: { contains: options.q, mode: 'insensitive' } },
        { summary: { contains: options.q, mode: 'insensitive' } },
      ]
    }

    const consultations = await prisma.consultation.findMany({
      where,
      ...consultationWithRelations,
      orderBy: { performedAt: 'desc' },
    })

    return consultations
  }

  async getConsultationById(vetUserId: string, consultationId: string) {
    const vetProfile = await this.getVetProfile(vetUserId)

    const consultation = await prisma.consultation.findFirst({
      where: {
        id: consultationId,
        pet: {
          vetsWithAccess: { some: { id: vetProfile.id } },
        },
      },
      include: {
        ...consultationWithRelations.include,
        examRequests: true,
      },
    })

    if (!consultation) throw new NotFoundError('Consultation not found or no access')
    return consultation
  }

  async updateConsultation(vetUserId: string, consultationId: string, data: {
    reason?: string
    summary?: string
    performedAt?: Date
    clinicalRecordId?: string
  }) {
    const existing = await this.getConsultationById(vetUserId, consultationId)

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

    const { clinicalRecordId, ...updateData } = data

    const consultation = await prisma.consultation.update({
      where: { id: consultationId },
      data: {
        ...updateData,
        ...(clinicalRecordId && {
          clinicalRecords: { connect: { id: clinicalRecordId } },
        }),
      },
      ...consultationWithRelations,
    })

    return consultation
  }
}
