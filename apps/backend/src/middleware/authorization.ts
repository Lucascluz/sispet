import type { Request, Response, NextFunction } from 'express'
import { ForbiddenError, NotFoundError } from '../lib/errors.js'
import { prisma } from '../lib/prisma'

export async function requireOwnerAccess(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const ownerId = req.params.ownerId || req.params.id
        const vetId = req.user?.userId

        if (!vetId) {
            throw new ForbiddenError('User not authenticated')
        }

        // Get vet profile
        const vetProfile = await prisma.vetProfile.findUnique({
            where: { userId: vetId },
        })

        if (!vetProfile) {
            throw new ForbiddenError('Vet profile not found')
        }

        // Check if vet has access to this owner
        const hasAccess = await prisma.ownerProfile.findFirst({
            where: {
                id: ownerId,
                OR: [
                    { createdById: vetProfile.id },
                    { vetsWithAccess: { some: { id: vetProfile.id } } },
                ],
            },
        })

        if (!hasAccess) {
            throw new ForbiddenError('No access to this owner')
        }

        next()
    } catch (error) {
        next(error)
    }
}

export async function requirePetAccess(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const petId = req.params.petId || req.params.id
        const vetId = req.user?.userId

        if (!vetId) {
            throw new ForbiddenError('User not authenticated')
        }

        // Get vet profile
        const vetProfile = await prisma.vetProfile.findUnique({
            where: { userId: vetId },
        })

        if (!vetProfile) {
            throw new ForbiddenError('Vet profile not found')
        }

        // Check if vet has access to this pet
        const hasAccess = await prisma.pet.findFirst({
            where: {
                id: petId,
                vetsWithAccess: { some: { id: vetProfile.id } },
            },
        })

        if (!hasAccess) {
            throw new ForbiddenError('No access to this pet')
        }

        next()
    } catch (error) {
        next(error)
    }
}

export async function requireConsultationAccess(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const consultationId = req.params.consultationId || req.params.id
        const vetId = req.user?.userId

        if (!vetId) {
            throw new ForbiddenError('User not authenticated')
        }

        const vetProfile = await prisma.vetProfile.findUnique({
            where: { userId: vetId },
        })

        if (!vetProfile) {
            throw new ForbiddenError('Vet profile not found')
        }

        const consultation = await prisma.consultation.findFirst({
            where: {
                id: consultationId,
                pet: {
                    vetsWithAccess: { some: { id: vetProfile.id } },
                },
            },
        })

        if (!consultation) {
            throw new ForbiddenError('No access to this consultation')
        }

        next()
    } catch (error) {
        next(error)
    }
}
