import { z } from "zod"
import { ExamRequestStatusSchema } from "../types/exam"
import { VetProfileDtoSchema } from "./vet.dto"
import { PetDtoSchema } from "./pet.dto"
import { ConsultationDtoSchema } from "./consultation.dto"
import { ClinicalRecordDtoSchema } from "./clinical-record.dto"

// ExamRequest DTO
export const ExamRequestDtoSchema = z.object({
    id: z.uuid(),
    consultationId: z.uuid().nullable(),
    vetId: z.uuid(),
    petId: z.uuid(),
    clinicalRecordId: z.uuid().nullable(),
    examType: z.string().min(1),
    requestedAt: z.date(),
    status: ExamRequestStatusSchema.default("PENDING"),
    notes: z.string().nullable(),
    // Nested
    requestedBy: VetProfileDtoSchema,
    requestedFor: PetDtoSchema,
    consultation: ConsultationDtoSchema.optional(),
    clinicalRecord: ClinicalRecordDtoSchema.optional(),
})

// ExamResult DTO
export const ExamResultDtoSchema = z.object({
    id: z.uuid(),
    requestId: z.uuid().nullable(),
    vetId: z.uuid(),
    petId: z.uuid(),
    result: z.string(),
    notes: z.string().nullable(),
    performedAt: z.date(),
    createdAt: z.date(),
    updatedAt: z.date(),
    // Nested
    vet: VetProfileDtoSchema,
    pet: PetDtoSchema,
    request: ExamRequestDtoSchema.optional(),
})
export const CreateExamRequestDtoSchema = z.object({
    consultationId: z.uuid().optional(),
    petId: z.uuid(),
    examType: z.string().min(1),
    notes: z.string().optional(),
    clinicalRecordId: z.uuid().optional(),
})

// Update ExamRequest DTO
export const UpdateExamRequestDtoSchema = z.object({
    examType: z.string().min(1).optional(),
    status: ExamRequestStatusSchema.optional(),
    notes: z.string().optional(),
    clinicalRecordId: z.uuid().optional(),
})

// Create ExamResult DTO
export const CreateExamResultDtoSchema = z.object({
    requestId: z.uuid(),
    petId: z.uuid(),
    result: z.string().optional(),
    notes: z.string().optional(),
    performedAt: z.iso.datetime().or(z.date()).optional(),
})

// Update ExamResult DTO
export const UpdateExamResultDtoSchema = z.object({
    result: z.string().optional(),
    notes: z.string().optional(),
})

// Types
export type ExamRequestDto = z.infer<typeof ExamRequestDtoSchema>
export type ExamResultDto = z.infer<typeof ExamResultDtoSchema>
export type CreateExamRequestDto = z.infer<typeof CreateExamRequestDtoSchema>
export type UpdateExamRequestDto = z.infer<typeof UpdateExamRequestDtoSchema>
export type CreateExamResultDto = z.infer<typeof CreateExamResultDtoSchema>
export type UpdateExamResultDto = z.infer<typeof UpdateExamResultDtoSchema>
