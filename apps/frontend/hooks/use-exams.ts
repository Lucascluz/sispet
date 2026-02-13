import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, getErrorMessage } from "@/lib/api";
import type {
  ExamRequestDto,
  ExamResultDto,
  CreateExamRequestDto,
  UpdateExamRequestDto,
  CreateExamResultDto,
  UpdateExamResultDto,
} from "@shared/dtos/exam.dto";

// Query keys for exam requests
export const examRequestKeys = {
  all: ["exam-requests"] as const,
  lists: () => [...examRequestKeys.all, "list"] as const,
  list: (filters?: Record<string, unknown>) =>
    [...examRequestKeys.lists(), filters] as const,
  details: () => [...examRequestKeys.all, "detail"] as const,
  detail: (id: string) => [...examRequestKeys.details(), id] as const,
};

// Query keys for exam results
export const examResultKeys = {
  all: ["exam-results"] as const,
  lists: () => [...examResultKeys.all, "list"] as const,
  list: (filters?: Record<string, unknown>) =>
    [...examResultKeys.lists(), filters] as const,
  details: () => [...examResultKeys.all, "detail"] as const,
  detail: (id: string) => [...examResultKeys.details(), id] as const,
};

// ============ EXAM REQUESTS ============

// Get all exam requests
export function useExamRequests(filters?: { petId?: string; unlinked?: boolean; q?: string }) {
  return useQuery({
    queryKey: examRequestKeys.list(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.petId) params.set("petId", filters.petId);
      if (filters?.unlinked) params.set("unlinked", String(filters.unlinked));
      if (filters?.q) params.set("q", String(filters.q));
      const qs = params.toString();
      const response = await api.get<ExamRequestDto[]>(
        `/exam-requests${qs ? `?${qs}` : ""}`
      );
      return response.data;
    },
  });
}

// Get exam request by ID
export function useExamRequest(id: string) {
  return useQuery({
    queryKey: examRequestKeys.detail(id),
    queryFn: async () => {
      const response = await api.get<ExamRequestDto>(`/exam-requests/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
}

// Create exam request
export function useCreateExamRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateExamRequestDto) => {
      const response = await api.post<ExamRequestDto>("/exam-requests", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: examRequestKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}

// Update exam request
export function useUpdateExamRequest(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateExamRequestDto) => {
      const response = await api.patch<ExamRequestDto>(`/exam-requests/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: examRequestKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: examRequestKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}

// Delete exam request
export function useDeleteExamRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/exam-requests/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: examRequestKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}

// ============ EXAM RESULTS ============

// Get all exam results
export function useExamResults(filters?: { petId?: string }) {
  return useQuery({
    queryKey: examResultKeys.list(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.petId) params.set("petId", filters.petId);
      const response = await api.get<ExamResultDto[]>(
        `/exam-results?${params.toString()}`
      );
      return response.data;
    },
  });
}

// Get exam result by ID
export function useExamResult(id: string) {
  return useQuery({
    queryKey: examResultKeys.detail(id),
    queryFn: async () => {
      const response = await api.get<ExamResultDto>(`/exam-results/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
}

// Create exam result
export function useCreateExamResult() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateExamResultDto) => {
      const response = await api.post<ExamResultDto>("/exam-results", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: examResultKeys.lists() });
      queryClient.invalidateQueries({ queryKey: examRequestKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}

// Update exam result
export function useUpdateExamResult(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateExamResultDto) => {
      const response = await api.patch<ExamResultDto>(`/exam-results/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: examResultKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: examResultKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}

// Delete exam result
export function useDeleteExamResult() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/exam-results/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: examResultKeys.lists() });
      queryClient.invalidateQueries({ queryKey: examRequestKeys.lists() });
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error));
    },
  });
}
