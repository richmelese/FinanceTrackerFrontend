import { FinancialSummary } from "@/types";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;
async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem("auth_token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options?.headers as Record<string, string> || {}),
  };

  const url = `${BASE_URL}${endpoint}`;
  console.log("[Dashboard Service] Fetching:", url);

  try {
    const res = await fetch(url, { ...options, headers });

    if (!res.ok) {
      let message = res.statusText;
      try {
        const errJson = await res.json();
        message = errJson?.message || message;
      } catch {}
      throw new Error(message);
    }

    const json = await res.json();
    console.log("[Dashboard Service] API response:", json);
    return json;
  } catch (err) {
    console.error("[Dashboard Service] Fetch error:", err);
    throw err;
  }
}

export const dashboardApi = {
  getSummary: async (): Promise<FinancialSummary> => {
    console.log("[Dashboard Service] getSummary called");
    try {
      const res = await request<any>("/transactions/summary");

      // Make sure data is always an object
      const data = res?.data ?? {};

      return {
        totalIncome: Number(data.totalIncome ?? 0),
        totalExpense: Number(data.totalExpense ?? 0),
        balance: Number(data.balance ?? 0),
        byCategory: data.byCategory ?? {},
        totalTransactions: Number(data.totalTransactions ?? 0),
      };
    } catch (err: any) {
      console.error("[Dashboard Service] Error fetching summary:", err);
      return {
        totalIncome: 0,
        totalExpense: 0,
        balance: 0,
        byCategory: {},
        totalTransactions: 0,
      };
    }
  },
};