import { z } from "zod"
import { VetProfileDtoSchema } from "./vet.dto"
import { PetDtoSchema } from "./pet.dto"

export const AttachmentEventTypeSchema = z.enum([
  "CONSULTATION",
  "PRESCRIPTION",
  "EXAM_REQUEST",
  "EXAM_RESULT",
])

// Attachment DTO
export const AttachmentDtoSchema = z.object({
  id: z.uuid(),
  fileUrl: z.string().url(),
  fileType: z.string().min(1),
  fileSize: z.number().int(),
  eventType: AttachmentEventTypeSchema,
  eventId: z.string(),
  vetId: z.uuid(),
  petId: z.uuid(),
  createdAt: z.date(),
  // Nested
  vet: VetProfileDtoSchema,
  pet: PetDtoSchema,
})

export const CreateAttachmentDtoSchema = z.object({
  fileUrl: z.string().url(),
  fileType: z.string().min(1),
  fileSize: z.number().int().nonnegative(),
  eventType: AttachmentEventTypeSchema,
  eventId: z.string(),
  petId: z.uuid(),
})

export const UpdateAttachmentDtoSchema = z.object({
  fileUrl: z.string().url().optional(),
  fileType: z.string().optional(),
  fileSize: z.number().int().nonnegative().optional(),
})

export type AttachmentDto = z.infer<typeof AttachmentDtoSchema>
export type CreateAttachmentDto = z.infer<typeof CreateAttachmentDtoSchema>
export type UpdateAttachmentDto = z.infer<typeof UpdateAttachmentDtoSchema>
