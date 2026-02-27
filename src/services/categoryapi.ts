// src/services/categoryApi.ts

const BASE_URL = import.meta.env.VITE_API_BASE_URL;
// --- Types ---
export interface Category {
  id: string;
  name: string;
  [key: string]: unknown;
}

export interface GetCategoriesResponse {
  data: Category[];
}

// --- Helper request function ---
async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem("auth_token");

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options?.headers as Record<string, string> || {}),
  };

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(error.message || "Request failed");
  }

  return res.json();
}

// --- API Functions ---
export const categoryApi = {
  // GET all categories
  getAll: () => request<GetCategoriesResponse>("/categories/getAll"),

  // CREATE category
  create: (data: { name: string }) =>
    request<Category>("/categories/create", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // UPDATE category
  update: (id: string, data: { name: string }) =>
    request<Category>(`/categories/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // DELETE category
  delete: (id: string) =>
    request<void>(`/categories/delete/${id}`, {
      method: "DELETE",
    }),
};