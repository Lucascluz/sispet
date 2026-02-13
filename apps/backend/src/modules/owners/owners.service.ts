import { prisma } from '../../lib/prisma'
import { NotFoundError, ForbiddenError } from '../../lib/errors.js'
import { ownerWithRelations } from '../../lib/prisma-includes'

export class OwnerService {
  async getVetProfile(userId: string) {
    const vetProfile = await prisma.vetProfile.findUnique({
      where: { userId },
    })

    if (!vetProfile) {
      throw new ForbiddenError('Vet profile not found')
    }

    return vetProfile
  }

  async createOwner(vetUserId: string, data: {
    firstName: string
    lastName?: string
    phone?: string
    address?: string
  }) {
    const vetProfile = await this.getVetProfile(vetUserId)

    // Create owner and automatically grant access to the creating vet
    const owner = await prisma.ownerProfile.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        address: data.address,
        createdById: vetProfile.id,
        vetsWithAccess: {
          connect: { id: vetProfile.id },
        },
      },
      include: ownerWithRelations.include,
    })

    return owner
  }

  async getAccessibleOwners(vetUserId: string) {
    const vetProfile = await this.getVetProfile(vetUserId)

    const owners = await prisma.ownerProfile.findMany({
      where: {
        OR: [
          { createdById: vetProfile.id },
          { vetsWithAccess: { some: { id: vetProfile.id } } },
        ],
      },
      include: ownerWithRelations.include,
    })

    return owners
  }

  async getOwnerById(vetUserId: string, ownerId: string) {
    const vetProfile = await this.getVetProfile(vetUserId)

    const owner = await prisma.ownerProfile.findFirst({
      where: {
        id: ownerId,
        OR: [
          { createdById: vetProfile.id },
          { vetsWithAccess: { some: { id: vetProfile.id } } },
        ],
      },
      include: ownerWithRelations.include,
    })

    if (!owner) {
      throw new NotFoundError('Owner not found or no access')
    }

    return owner
  }

  async updateOwner(vetUserId: string, ownerId: string, data: {
    firstName?: string
    lastName?: string
    phone?: string
    address?: string
  }) {

    // Verify access
    await this.getOwnerById(vetUserId, ownerId)

    const owner = await prisma.ownerProfile.update({
      where: { id: ownerId },
      data,
      include: ownerWithRelations.include,
    })

    return owner
  }

  async grantAccessToVet(vetUserId: string, ownerId: string, targetVetId: string) {
    const vetProfile = await this.getVetProfile(vetUserId)

    // Verify the requester has access
    await this.getOwnerById(vetUserId, ownerId)

    // Verify target vet exists
    const targetVet = await prisma.vetProfile.findUnique({
      where: { id: targetVetId },
    })

    if (!targetVet) {
      throw new NotFoundError('Target vet not found')
    }

    // Grant access
    await prisma.ownerProfile.update({
      where: { id: ownerId },
      data: {
        vetsWithAccess: {
          connect: { id: targetVetId },
        },
      },
    })

    return { message: 'Access granted successfully' }
  }

  async revokeAccessFromVet(vetUserId: string, ownerId: string, targetVetId: string) {

    // Verify the requester has access
    await this.getOwnerById(vetUserId, ownerId)

    // Revoke access
    await prisma.ownerProfile.update({
      where: { id: ownerId },
      data: {
        vetsWithAccess: {
          disconnect: { id: targetVetId },
        },
      },
    })

    return { message: 'Access revoked successfully' }
  }

  async deleteOwner(vetUserId: string, ownerId: string) {
    // Verify access
    await this.getOwnerById(vetUserId, ownerId)

    // Verify if owner is claimed by a user
    const owner = await prisma.ownerProfile.findUnique({
      where: { id: ownerId },
    })

    if (owner?.userId && owner.claimed) {
      throw new ForbiddenError('Cannot delete an owner claimed by a user')
    }

    await prisma.ownerProfile.delete({
      where: { id: ownerId },
    })
  }
}
