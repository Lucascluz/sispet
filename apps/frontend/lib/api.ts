import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("accessToken");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh and extract nested data
api.interceptors.response.use(
  (response) => {
    // Backend wraps responses in { status: 'success', data: {...} }
    // Extract the nested data for convenience
    if (response.data && typeof response.data === "object" && "data" in response.data) {
      // unwrap outer layer
      let extracted = response.data.data;

      // if extracted is an object with a single key whose value is an array,
      // unwrap that array (common pattern: { consultations: [...] })
      if (extracted && typeof extracted === "object" && !Array.isArray(extracted)) {
        const keys = Object.keys(extracted);
        if (keys.length === 1) {
          const firstVal = (extracted as any)[keys[0]];
          // If the single key contains either an array or an object, unwrap it
          if (Array.isArray(firstVal) || (firstVal && typeof firstVal === "object")) {
            extracted = firstVal;
          }
        }
      }

      response.data = extracted;
    }

    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // If 401 and we haven't retried yet, try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem("refreshToken");
        if (refreshToken) {
          const response = await axios.post(
            `${API_BASE_URL}/api/auth/refresh`,
            { refreshToken }
          );

          const { accessToken } = response.data.data;

          localStorage.setItem("accessToken", accessToken);

          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, clear tokens and redirect to login
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("user");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// API Error type
export interface ApiError {
  status: "error";
  message: string;
}

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "An unexpected error occurred";
}
