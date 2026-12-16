import axios from 'axios';
import type { ApiErrorData } from '../types';

const TOKEN_KEY = 'nexus_token';
export const AUTH_UNAUTHORIZED_EVENT = 'nexus:unauthorized';

export const getToken = (): string | null => sessionStorage.getItem(TOKEN_KEY);
export const setToken = (token: string): void => sessionStorage.setItem(TOKEN_KEY, token);
export const clearToken = (): void => sessionStorage.removeItem(TOKEN_KEY);

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// On 401, clear the local token so the app can return to a clean auth state.
// Redirect is handled by auth state / route guards.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const url = error.config?.url || '';
      // Avoid interfering with the explicit login attempt itself.
      if (!url.includes('/login')) {
        clearToken();
        window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
      }
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  if (axios.isAxiosError<ApiErrorData>(error)) {
    if (!error.response) return 'Unable to reach the server. Please check your connection and try again.';
    const data = error.response.data;
    if (data?.message) return data.message;
    if (error.response.status === 403) return 'You do not have permission to perform this action.';
    if (error.response.status === 404) return 'The requested resource was not found.';
    if (error.response.status === 500) return 'A server error occurred. Please try again later.';
  }
  return fallback;
}

export function getFieldErrors(error: unknown): Record<string, string> {
  if (axios.isAxiosError<ApiErrorData>(error) && error.response?.status === 422) {
    const errors = error.response.data?.errors ?? {};
    const result: Record<string, string> = {};
    for (const [key, messages] of Object.entries(errors)) {
      if (Array.isArray(messages) && messages.length > 0) result[key] = messages[0];
    }
    return result;
  }
  return {};
}

export default api;
