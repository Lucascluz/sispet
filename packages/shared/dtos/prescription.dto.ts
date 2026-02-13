import { z } from "zod"
import { PrescriptionTypeSchema } from "../types/prescription"
import { VetProfileDtoSchema } from "./vet.dto"
import { PetDtoSchema } from "./pet.dto"
import { ClinicalRecordDtoSchema } from "./clinical-record.dto"

// Prescription DTO
export const PrescriptionDtoSchema = z.object({
    id: z.uuid(),
    vet: VetProfileDtoSchema,
    pet: PetDtoSchema,
    clinicalRecord: ClinicalRecordDtoSchema.optional(),
    kind: PrescriptionTypeSchema,
    instructions: z.string().min(1),
    restrictions: z.string().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
    prescribedAt: z.date(),
    prescribedUntil: z.date().nullable(),
})
export const CreatePrescriptionDtoSchema = z.object({
    petID: z.uuid(),
    clinicalRecordId: z.uuid().optional(),
    kind: PrescriptionTypeSchema,
    instructions: z.string().min(1),
    restrictions: z.string().optional(),
    prescribedAt: z.iso.datetime().or(z.date()).optional(),
    prescribedUntil: z.iso.datetime().or(z.date()).optional(),
})

// Update Prescription DTO
export const UpdatePrescriptionDtoSchema = z.object({
    kind: PrescriptionTypeSchema.optional(),
    instructions: z.string().min(1).optional(),
    restrictions: z.string().optional(),
    prescribedUntil: z.iso.datetime().or(z.date()).optional(),
    clinicalRecordId: z.uuid().optional(),
})

// Types
export type PrescriptionDto = z.infer<typeof PrescriptionDtoSchema>
export type CreatePrescriptionDto = z.infer<typeof CreatePrescriptionDtoSchema>
export type UpdatePrescriptionDto = z.infer<typeof UpdatePrescriptionDtoSchema>
