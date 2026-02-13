import { z } from "zod"
import { OwnerProfileSchema } from "./owner"

// Enums
export const PetSpeciesSchema = z.enum([
    "DOG",
    "CAT",
    "BIRD",
    "FISH",
    "RODENT",
    "REPTILE",
    "OTHER",
])

// Pet Schema
export const PetSchema = z.object({
    id: z.uuid(),
    name: z.string().min(1).max(100),
    birthDay: z.date().optional(),
    breed: z.string().min(1).max(100),
    species: PetSpeciesSchema,
    ownerId: z.uuid().optional(),
    owner: OwnerProfileSchema.optional(),
})

// Types
export type PetSpecies = z.infer<typeof PetSpeciesSchema>
export type Pet = z.infer<typeof PetSchema>
