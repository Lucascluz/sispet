import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, getErrorMessage } from "@/lib/api";
import type {
  ConsultationDto,
  CreateConsultationDto,
  UpdateConsultationDto,
} from "@shared/dtos/consultation.dto";

// Query keys
export const consultationKeys = {
  all: ["consultations"] as const,
  lists: () => [...consultationKeys.all, "list"] as const,
  list: (filters?: Record<string, unknown>) =>
    [...consultationKeys.lists(), filters] as const,
  details: () => [...consultationKeys.all, "detail"] as const,
  detail: (id: string) => [...consultationKeys.details(), id] as const,
};

// Get all consultations
export function useConsultations(filters?: { petId?: string; unlinked?: boolean; q?: string }) {
  return useQuery({
    queryKey: consultationKeys.list(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.petId) params.set("petId", filters.petId);
      if (filters?.unlinked) params.set("unlinked", String(filters.unlinked));
      if (filters?.q) params.set("q", String(filters.q));
      const qs = params.toString();
      const response = await api.get<ConsultationDto[]>(
        `/consultations${qs ? `?${qs}` : ""}`
      );
      return response.data;
    },
  });
}

// Get consultation by ID
export function useConsultation(id: string) {
  return useQuery({
    queryKey: consultationKeys.detail(id),
    queryFn: async () => {
      const response = await api.get<ConsultationDto>(`/consultations/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
}

// Create consultation
export function useCreateConsultation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateConsultationDto) => {
      const response = await api.post<ConsultationDto>("/consultations", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: consultationKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}

// Update consultation
export function useUpdateConsultation(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateConsultationDto) => {
      const response = await api.patch<ConsultationDto>(
        `/consultations/${id}`,
        data
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: consultationKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: consultationKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}
