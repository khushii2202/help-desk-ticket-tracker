import axios, {
  AxiosError,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
  Method,
} from 'axios';
import { useAuthStore } from '../store/authStore';
import { ApiResponse, RefreshResponseData } from '../types/auth.types';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

const refreshAccessToken = async (): Promise<string | null> => {
  try {
    const response = await axios.post<ApiResponse<RefreshResponseData>>(
      `${API_BASE_URL}/auth/refresh`,
      {},
      { withCredentials: true }
    );
    const newAccessToken = response.data.data?.accessToken ?? null;
    if (newAccessToken) {
      useAuthStore.getState().setAccessToken(newAccessToken);
    }
    return newAccessToken;
  } catch {
    useAuthStore.getState().clearAuth();
    return null;
  }
};

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiResponse>) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    const isAuthEndpoint =
      originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/signup') ||
      originalRequest?.url?.includes('/auth/refresh');

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      originalRequest._retry = true;

      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
      }

      const newToken = await refreshPromise;
      if (newToken) {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      }
    }

    return Promise.reject(error);
  }
);

export interface MakeRequestOptions {
  url: string;
  method?: Method;
  data?: unknown;
  params?: Record<string, unknown>;
  headers?: Record<string, string>;
}

export class ApiRequestError extends Error {
  public readonly statusCode?: number;
  public readonly errors?: Array<{ field: string; message: string }>;

  constructor(
    message: string,
    statusCode?: number,
    errors?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

export const makeRequest = async <T = unknown>({
  url,
  method = 'GET',
  data,
  params,
  headers,
}: MakeRequestOptions): Promise<ApiResponse<T>> => {
  try {
    const config: AxiosRequestConfig = {
      url,
      method,
      data,
      params,
      headers,
    };

    const response = await apiClient.request<ApiResponse<T>>(config);
    return response.data;
  } catch (err) {
    if (axios.isAxiosError<ApiResponse>(err)) {
      const responseData = err.response?.data;
      const message =
        responseData?.message || err.message || 'Something went wrong';
      throw new ApiRequestError(
        message,
        err.response?.status,
        responseData?.errors
      );
    }

    throw new ApiRequestError('An unexpected error occurred');
  }
};
