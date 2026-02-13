import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, getErrorMessage } from "@/lib/api";
import type { PetDto, CreatePetDto, UpdatePetDto } from "@shared/dtos/pet.dto";

// Query keys
export const petKeys = {
  all: ["pets"] as const,
  lists: () => [...petKeys.all, "list"] as const,
  list: (filters?: Record<string, unknown>) =>
    [...petKeys.lists(), filters] as const,
  details: () => [...petKeys.all, "detail"] as const,
  detail: (id: string) => [...petKeys.details(), id] as const,
};

// Get all pets
export function usePets(filters?: { ownerId?: string }) {
  return useQuery({
    queryKey: petKeys.list(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.ownerId) params.set("ownerId", filters.ownerId);
      const response = await api.get<PetDto[]>(`/pets?${params.toString()}`);
      return response.data;
    },
  });
}

// Get pet by ID
export function usePet(id: string) {
  return useQuery({
    queryKey: petKeys.detail(id),
    queryFn: async () => {
      const response = await api.get<PetDto>(`/pets/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
}

// Create pet
export function useCreatePet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreatePetDto) => {
      const response = await api.post<PetDto>("/pets", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: petKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}

// Update pet
export function useUpdatePet(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdatePetDto) => {
      const response = await api.patch<PetDto>(`/pets/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: petKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: petKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}

// Delete pet
export function useDeletePet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/pets/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: petKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}
