import { prisma } from '../../lib/prisma'
import { NotFoundError, ForbiddenError } from '../../lib/errors.js'
import { clinicalRecordWithRelations } from '../../lib/prisma-includes'

export class ClinicalRecordService {
  async getVetProfile(userId: string) {
    const vetProfile = await prisma.vetProfile.findUnique({
      where: { userId },
    })
    if (!vetProfile) throw new ForbiddenError('Vet profile not found')
    return vetProfile
  }

  async createClinicalRecord(vetUserId: string, data: {
    petId?: string
    title?: string
    consultationIds?: string[]
    examRequestIds?: string[]
    prescriptionIds?: string[]
  }) {
    const vetProfile = await this.getVetProfile(vetUserId)
    // If a petId is provided, verify the vet has access to the pet
    if (data.petId) {
      const pet = await prisma.pet.findFirst({
        where: {
          id: data.petId,
          vetsWithAccess: { some: { id: vetProfile.id } },
        },
      })

      if (!pet) throw new ForbiddenError('No access to this pet')
    }

    const payload: any = { vetId: vetProfile.id }
    if (data.petId) payload.petId = data.petId
    if (data.title) payload.title = data.title

    // If consultationIds were provided, validate they belong to accessible pets and are unlinked
    if (data.consultationIds && data.consultationIds.length > 0) {
      const consultations = await prisma.consultation.findMany({
        where: {
          id: { in: data.consultationIds },
          pet: { vetsWithAccess: { some: { id: vetProfile.id } } },
          clinicalRecords: { none: {} },
        },
      })

      if (consultations.length !== data.consultationIds.length) {
        throw new ForbiddenError('One or more consultations are not available to link')
      }

      payload.consultations = { connect: data.consultationIds.map((id) => ({ id })) }
    }

    // Validate and connect exam requests
    if (data.examRequestIds && data.examRequestIds.length > 0) {
      const requests = await prisma.examRequest.findMany({
        where: {
          id: { in: data.examRequestIds },
          requestedFor: { vetsWithAccess: { some: { id: vetProfile.id } } },
          clinicalRecord: { is: null },
        },
      })

      if (requests.length !== data.examRequestIds.length) {
        throw new ForbiddenError('One or more exam requests are not available to link')
      }

      payload.examRequests = { connect: data.examRequestIds.map((id) => ({ id })) }
    }

    // Validate and connect prescriptions
    if (data.prescriptionIds && data.prescriptionIds.length > 0) {
      const prescriptions = await prisma.prescription.findMany({
        where: {
          id: { in: data.prescriptionIds },
          prescribedTo: { vetsWithAccess: { some: { id: vetProfile.id } } },
          clinicalRecordId: null,
        },
      })

      if (prescriptions.length !== data.prescriptionIds.length) {
        throw new ForbiddenError('One or more prescriptions are not available to link')
      }

      payload.prescriptions = { connect: data.prescriptionIds.map((id) => ({ id })) }
    }

    const record = await prisma.clinicalRecord.create({
      data: payload,
      include: {
        ...clinicalRecordWithRelations.include,
        consultations: true,
      },
    })

    return record
  }

  async getClinicalRecords(vetUserId: string, petId?: string) {
    const vetProfile = await this.getVetProfile(vetUserId)

    const records = await prisma.clinicalRecord.findMany({
      where: {
        pet: {
          vetsWithAccess: { some: { id: vetProfile.id } },
        },
        ...(petId && { petId }),
      },
      ...clinicalRecordWithRelations,
    })

    return records
  }

  async getClinicalRecordById(vetUserId: string, recordId: string) {
    const vetProfile = await this.getVetProfile(vetUserId)

    const record = await prisma.clinicalRecord.findFirst({
      where: {
        id: recordId,
        pet: {
          vetsWithAccess: { some: { id: vetProfile.id } },
        },
      },
      include: {
        ...clinicalRecordWithRelations.include,
        consultations: true,
        examRequests: true,
        prescriptions: true,
      },
    })

    if (!record) throw new NotFoundError('Clinical record not found or no access')
    return record
  }

  async updateClinicalRecord(vetUserId: string, recordId: string, data: {
    title?: string
    status?: 'OPEN' | 'CLOSED'
    closedAt?: Date
    consultationIds?: string[]
    examRequestIds?: string[]
    prescriptionIds?: string[]
  }) {
    const existingRecord = await this.getClinicalRecordById(vetUserId, recordId)
    const vetProfile = await this.getVetProfile(vetUserId)

    const payload: any = {}
    if (data.title !== undefined) payload.title = data.title
    if (data.status !== undefined) payload.status = data.status
    if (data.closedAt !== undefined) payload.closedAt = data.closedAt

    // Link consultations (many-to-many)
    if (data.consultationIds && data.consultationIds.length > 0) {
      const consultations = await prisma.consultation.findMany({
        where: {
          id: { in: data.consultationIds },
          pet: { vetsWithAccess: { some: { id: vetProfile.id } } },
          clinicalRecords: { none: {} },
        },
      })

      if (consultations.length !== data.consultationIds.length) {
        throw new ForbiddenError('One or more consultations are not available to link')
      }

      payload.consultations = { connect: data.consultationIds.map((id) => ({ id })) }
    }

    // Link exam requests (one-to-many)
    if (data.examRequestIds && data.examRequestIds.length > 0) {
      const requests = await prisma.examRequest.findMany({
        where: {
          id: { in: data.examRequestIds },
          requestedFor: { vetsWithAccess: { some: { id: vetProfile.id } } },
          clinicalRecord: { is: null },
        },
      })

      if (requests.length !== data.examRequestIds.length) {
        throw new ForbiddenError('One or more exam requests are not available to link')
      }

      payload.examRequests = { connect: data.examRequestIds.map((id) => ({ id })) }
    }

    // Link prescriptions (one-to-many)
    if (data.prescriptionIds && data.prescriptionIds.length > 0) {
      const prescriptions = await prisma.prescription.findMany({
        where: {
          id: { in: data.prescriptionIds },
          prescribedTo: { vetsWithAccess: { some: { id: vetProfile.id } } },
          clinicalRecordId: null,
        },
      })

      if (prescriptions.length !== data.prescriptionIds.length) {
        throw new ForbiddenError('One or more prescriptions are not available to link')
      }

      payload.prescriptions = { connect: data.prescriptionIds.map((id) => ({ id })) }
    }

    const record = await prisma.clinicalRecord.update({
      where: { id: recordId },
      data: payload,
      include: {
        ...clinicalRecordWithRelations.include,
        consultations: true,
        examRequests: true,
        prescriptions: true,
      },
    })

    return record
  }

  async deleteClinicalRecord(vetUserId: string, recordId: string) {
    // Verify access
    await this.getClinicalRecordById(vetUserId, recordId)

    // Unlink related entities first (they won't be deleted, just unlinked)
    await prisma.clinicalRecord.update({
      where: { id: recordId },
      data: {
        consultations: { set: [] },
        examResults: { set: [] },
      },
    })

    // Update prescriptions and exam requests to remove the clinical record reference
    await prisma.prescription.updateMany({
      where: { clinicalRecordId: recordId },
      data: { clinicalRecordId: null },
    })

    await prisma.examRequest.updateMany({
      where: { clinicalRecordId: recordId },
      data: { clinicalRecordId: null },
    })

    // Delete the clinical record
    await prisma.clinicalRecord.delete({
      where: { id: recordId },
    })
  }
}
