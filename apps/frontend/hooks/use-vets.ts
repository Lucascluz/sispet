import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, getErrorMessage } from "@/lib/api";
import type {
    VetProfileDto,
    CreateVetProfileDto,
    UpdateVetProfileDto,
} from "@shared/dtos/vet.dto";

// Query keys
export const vetKeys = {
    all: ["vet"] as const,
    lists: () => [...vetKeys.all, "list"] as const,
    list: (filters?: Record<string, unknown>) =>
        [...vetKeys.lists(), filters] as const,
    details: () => [...vetKeys.all, "detail"] as const,
    detail: (id: string) => [...vetKeys.details(), id] as const,
};

// Get all vets
export function useVets() {
    return useQuery({
        queryKey: vetKeys.lists(),
        queryFn: async () => {
            const response = await api.get<VetProfileDto[]>("/vets");
            return response.data;
        },
    });
}

// Get vet by ID
export function useVet(id: string) {
    return useQuery({
        queryKey: vetKeys.detail(id),
        queryFn: async () => {
            const response = await api.get<VetProfileDto>(`/vets/${id}`);
            return response.data;
        },
        enabled: !!id,
    });
}

// Create vet
export function useCreateVet() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: CreateVetProfileDto) => {
            const response = await api.post<VetProfileDto>("/vets", data);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: vetKeys.lists() });
        },
        onError: (error) => {
            throw new Error(getErrorMessage(error));
        },
    });
}

// Update vet
export function useUpdateVet(id: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: UpdateVetProfileDto) => {
            const response = await api.patch<VetProfileDto>(`/vets/${id}`, data);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: vetKeys.detail(id) });
            queryClient.invalidateQueries({ queryKey: vetKeys.lists() });
        },
        onError: (error) => {
            throw new Error(getErrorMessage(error));
        },
    });
}
