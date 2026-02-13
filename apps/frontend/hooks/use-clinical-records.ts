import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, getErrorMessage } from "@/lib/api";
import type {
  ClinicalRecordDto,
  CreateClinicalRecordDto,
  UpdateClinicalRecordDto,
} from "@shared/dtos/clinical-record.dto";

// Query keys
export const clinicalRecordKeys = {
  all: ["clinical-records"] as const,
  lists: () => [...clinicalRecordKeys.all, "list"] as const,
  list: (filters?: Record<string, unknown>) =>
    [...clinicalRecordKeys.lists(), filters] as const,
  details: () => [...clinicalRecordKeys.all, "detail"] as const,
  detail: (id: string) => [...clinicalRecordKeys.details(), id] as const,
};

// Get all clinical records
export function useClinicalRecords(filters?: { petId?: string }) {
  return useQuery({
    queryKey: clinicalRecordKeys.list(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.petId) params.set("petId", filters.petId);
      const response = await api.get<ClinicalRecordDto[]>(
        `/clinical-records?${params.toString()}`
      );
      return response.data;
    },
  });
}

// Get clinical record by ID
export function useClinicalRecord(id: string) {
  return useQuery({
    queryKey: clinicalRecordKeys.detail(id),
    queryFn: async () => {
      const response = await api.get<ClinicalRecordDto>(`/clinical-records/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
}

// Create clinical record
export function useCreateClinicalRecord() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateClinicalRecordDto) => {
      const response = await api.post<ClinicalRecordDto>("/clinical-records", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clinicalRecordKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}

// Update clinical record
export function useUpdateClinicalRecord(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateClinicalRecordDto) => {
      const response = await api.patch<ClinicalRecordDto>(
        `/clinical-records/${id}`,
        data
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: clinicalRecordKeys.detail(id),
      });
      queryClient.invalidateQueries({ queryKey: clinicalRecordKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}

// Delete clinical record
export function useDeleteClinicalRecord() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/clinical-records/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clinicalRecordKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}
