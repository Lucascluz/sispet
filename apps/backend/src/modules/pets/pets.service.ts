import { prisma } from '../../lib/prisma'
import { NotFoundError, ForbiddenError } from '../../lib/errors.js'
import { PetSpecies } from '../../../generated/prisma/enums'
import { petWithOwner } from '../../lib/prisma-includes'

export class PetService {
  async getVetProfile(userId: string) {
    const vetProfile = await prisma.vetProfile.findUnique({
      where: { userId },
    })

    if (!vetProfile) {
      throw new ForbiddenError('Vet profile not found')
    }

    return vetProfile
  }

  async createPet(vetUserId: string, data: {
    name: string
    birthDay: Date | undefined
    breed: string
    species: PetSpecies
  }) {
    const vetProfile = await this.getVetProfile(vetUserId)

    // Create pet and automatically grant access to the creating vet
    const pet = await prisma.pet.create({
      data: {
        name: data.name,
        birthDay: data.birthDay || "",
        breed: data.breed,
        species: data.species,
        vetsWithAccess: {
          connect: { id: vetProfile.id },
        },
      },
    })

    return pet
  }

  async getAccessiblePets(vetUserId: string) {
    const vetProfile = await this.getVetProfile(vetUserId)

    const pets = await prisma.pet.findMany({
      where: {
        vetsWithAccess: { some: { id: vetProfile.id } },
      },
      ...petWithOwner,
    })

    return pets
  }

  async getPetById(vetUserId: string, petId: string) {
    const vetProfile = await this.getVetProfile(vetUserId)

    const pet = await prisma.pet.findFirst({
      where: {
        id: petId,
        vetsWithAccess: { some: { id: vetProfile.id } },
      },
      ...petWithOwner,
    })

    if (!pet) {
      throw new NotFoundError('Pet not found or no access')
    }

    return pet
  }

  async updatePet(vetUserId: string, petId: string, data: {
    name?: string
    birthDay?: Date
    breed?: string
    species?: PetSpecies
  }) {
    await this.getPetById(vetUserId, petId)

    const pet = await prisma.pet.update({
      where: { id: petId },
      data,
      ...petWithOwner,
    })

    return pet
  }

  async grantAccessToVet(vetUserId: string, petId: string, targetVetId: string) {
    await this.getPetById(vetUserId, petId)

    const targetVet = await prisma.vetProfile.findUnique({
      where: { id: targetVetId },
    })

    if (!targetVet) {
      throw new NotFoundError('Target vet not found')
    }

    await prisma.pet.update({
      where: { id: petId },
      data: {
        vetsWithAccess: {
          connect: { id: targetVetId },
        },
      },
    })

    return { message: 'Access granted successfully' }
  }

  async revokeAccessFromVet(vetUserId: string, petId: string, targetVetId: string) {
    await this.getPetById(vetUserId, petId)

    await prisma.pet.update({
      where: { id: petId },
      data: {
        vetsWithAccess: {
          disconnect: { id: targetVetId },
        },
      },
    })

    return { message: 'Access revoked successfully' }
  }
}
