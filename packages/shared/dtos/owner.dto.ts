import { z } from "zod"

// OwnerProfile DTO
export const OwnerProfileDtoSchema = z.object({
    id: z.uuid(),
    userId: z.uuid().nullable(),
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100).nullable(),
    phone: z.string().min(1).nullable(),
    address: z.string().min(1).nullable(),
    claimed: z.boolean().default(false),
    claimedAt: z.date().nullable(),
    createdById: z.uuid().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
    // Nested user info
    user: z.object({
        id: z.uuid(),
        email: z.email(),
        firstName: z.string(),
        lastName: z.string(),
        profilePictureUrl: z.url().optional(),
        role: z.enum(["ADMIN", "OWNER", "VET"]),
    }).optional(),
    // Nested createdBy vet
    createdBy: z.object({
        id: z.uuid(),
        firstName: z.string().nullable(),
        lastName: z.string().nullable(),
    }).optional(),
})
export const CreateOwnerProfileDtoSchema = z.object({
    firstName: z.string().min(1).max(100),
    lastName: z.string().optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
})

// Update OwnerProfile DTO
export const UpdateOwnerProfileDtoSchema = z.object({
    firstName: z.string().min(1).max(100).optional(),
    lastName: z.string().min(1).max(100).optional(),
    phone: z.string().min(1).optional(),
    address: z.string().min(1).optional(),
})

// Claim OwnerProfile DTO
export const ClaimOwnerProfileDtoSchema = z.object({
    ownerId: z.uuid(),
})


// Types
export type OwnerProfileDto = z.infer<typeof OwnerProfileDtoSchema>
export type CreateOwnerProfileDto = z.infer<typeof CreateOwnerProfileDtoSchema>
export type UpdateOwnerProfileDto = z.infer<typeof UpdateOwnerProfileDtoSchema>
export type ClaimOwnerProfileDto = z.infer<typeof ClaimOwnerProfileDtoSchema>
