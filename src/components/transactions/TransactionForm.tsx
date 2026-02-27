import { Transaction, TransactionType } from "@/types";
import { useState, useEffect } from "react";
import { categoryApi, Category } from "@/services/categoryapi";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TransactionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: Omit<Transaction, "id"> & { categoryId: number }) => void;
  initialData?: Transaction;
}

export function TransactionForm({
  open,
  onOpenChange,
  onSubmit,
  initialData,
}: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>(initialData?.type ?? "expense");
  const [amount, setAmount] = useState(initialData?.amount?.toString() ?? "");
  const [categoryId, setCategoryId] = useState<string>(
    initialData?.categoryId?.toString() ?? ""
  );
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [date, setDate] = useState(
    initialData?.date ?? new Date().toISOString().split("T")[0]
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  // 🔁 Reset form when editing changes
  useEffect(() => {
    if (initialData) {
      setType(initialData.type);
      setAmount(initialData.amount.toString());
      setCategoryId(initialData.categoryId?.toString() ?? "");
      setDescription(initialData.description ?? "");
      setDate(initialData.date ?? new Date().toISOString().split("T")[0]);
    }
  }, [initialData]);

  // ✅ Fetch categories safely
  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res: any = await categoryApi.getAll();
      console.log("CATEGORY API:", res);

      if (!res?.success) throw new Error(res?.message || "Failed to load categories");

      // support:
      // data: []
      // data: { categories: [] }
      const catData: Category[] = Array.isArray(res.data)
        ? res.data
        : res.data?.categories || [];

      setCategories(catData);

      // reset if selected category no longer exists
      if (!catData.some((c) => c.id.toString() === categoryId)) {
        setCategoryId("");
      }

    } catch (err) {
      console.error("Failed to fetch categories", err);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch when dialog opens
  useEffect(() => {
    if (open) fetchCategories();
  }, [open]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0)
      e.amount = "Enter a valid amount";
    if (!categoryId) e.categoryId = "Select a category";
    if (!description.trim()) e.description = "Enter a description";
    if (!date) e.date = "Select a date";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      amount: Number(amount),
      type,
      categoryId: Number(categoryId),
      description: description.trim(),
      date,
    });

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {initialData ? "Edit Transaction" : "Add Transaction"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Type */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant={type === "income" ? "default" : "outline"}
              onClick={() => {
                setType("income");
                setCategoryId("");
              }}
            >
              Income
            </Button>
            <Button
              type="button"
              variant={type === "expense" ? "default" : "outline"}
              onClick={() => {
                setType("expense");
                setCategoryId("");
              }}
            >
              Expense
            </Button>
          </div>

          {/* Amount */}
          <div>
            <Label>Amount</Label>
            <Input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              type="number"
            />
            {errors.amount && (
              <p className="text-red-500 text-xs mt-1">{errors.amount}</p>
            )}
          </div>

          {/* Category */}
          <div>
            <Label>Category</Label>
            <Select
              value={categoryId}
              onValueChange={setCategoryId}
              disabled={loading || categories.length === 0}
            >
              <SelectTrigger className="w-full">
                <SelectValue
                  placeholder={
                    loading
                      ? "Loading categories..."
                      : categories.length === 0
                      ? "No categories available"
                      : "Select category"
                  }
                />
              </SelectTrigger>

              <SelectContent className="max-h-60 overflow-y-auto">
                {loading && (
                  <SelectItem value="loading" disabled>
                    Loading...
                  </SelectItem>
                )}

                {!loading && categories.length === 0 && (
                  <SelectItem value="empty" disabled>
                    No categories found
                  </SelectItem>
                )}

                {!loading &&
                  categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id.toString()}>
                      {cat.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>

            {errors.categoryId && (
              <p className="text-red-500 text-xs mt-1">
                {errors.categoryId}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <Label>Description</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            {errors.description && (
              <p className="text-red-500 text-xs mt-1">
                {errors.description}
              </p>
            )}
          </div>

          {/* Date */}
          <div>
            <Label>Date</Label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            {errors.date && (
              <p className="text-red-500 text-xs mt-1">{errors.date}</p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {initialData ? "Update" : "Add"} Transaction
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}