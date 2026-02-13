import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, getErrorMessage } from "@/lib/api";
import type {
  PrescriptionDto,
  CreatePrescriptionDto,
  UpdatePrescriptionDto,
} from "@shared/dtos/prescription.dto";

// Query keys
export const prescriptionKeys = {
  all: ["prescriptions"] as const,
  lists: () => [...prescriptionKeys.all, "list"] as const,
  list: (filters?: Record<string, unknown>) =>
    [...prescriptionKeys.lists(), filters] as const,
  details: () => [...prescriptionKeys.all, "detail"] as const,
  detail: (id: string) => [...prescriptionKeys.details(), id] as const,
};

// Get all prescriptions
export function usePrescriptions(filters?: { petId?: string; unlinked?: boolean; q?: string }) {
  return useQuery({
    queryKey: prescriptionKeys.list(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.petId) params.set("petId", filters.petId);
      if (filters?.unlinked) params.set("unlinked", String(filters.unlinked));
      if (filters?.q) params.set("q", String(filters.q));
      const qs = params.toString();
      const response = await api.get<PrescriptionDto[]>(
        `/prescriptions${qs ? `?${qs}` : ""}`
      );
      return response.data;
    },
  });
}

// Get prescription by ID
export function usePrescription(id: string) {
  return useQuery({
    queryKey: prescriptionKeys.detail(id),
    queryFn: async () => {
      const response = await api.get<PrescriptionDto>(`/prescriptions/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
}

// Create prescription
export function useCreatePrescription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreatePrescriptionDto) => {
      const response = await api.post<PrescriptionDto>("/prescriptions", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: prescriptionKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}

// Update prescription
export function useUpdatePrescription(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdatePrescriptionDto) => {
      const response = await api.patch<PrescriptionDto>(
        `/prescriptions/${id}`,
        data
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: prescriptionKeys.detail(id),
      });
      queryClient.invalidateQueries({ queryKey: prescriptionKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}

// Delete prescription
export function useDeletePrescription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/prescriptions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: prescriptionKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}
