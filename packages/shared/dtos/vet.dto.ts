import { z } from "zod"

// Get VetProfile DTO
export const VetProfileDtoSchema = z.object({
    id: z.uuid(),
    userId: z.uuid(),
    firstName: z.string().min(1).max(100).nullable(),
    lastName: z.string().min(1).max(100).nullable(),
    phone: z.string().min(1).nullable(),
    address: z.string().min(1).nullable(),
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
})

// Create VetProfile DTO
export const CreateVetProfileDtoSchema = z.object({
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100),
    phone: z.string().min(1),
    address: z.string().min(1),
})

// Update VetProfile DTO
export const UpdateVetProfileDtoSchema = z.object({
    firstName: z.string().min(1).max(100).optional(),
    lastName: z.string().min(1).max(100).optional(),
    phone: z.string().min(1).optional(),
    address: z.string().min(1).optional(),
})

// Grant Access to Owner DTO
export const GrantOwnerAccessDtoSchema = z.object({
    ownerId: z.uuid(),
})

// Grant Access to Pet DTO
export const GrantPetAccessDtoSchema = z.object({
    petId: z.uuid(),
})

// Revoke Access DTOs
export const RevokeOwnerAccessDtoSchema = z.object({
    ownerId: z.uuid(),
})

export const RevokePetAccessDtoSchema = z.object({
    petId: z.uuid(),
})

// Types
export type VetProfileDto = z.infer<typeof VetProfileDtoSchema>
export type CreateVetProfileDto = z.infer<typeof CreateVetProfileDtoSchema>
export type UpdateVetProfileDto = z.infer<typeof UpdateVetProfileDtoSchema>
export type GrantOwnerAccessDto = z.infer<typeof GrantOwnerAccessDtoSchema>
export type GrantPetAccessDto = z.infer<typeof GrantPetAccessDtoSchema>
export type RevokeOwnerAccessDto = z.infer<typeof RevokeOwnerAccessDtoSchema>
export type RevokePetAccessDto = z.infer<typeof RevokePetAccessDtoSchema>
