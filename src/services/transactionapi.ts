import { FinancialSummary } from "@/types";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;
export interface Transaction {
  id: string;
  amount: number;
  type: "income" | "expense";
  description: string | null;
  date: string;
  categoryId: number | null;
  category: { id: number; name: string } | null;
}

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



export const transactionApi = {
  // Get all transactions
    getAll: async (params?: { type?: string; category?: string; page?: number; limit?: number; startDate?: string; endDate?: string }) => {
    const query = params
      ? "?" + Object.entries(params)
          .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
          .join("&")
      : "";

    const res = await request<any>(`/transactions/getAll${query}`);

    // ✅ Return both data and pagination
    return {
      success: res.success ?? true,
      message: res.message ?? "",
      data: res.data?.data ?? [],
      pagination: res.data?.pagination ?? { totalItems: 0, page: 1, limit: 10, totalPages: 1 },
    };
  },

  getbymonth: async (params?: { type?: string; category?: string; page?: number; limit?: number; startDate?: string; endDate?: string }) => {
    const query = params
      ? "?" + Object.entries(params)
          .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
          .join("&")
      : "";

    const res = await request<any>(`/transactions/month${query}`);

    // ✅ Return both data and pagination
    return {
      success: res.success ?? true,
      message: res.message ?? "",
      data: res.data?.data ?? [],
      pagination: res.data?.pagination ?? { totalItems: 0, page: 1, limit: 10, totalPages: 1 },
    };
  },


  
  // Create a transaction
    create: async (payload: Partial<Transaction>): Promise<{
    success: boolean;
    message: string;
    data?: Transaction;
  }> => {
    try {
      const res = await request<{
        status: number;
        message: string;
        success: boolean;
        data: Transaction;
      }>("/transactions/create", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      // Ensure we always return success, message, and data
      return {
        success: res?.success ?? false,
        message: res?.message ?? "No message from server",
        data: res?.data,
      };
    } catch (err: any) {
      console.error("Failed to create transaction", err);
      return {
        success: false,
        message: err?.message || "Something went wrong",
      };
    }
  },

  // Update a transaction
  update: (id: string, payload: Partial<Transaction>) =>
    request(`/transactions/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  // Delete a transaction
  delete: (id: string) =>
    request(`/transactions/delete/${id}`, { method: "DELETE" }),
};