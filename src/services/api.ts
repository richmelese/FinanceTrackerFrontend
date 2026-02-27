// src/services/api.ts
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

export interface LoginPayload {
  username: string;
  password: string;
}

export interface LoginResponse {
  data: any;
  token: string;
  user?: { username: string };
}

export interface RegisterPayload {
  fullName: string;
  username: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  token?: string;
  user?: { username: string };
  message?: string;
}

/* ✅ Profile response type */
export interface ProfileResponse {
  success: boolean;
  data: {
    id: number;
    username: string;
    email: string;
    fullName?: string;
  };
}

/* base request helper */
async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem("auth_token");

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options?.headers as Record<string, string> || {}),
  };

  const res = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || "Request failed");
  }

  return res.json();
}

/* exported api */
export const api = {
  login: (payload: LoginPayload) =>
    request<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  register: (payload: RegisterPayload) =>
    request<RegisterResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  /* ✅ NEW: get profile */
  profile: () =>
    request<ProfileResponse>("/auth/profile", {
      method: "GET",
    }),
    editProfile: (payload: { FullName?: string; username?: string; email?: string }) =>
    request<{ data: any }>("/auth/edit", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteProfile: (id: number) =>
    request<void>(`/auth/delete/${id}`, {
      method: "DELETE",
    }),
};