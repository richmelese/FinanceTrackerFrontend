import { useEffect, useState } from "react";
import { Transaction, transactionApi } from "@/services/transactionApi";
import { format } from "date-fns";

export function RecentTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await transactionApi.getAll();

        console.log("TRANSACTIONS API RAW RESPONSE:", res);

        // ✅ Handle both API shapes safely
        const txArray: Transaction[] = Array.isArray(res?.data)
          ? res.data
          : res?.data?.transactions || [];

        // sort newest first (optional but recommended)
        const sorted = [...txArray].sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );

        // keep only 5 most recent
        setTransactions(sorted.slice(0, 5));
      } catch (err: any) {
        console.error(err);
        setError(err.message || "Failed to fetch transactions");
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  if (loading) {
    return (
      <div
        className="rounded-xl border border-border bg-card p-6 shadow-card animate-fade-in"
        style={{ animationDelay: "400ms", animationFillMode: "both" }}
      >
        <h3 className="font-heading text-lg font-semibold">
          Recent Transactions
        </h3>
        <p className="mt-4 text-sm text-muted-foreground">
          Loading transactions...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="rounded-xl border border-border bg-card p-6 shadow-card animate-fade-in"
        style={{ animationDelay: "400ms", animationFillMode: "both" }}
      >
        <h3 className="font-heading text-lg font-semibold">
          Recent Transactions
        </h3>
        <p className="mt-4 text-sm text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl border border-border bg-card p-6 shadow-card animate-fade-in"
      style={{ animationDelay: "400ms", animationFillMode: "both" }}
    >
      <h3 className="font-heading text-lg font-semibold">
        Recent Transactions
      </h3>

      {transactions.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          No transactions yet
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between rounded-lg p-3 transition-colors hover:bg-muted/50"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold ${
                    tx.type === "income"
                      ? "bg-income/10 text-income"
                      : "bg-expense/10 text-expense"
                  }`}
                >
                  {tx.type === "income" ? "+" : "−"}
                </div>

                <div>
                  <p className="text-sm font-medium">
                    {tx.description || tx.type}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {tx.category?.name || "Uncategorized"} ·{" "}
                    {format(new Date(tx.date), "MMM d")}
                  </p>
                </div>
              </div>

              <span
                className={`font-heading text-sm font-semibold ${
                  tx.type === "income" ? "text-income" : "text-expense"
                }`}
              >
                {tx.type === "income" ? "+" : "−"}$
                {tx.amount.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}