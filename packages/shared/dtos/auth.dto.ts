import { z } from "zod"
import { UserSchema } from "../types"
import { ProfileDtoSchema } from "./profile.dto"

// Register DTO
export const RegisterDtoSchema = z.object({
    email: z.email(),
    password: z.string().min(8).max(100),
    role: z.enum(["OWNER", "VET"]).default("VET"),
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100),
    profilePictureUrl: z.url().optional(),
    phone: z.string().min(1).optional(),
    address: z.string().min(1).optional(),
})

// Login DTO
export const LoginDtoSchema = z.object({
    email: z.email(),
    password: z.string().min(8),
})

// Auth Response DTO
export const AuthResponseDtoSchema = z.object({
    accessToken: z.string(),
    refreshToken: z.string(),
})

// Refresh Token DTO
export const RefreshTokenDtoSchema = z.object({
    refreshToken: z.string().min(1),
})

// Types
export type RegisterDto = z.infer<typeof RegisterDtoSchema>
export type LoginDto = z.infer<typeof LoginDtoSchema>
export type RefreshTokenDto = z.infer<typeof RefreshTokenDtoSchema>
export type AuthResponseDto = z.infer<typeof AuthResponseDtoSchema>
