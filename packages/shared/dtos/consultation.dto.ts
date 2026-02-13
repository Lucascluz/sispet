import { z } from "zod"
import { VetProfileDtoSchema } from "./vet.dto"
import { PetDtoSchema } from "./pet.dto"

// Consultation DTO
export const ConsultationDtoSchema = z.object({
    id: z.uuid(),
    vet: VetProfileDtoSchema,
    pet: PetDtoSchema,
    reason: z.string().min(1),
    summary: z.string().min(1),
    performedAt: z.date(),
    createdAt: z.date(),
    updatedAt: z.date(),
    // Nested
})

// Create Consultation DTO
export const CreateConsultationDtoSchema = z.object({
    petId: z.uuid(),
    reason: z.string(),
    summary: z.string(),
    performedAt: z.iso.datetime(),
    clinicalRecordId: z.uuid().optional(),
})

// Update Consultation DTO
export const UpdateConsultationDtoSchema = z.object({
    petId: z.uuid().optional(),
    reason: z.string().min(1).optional(),
    summary: z.string().min(1).optional(),
    performedAt: z.iso.datetime().optional(),
    clinicalRecordId: z.uuid().optional(),
})

// Types
export type ConsultationDto = z.infer<typeof ConsultationDtoSchema>
export type CreateConsultationDto = z.infer<typeof CreateConsultationDtoSchema>
export type UpdateConsultationDto = z.infer<typeof UpdateConsultationDtoSchema>
