import { z } from "zod"

// Enums
export const RecordStatusSchema = z.enum(["OPEN", "CLOSED"]).default("OPEN")

// ClinicalRecord Schema
export const ClinicalRecordSchema = z.object({
    id: z.uuid(),
    vetId: z.uuid(),
    petId: z.uuid(),
    title: z.string().nullable(),
    status: RecordStatusSchema,
    openedAt: z.date(),
    closedAt: z.date().nullable(),
})

// Types
export type ClinicalRecord = z.infer<typeof ClinicalRecordSchema>
export type RecordStatus = z.infer<typeof RecordStatusSchema>
