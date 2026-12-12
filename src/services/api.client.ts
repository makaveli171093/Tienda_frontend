import axios, { AxiosError } from 'axios';
import type { ApiErrorResponse } from '@/types/common.types';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractApiError(error: unknown): ApiErrorResponse {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<ApiErrorResponse>;
    if (axiosErr.response?.data) {
      return axiosErr.response.data;
    }
    return {
      statusCode: axiosErr.response?.status ?? 0,
      errorCode: 'NETWORK_ERROR',
      message: 'No se pudo conectar con el servidor. Verifica tu conexión e intenta de nuevo.',
    };
  }
  return {
    statusCode: 500,
    errorCode: 'UNKNOWN_ERROR',
    message: 'Ocurrió un error inesperado.',
  };
}
