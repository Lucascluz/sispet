import { z } from "zod"
import { RecordStatusSchema } from "../types/clinical-record"
import { VetProfileDtoSchema } from "./vet.dto"
import { PetDtoSchema } from "./pet.dto"

// ClinicalRecord DTO
export const ClinicalRecordDtoSchema = z.object({
    id: z.uuid(),
    vet: VetProfileDtoSchema,
    pet: PetDtoSchema,
    title: z.string().nullable(),
    status: RecordStatusSchema,
    openedAt: z.date(),
    closedAt: z.date().nullable(),
    // Nested
})
export const CreateClinicalRecordDtoSchema = z.object({
    petId: z.uuid(),
    title: z.string().min(1),
    consultationIds: z.array(z.uuid()).optional(),
    examRequestIds: z.array(z.uuid()).optional(),
    prescriptionIds: z.array(z.uuid()).optional(),
})

// Update ClinicalRecord DTO
export const UpdateClinicalRecordDtoSchema = z.object({
    petId: z.uuid().optional(),
    title: z.string().min(1).optional(),
    status: RecordStatusSchema.optional(),
    closedAt: z.date().optional(),
    consultationIds: z.array(z.uuid()).optional(),
    examRequestIds: z.array(z.uuid()).optional(),
    prescriptionIds: z.array(z.uuid()).optional(),
})

// Types
export type ClinicalRecordDto = z.infer<typeof ClinicalRecordDtoSchema>
export type CreateClinicalRecordDto = z.infer<typeof CreateClinicalRecordDtoSchema>
export type UpdateClinicalRecordDto = z.infer<typeof UpdateClinicalRecordDtoSchema>
