import { z } from "zod"

// VetProfile Schema
export const VetProfileSchema = z.object({
    id: z.uuid(),
    userId: z.uuid(),
    firstName: z.string().min(1).max(100).nullable(),
    lastName: z.string().min(1).max(100).nullable(),
    phone: z.string().min(1).nullable(),
    address: z.string().min(1).nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
})

// Types
export type VetProfile = z.infer<typeof VetProfileSchema>
