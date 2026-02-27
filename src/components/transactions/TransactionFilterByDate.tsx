import { useState, useEffect } from "react";
import { Transaction } from "@/types";
import { format } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { transactionApi } from "@/services/transactionApi";

export function TransactionFilterByDate() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [month, setMonth] = useState<string>(format(new Date(), "MM")); // default current month
  const [year, setYear] = useState<string>(format(new Date(), "yyyy")); // default current year
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pagination
  const [page, setPage] = useState(1);
  const limit = 10;
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchTransactions(page);
  }, [page, month, year]);

  const fetchTransactions = async (pageNum = 1) => {
    setLoading(true);
    setError(null);

    try {
      const params = { page: pageNum, limit, month, year };
      const res: any = await transactionApi.getbymonth(params);

      if (!res.success) throw new Error(res.message || "Failed to fetch transactions");

      const txData: Transaction[] = Array.isArray(res.data)
        ? res.data
        : res.data?.transactions || [];

      const pagination = res.data?.pagination || res.pagination;

      setTransactions(txData);
      setPage(pagination?.currentPage || pagination?.page || 1);
      setTotalPages(pagination?.totalPages || 1);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Error fetching transactions");
      setTransactions([]);
      setPage(1);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  // Arrays for month and year options
  const months = Array.from({ length: 12 }, (_, i) => ({
    label: format(new Date(0, i), "MMMM"),
    value: String(i + 1).padStart(2, "0"),
  }));

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => String(currentYear - i)); // last 5 years

  return (
    <div className="space-y-4 p-4">
      <h2 className="font-heading text-2xl font-bold">Filter Transactions by Month & Year</h2>

      {/* Filter selectors */}
      <div className="flex gap-4 flex-wrap items-end">
        <Select value={month} onValueChange={setMonth}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Select Month" />
          </SelectTrigger>
          <SelectContent>
            {months.map((m) => (
              <SelectItem key={m.value} value={m.value}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={year} onValueChange={setYear}>
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="Select Year" />
          </SelectTrigger>
          <SelectContent>
            {years.map((y) => (
              <SelectItem key={y} value={y}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button onClick={() => fetchTransactions(1)}>Filter</Button>
      </div>

      {/* Error */}
      {error && <div className="rounded-md bg-red-100 p-2 text-red-800">{error}</div>}

      {/* Transactions list */}
      {loading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : transactions.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center">
          <p className="text-muted-foreground">No transactions found</p>
        </div>
      ) : (
        <div className="space-y-2">
          {transactions.map((tx) => (
            <div key={tx.id} className="flex justify-between rounded-xl border bg-card p-4">
              <div>
                <p className="font-medium">{tx.description || "No description"}</p>
                <p className="text-xs text-muted-foreground">
                  {tx.category?.name || "Uncategorized"} · {format(new Date(tx.date), "MMM d, yyyy")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span>{tx.type === "income" ? "+" : "-"}${tx.amount}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="flex justify-center gap-4 py-4">
        <Button onClick={() => page > 1 && setPage(page - 1)} disabled={page <= 1}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span>Page {page} of {totalPages}</span>
        <Button onClick={() => page < totalPages && setPage(page + 1)} disabled={page >= totalPages}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}