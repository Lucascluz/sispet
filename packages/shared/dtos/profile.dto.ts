import z from "zod";
import { UserRoleEnum } from "../types";

export const ProfileDtoSchema = z.object({
    id: z.uuid().nonempty(),
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100),
    email: z.email(),
    profilePictureUrl: z.url().optional(),
    role: UserRoleEnum,
});

// Update Profile DTO
export const UpdateProfileDtoSchema = z.object({
    firstName: z.string().min(1).max(100).optional(),
    lastName: z.string().min(1).max(100).optional(),
    profilePictureUrl: z.union([z.url(), z.literal(""), z.null()]).optional(),
})

export type ProfileDto = z.infer<typeof ProfileDtoSchema>;
export type UpdateProfileDto = z.infer<typeof UpdateProfileDtoSchema>;