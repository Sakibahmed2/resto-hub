import axios, { type AxiosError } from "axios";
import type { ApiError } from "../types";

export const API_BASE_URL: string = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("restohub_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getErrorMessage(
  err: unknown,
  fallback = "Something went wrong.",
): string {
  const axiosErr = err as AxiosError<ApiError>;
  const data = axiosErr?.response?.data;
  if (data?.message) return data.message;
  if (data?.errors) {
    const first = Object.values(data.errors)[0]?.[0];
    if (first) return first;
  }
  return fallback;
}

export default api;
