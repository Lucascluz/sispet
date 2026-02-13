import { z } from "zod"

// OwnerProfile Schema
export const OwnerProfileSchema = z.object({
    id: z.uuid(),
    userId: z.uuid().nullable(),
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100).nullable(),
    phone: z.string().min(1).nullable().optional(),
    address: z.string().min(1).nullable().optional(),
    claimed: z.boolean().default(false),
    claimedAt: z.date().nullable(),
    createdById: z.uuid().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
})

// Types
export type OwnerProfile = z.infer<typeof OwnerProfileSchema>
