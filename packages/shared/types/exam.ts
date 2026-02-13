import { z } from "zod"

// Enums
export const ExamRequestStatusSchema = z.enum([
    "PENDING",
    "CANCELLED",
    "COMPLETED",
])

// ExamRequest Schema
export const ExamRequestSchema = z.object({
    id: z.uuid(),
    consultationId: z.uuid().nullable(),
    vetId: z.uuid(),
    petId: z.uuid(),
    clinicalRecordId: z.uuid().nullable(),
    examType: z.string().min(1),
    requestedAt: z.date(),
    status: ExamRequestStatusSchema.default("PENDING"),
    notes: z.string().nullable(),
})

// ExamResult Schema
export const ExamResultSchema = z.object({
    id: z.uuid(),
    requestId: z.uuid().nullable(),
    vetId: z.uuid(),
    petId: z.uuid(),
    result: z.string(),
    notes: z.string().nullable(),
    performedAt: z.date(),
    createdAt: z.date(),
    updatedAt: z.date(),
})

// Types
export type ExamRequestStatus = z.infer<typeof ExamRequestStatusSchema>
export type ExamRequest = z.infer<typeof ExamRequestSchema>
export type ExamResult = z.infer<typeof ExamResultSchema>
