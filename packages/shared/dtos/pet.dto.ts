import { z } from "zod"
import { PetSpeciesSchema } from "../types/pet"
import { OwnerProfileDtoSchema } from "./owner.dto"

// Pet DTO
export const PetDtoSchema = z.object({
    id: z.uuid(),
    name: z.string().min(1).max(100),
    birthDay: z.date().optional(),
    breed: z.string().min(1).max(100),
    species: PetSpeciesSchema,
    ownerId: z.uuid().optional(),
    owner: OwnerProfileDtoSchema.optional(),
})
export const CreatePetDtoSchema = z.object({
    name: z.string().min(1).max(100),
    birthDay: z.union([z.string(), z.date()]).optional().nullable(),
    species: PetSpeciesSchema,
    breed: z.string().min(1).max(100),
    ownerId: z.uuid().optional(),
})

// Update Pet DTO
export const UpdatePetDtoSchema = z.object({
    name: z.string().min(1).max(100).optional(),
    birthDay: z.iso.datetime().or(z.date()).optional(),
    breed: z.string().min(1).max(100).optional(),
    species: PetSpeciesSchema.optional(),
    ownerId: z.uuid().optional(),
})

// Types
export type PetDto = z.infer<typeof PetDtoSchema>
export type CreatePetDto = z.infer<typeof CreatePetDtoSchema>
export type UpdatePetDto = z.infer<typeof UpdatePetDtoSchema>
