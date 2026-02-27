// src/pages/Dashboard.tsx
import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { CategoryBreakdown } from "@/components/dashboard/CategoryBreakdown";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { dashboardApi } from "@/services/dashboard";
import { FinancialSummary } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { User } from "lucide-react";

export default function DashboardPage() {
  const { profile } = useAuth();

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
      try {
        const data = await dashboardApi.getSummary();
        setSummary(data);
      } catch (err: any) {
        setError(err.message || "Failed to fetch dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, []);

  if (loading) {
    return (
      <AppLayout>
        <p className="text-center mt-10">Loading dashboard...</p>
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout>
        <p className="text-center mt-10 text-red-600">{error}</p>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Profile Card */}
        {profile && (
          <Card>
            <CardContent className="flex items-center gap-4 py-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">
                  Welcome back, {profile.username}
                </p>
                {profile.email && (
                  <p className="text-sm text-muted-foreground">{profile.email}</p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        <div>
          <h1 className="font-heading text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Your financial overview</p>
        </div>

        {/* Summary Cards */}
        <SummaryCards summary={summary} />

        {/* Category Breakdown & Recent Transactions */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <CategoryBreakdown summary={summary} />
          <RecentTransactions transactions={[]} /> {/* You can add transactions once fetched */}
        </div>
      </div>
    </AppLayout>
  );
}