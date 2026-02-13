import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, getErrorMessage } from "@/lib/api";
import type {
  OwnerProfileDto,
  CreateOwnerProfileDto,
  UpdateOwnerProfileDto,
} from "@shared/dtos/owner.dto";

// Query keys
export const ownerKeys = {
  all: ["owners"] as const,
  lists: () => [...ownerKeys.all, "list"] as const,
  list: (filters?: Record<string, unknown>) =>
    [...ownerKeys.lists(), filters] as const,
  details: () => [...ownerKeys.all, "detail"] as const,
  detail: (id: string) => [...ownerKeys.details(), id] as const,
};

// Get all owners
export function useOwners() {
  return useQuery({
    queryKey: ownerKeys.lists(),
    queryFn: async () => {
      const response = await api.get<OwnerProfileDto[]>("/owners");
      return response.data;
    },
  });
}

// Get owner by ID
export function useOwner(id: string) {
  return useQuery({
    queryKey: ownerKeys.detail(id),
    queryFn: async () => {
      const response = await api.get<OwnerProfileDto>(`/owners/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
}

// Create owner
export function useCreateOwner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateOwnerProfileDto) => {
      const response = await api.post<OwnerProfileDto>("/owners", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ownerKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}

// Update owner
export function useUpdateOwner(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateOwnerProfileDto) => {
      const response = await api.patch<OwnerProfileDto>(`/owners/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ownerKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: ownerKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}

// Delete owner
export function useDeleteOwner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/owners/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ownerKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}
