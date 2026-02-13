import { z } from "zod"

// Consultation Schema
export const ConsultationSchema = z.object({
    id: z.uuid(),
    vetId: z.uuid(),
    petId: z.uuid(),
    reason: z.string().min(1),
    summary: z.string().min(1),
    performedAt: z.iso.datetime(),
    createdAt: z.date(),
    updatedAt: z.date(),
})

// Types
export type Consultation = z.infer<typeof ConsultationSchema>
