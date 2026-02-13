import { z } from "zod"

// Enums
export const UserRoleEnum = z.enum(["ADMIN", "OWNER", "VET"])

// User Schema
export const UserSchema = z.object({
    id: z.uuid(),
    email: z.email(),
    firstName: z.string(),
    lastName: z.string(),
    profilePictureUrl: z.url().optional(),
    hashedPassword: z.string().optional(),
    role: UserRoleEnum.default("VET"),
    createdAt: z.date(),
    updatedAt: z.date(),
})

export const UserResponseSchema = UserSchema.omit({ hashedPassword: true })

// RefreshToken Schema
export const RefreshTokenSchema = z.object({
    id: z.uuid(),
    userId: z.uuid(),
    tokenHash: z.string(),
    createdAt: z.date(),
    expiresAt: z.date(),
    revoked: z.boolean().default(false),
    replacedBy: z.string().nullable(),
})

// Types
export type UserRole = z.infer<typeof UserRoleEnum>
export type User = z.infer<typeof UserSchema>
export type UserResponse = z.infer<typeof UserResponseSchema>
export type RefreshToken = z.infer<typeof RefreshTokenSchema>

