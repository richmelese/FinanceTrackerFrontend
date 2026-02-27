// src/pages/Dashboard.tsx
import { useEffect, useState } from "react";
import { dashboardApi } from "@/services/dashboard";
import { FinancialSummary } from "@/types";
import { CategoryBreakdown } from "@/components/dashboard/CategoryBreakdown";

export function Dashboard() {
  const [summary, setSummary] = useState<FinancialSummary>({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    byCategory: {},
    totalTransactions: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSummary = async () => {
      console.log("[Dashboard] Fetching summary...");
      try {
        const data = await dashboardApi.getSummary();
        console.log("[Dashboard] Summary fetched:", data);
        setSummary(data);
      } catch (err: any) {
        console.error("[Dashboard] Failed to fetch summary:", err);
        setError(err.message || "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, []);

  if (loading) return <p className="text-center mt-10">Loading dashboard...</p>;
  if (error)
    return <p className="text-center mt-10 text-red-600">Error: {error}</p>;

  return (
    <div className="space-y-6">
      <SummaryCards summary={summary} />
      <CategoryBreakdown summary={summary} />
    </div>
  );
}