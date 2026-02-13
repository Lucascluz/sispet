import { z } from "zod"

// Attachment event enum
export const AttachmentEventTypeSchema = z.enum([
  "CONSULTATION",
  "PRESCRIPTION",
  "EXAM_REQUEST",
  "EXAM_RESULT",
])

// Attachment Schema
export const AttachmentSchema = z.object({
  id: z.uuid(),
  fileUrl: z.string().min(1),
  fileType: z.string().min(1),
  fileSize: z.number().int(),
  eventType: AttachmentEventTypeSchema,
  eventId: z.string(),
  vetId: z.uuid(),
  petId: z.uuid(),
  createdAt: z.date(),
})

export type Attachment = z.infer<typeof AttachmentSchema>
export type AttachmentEventType = z.infer<typeof AttachmentEventTypeSchema>
