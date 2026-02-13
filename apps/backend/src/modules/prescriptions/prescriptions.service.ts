import { prisma } from '../../lib/prisma'
import { NotFoundError, ForbiddenError, BadRequestError } from '../../lib/errors.js'
import { prescriptionWithRelations } from '../../lib/prisma-includes'

export class PrescriptionService {
  async getVetProfile(userId: string) {
    const vetProfile = await prisma.vetProfile.findUnique({
      where: { userId },
    })
    if (!vetProfile) throw new ForbiddenError('Vet profile not found')
    return vetProfile
  }

  async createPrescription(vetUserId: string, data: {
    petID: string
    clinicalRecordId?: string
    kind: string
    instructions: string
    restrictions?: string
    prescribedAt?: Date
    prescribedUntil?: Date
  }) {
    const vetProfile = await this.getVetProfile(vetUserId)

    const pet = await prisma.pet.findFirst({
      where: {
        id: data.petID,
        vetsWithAccess: { some: { id: vetProfile.id } },
      },
    })

    if (!pet) throw new ForbiddenError('No access to this pet')

    // Verify clinical record exists, is OPEN, belongs to the same pet, and was created by this vet
    if (data.clinicalRecordId) {
      const clinicalRecord = await prisma.clinicalRecord.findFirst({
        where: {
          id: data.clinicalRecordId,
          petId: data.petID,
          vetId: vetProfile.id,
          status: 'OPEN',
        },
      })
      if (!clinicalRecord) {
        throw new BadRequestError('Clinical record not found, is closed, does not belong to this pet, or was not created by you')
      }
    }

    const prescription = await prisma.prescription.create({
      data: {
        vetID: vetProfile.id,
        petID: data.petID,
        clinicalRecordId: data.clinicalRecordId,
        kind: data.kind as any,
        instructions: data.instructions,
        restrictions: data.restrictions,
        prescribedAt: data.prescribedAt,
        prescribedUntil: data.prescribedUntil,
      },
      ...prescriptionWithRelations,
    })

    return prescription
  }

  async getPrescriptions(vetUserId: string, options?: { petId?: string; unlinked?: boolean; q?: string }) {
    const vetProfile = await this.getVetProfile(vetUserId)

    const where: any = {
      prescribedTo: {
        vetsWithAccess: { some: { id: vetProfile.id } },
      },
    }

    if (options?.petId) where.petID = options.petId
    if (options?.unlinked) where.clinicalRecordId = null
    if (options?.q) {
      where.OR = [
        { instructions: { contains: options.q, mode: 'insensitive' } },
        { restrictions: { contains: options.q, mode: 'insensitive' } },
      ]
    }

    const prescriptions = await prisma.prescription.findMany({
      where,
      ...prescriptionWithRelations,
      orderBy: { prescribedAt: 'desc' },
    })

    return prescriptions
  }

  async getPrescriptionById(vetUserId: string, prescriptionId: string) {
    const vetProfile = await this.getVetProfile(vetUserId)

    const prescription = await prisma.prescription.findFirst({
      where: {
        id: prescriptionId,
        prescribedTo: {
          vetsWithAccess: { some: { id: vetProfile.id } },
        },
      },
      ...prescriptionWithRelations,
    })

    if (!prescription) throw new NotFoundError('Prescription not found or no access')
    return prescription
  }

  async updatePrescription(vetUserId: string, prescriptionId: string, data: {
    kind?: string
    instructions?: string
    restrictions?: string
    prescribedUntil?: Date
    clinicalRecordId?: string
  }) {
    const existing = await this.getPrescriptionById(vetUserId, prescriptionId)

    // Get the vet profile for validation
    const vetProfile = await this.getVetProfile(vetUserId)

    // If clinicalRecordId is provided, validate it's OPEN, belongs to the same pet, and was created by this vet
    if (data.clinicalRecordId) {
      const clinicalRecord = await prisma.clinicalRecord.findFirst({
        where: {
          id: data.clinicalRecordId,
          petId: existing.petID,
          vetId: vetProfile.id,
          status: 'OPEN',
        },
      })
      if (!clinicalRecord) {
        throw new BadRequestError('Clinical record not found, is closed, does not belong to this pet, or was not created by you')
      }
    }

    const { clinicalRecordId, ...updateData } = data

    const prescription = await prisma.prescription.update({
      where: { id: prescriptionId },
      data: {
        ...(updateData.kind && { kind: updateData.kind as any }),
        ...updateData,
        ...(clinicalRecordId && { clinicalRecordId }),
      },
      ...prescriptionWithRelations,
    })

    return prescription
  }
}
