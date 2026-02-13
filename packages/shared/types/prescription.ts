import { z } from "zod"

// Enums
export const PrescriptionTypeSchema = z.enum([
    "MEDICATION",
    "EXERCISE",
    "NUTRITION",
    "SUPLEMENTATION",
])

// Prescription Schema
export const PrescriptionSchema = z.object({
    id: z.uuid(),
    vetID: z.uuid(),
    petID: z.uuid(),
    clinicalRecordId: z.uuid().nullable(),
    kind: PrescriptionTypeSchema,
    instructions: z.string().min(1),
    restrictions: z.string().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
    prescribedAt: z.date(),
    prescribedUntil: z.date().nullable(),
})

// Types
export type PrescriptionType = z.infer<typeof PrescriptionTypeSchema>
export type Prescription = z.infer<typeof PrescriptionSchema>
