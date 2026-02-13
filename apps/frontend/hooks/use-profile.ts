import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { ProfileDto, UpdateProfileDto } from "@shared/dtos/profile.dto";
import { api, getErrorMessage } from "@/lib/api";
import { UserResponse } from "@shared/types";


// Query keys
export const profile = {
    all: ["profile"] as const,
    lists: () => [...profile.all, "list"] as const,
    list: (filters?: Record<string, unknown>) =>
        [...profile.lists(), filters] as const,
    details: () => [...profile.all, "detail"] as const,
    detail: (id: string) => [...profile.details(), id] as const,
};

// get profile
export function useGetProfile(enabled = true) {
    return useQuery({
        queryKey: profile.all,
        queryFn: async () => {
            const response = await api.get<ProfileDto>(`/profile`);
            return response.data;
        },
        retry: false,
        enabled,
    });
}

// Update user profile
export function useUpdateProfile() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: UpdateProfileDto) => {
            const response = await api.patch<UserResponse>(`/profile`, data);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: profile.all });
        },
        onError: (error) => {
            console.log(error);
            throw new Error(getErrorMessage(error));
        },
    });
}
