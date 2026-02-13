import { prisma } from '../../lib/prisma'
import { NotFoundError, ForbiddenError } from '../../lib/errors.js'
import { examResultWithRelations } from '../../lib/prisma-includes'

export class ExamResultService {
  async getVetProfile(userId: string) {
    const vetProfile = await prisma.vetProfile.findUnique({
      where: { userId },
    })
    if (!vetProfile) throw new ForbiddenError('Vet profile not found')
    return vetProfile
  }

  async createExamResult(vetUserId: string, data: {
    requestId?: string
    petId: string
    result: string
    notes?: string
    performedAt?: Date
  }) {
    const vetProfile = await this.getVetProfile(vetUserId)

    const pet = await prisma.pet.findFirst({
      where: {
        id: data.petId,
        vetsWithAccess: { some: { id: vetProfile.id } },
      },
    })

    if (!pet) throw new ForbiddenError('No access to this pet')

    const examResult = await prisma.examResult.create({
      data: {
        requestId: data.requestId,
        vetId: vetProfile.id,
        petId: data.petId,
        result: data.result,
        notes: data.notes,
        performedAt: data.performedAt || new Date(),
      },
      ...examResultWithRelations,
    })

    return examResult
  }

  async getExamResults(vetUserId: string, petId?: string) {
    const vetProfile = await this.getVetProfile(vetUserId)

    const results = await prisma.examResult.findMany({
      where: {
        pet: {
          vetsWithAccess: { some: { id: vetProfile.id } },
        },
        ...(petId && { petId }),
      },
      ...examResultWithRelations,
      orderBy: { performedAt: 'desc' },
    })

    return results
  }

  async getExamResultById(vetUserId: string, resultId: string) {
    const vetProfile = await this.getVetProfile(vetUserId)

    const result = await prisma.examResult.findFirst({
      where: {
        id: resultId,
        pet: {
          vetsWithAccess: { some: { id: vetProfile.id } },
        },
      },
      ...examResultWithRelations,
    })

    if (!result) throw new NotFoundError('Exam result not found or no access')
    return result
  }

  async updateExamResult(vetUserId: string, resultId: string, data: {
    result?: string
    notes?: string
  }) {
    await this.getExamResultById(vetUserId, resultId)

    const examResult = await prisma.examResult.update({
      where: { id: resultId },
      data,
      ...examResultWithRelations,
    })

    return examResult
  }
}
