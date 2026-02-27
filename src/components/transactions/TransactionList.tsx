// src/components/transactions/TransactionList.tsx
import { useState, useEffect } from "react";
import { Transaction } from "@/types";
import { format } from "date-fns";
import { Pencil, Trash2, Plus, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TransactionForm } from "./TransactionForm";
import { categoryApi, Category } from "@/services/categoryApi";
import { transactionApi } from "@/services/transactionApi";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function TransactionList() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editTx, setEditTx] = useState<Transaction | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "income" | "expense">("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Pagination
  const [page, setPage] = useState(1);
  const limit = 10;
  const [totalPages, setTotalPages] = useState(1);

  // Date filters
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  useEffect(() => {
    fetchCategories();
    fetchTransactions(false, 1);
  }, []);

  const fetchTransactions = async (useFilters = false, pageNum = 1) => {
    setError(null);
    setMessage(null);

    const params: Record<string, string | number> = { page: pageNum, limit };

    if (useFilters) {
      if (filterType !== "all") params.type = filterType;
      if (filterCategory !== "all") params.category = filterCategory;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
    }

    try {
      const res: any = await transactionApi.getAll(params);
      console.log("TX RESPONSE:", res);

      if (!res?.success) {
        throw new Error(res?.message || "Failed to fetch transactions");
      }

      // ✅ support both shapes:
      // data: []
      // data: { transactions: [], pagination: {} }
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
    }
  };

  const fetchCategories = async () => {
    setLoadingCategories(true);
    try {
      const res: any = await categoryApi.getAll();
      console.log("CATEGORY RESPONSE:", res);

      if (!res?.success) throw new Error(res?.message || "Failed to fetch categories");

      const catData: Category[] = Array.isArray(res.data)
        ? res.data
        : res.data?.categories || [];

      setCategories(catData);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Error fetching categories");
      setCategories([]);
    } finally {
      setLoadingCategories(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    setMessage(null);
    try {
      const res = await transactionApi.delete(id);
      if (!res.success) throw new Error(res.message || "Delete failed");

      setMessage(res.message || "Transaction deleted successfully");
      setDeleteId(null);
      fetchTransactions(true, page);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Error deleting transaction");
    }
  };

  const filtered = transactions.filter(
    (tx) =>
      tx.description?.toLowerCase().includes(search.toLowerCase()) ||
      tx.category?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold">Transactions</h2>
          <p className="text-sm text-muted-foreground">{transactions.length} transactions</p>
        </div>
        <Button onClick={() => { setEditTx(undefined); setFormOpen(true); }} className="gap-2">
          <Plus className="h-4 w-4" /> Add Transaction
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex gap-2">
          {(["all", "income", "expense"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilterType(f)}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
                filterType === f
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-accent"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <Select value={filterCategory} onValueChange={setFilterCategory} disabled={loadingCategories}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.name}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />

        <Button onClick={() => fetchTransactions(true, 1)}>Filter</Button>
      </div>

      {message && <div className="rounded-md bg-green-100 p-2 text-green-800">{message}</div>}
      {error && <div className="rounded-md bg-red-100 p-2 text-red-800">{error}</div>}

      {filtered.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center">
          <p className="text-muted-foreground">No transactions found</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((tx) => (
            <div key={tx.id} className="flex justify-between rounded-xl border bg-card p-4">
              <div>
                <p className="font-medium">{tx.description || "No description"}</p>
                <p className="text-xs text-muted-foreground">
                  {tx.category?.name || "Uncategorized"} · {format(new Date(tx.date), "MMM d, yyyy")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span>{tx.type === "income" ? "+" : "-"}${tx.amount}</span>
                <Pencil className="h-4 w-4 cursor-pointer" onClick={() => { setEditTx(tx); setFormOpen(true); }} />
                <Trash2 className="h-4 w-4 cursor-pointer" onClick={() => setDeleteId(tx.id)} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="flex justify-center gap-4 py-4">
        <Button onClick={() => page > 1 && fetchTransactions(true, page - 1)} disabled={page <= 1}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span>Page {page} of {totalPages}</span>
        <Button onClick={() => page < totalPages && fetchTransactions(true, page + 1)} disabled={page >= totalPages}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <TransactionForm
        open={formOpen}
        onOpenChange={setFormOpen}
        initialData={editTx}
        onSubmit={async (data) => {
          try {
            const res = editTx
              ? await transactionApi.update(editTx.id, data)
              : await transactionApi.create(data);

            if (!res.success) throw new Error(res.message);
            fetchTransactions(true, page);
          } catch (err: any) {
            setError(err.message);
          }
        }}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Transaction</AlertDialogTitle>
            <AlertDialogDescription>Are you sure?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteId && handleDelete(deleteId)}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}