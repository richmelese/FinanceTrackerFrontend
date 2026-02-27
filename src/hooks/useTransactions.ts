// src/hooks/useTransactions.ts
import { useState, useEffect, useCallback, useMemo } from "react";
import { transactionApi, Transaction, CreateTransactionPayload, UpdateTransactionPayload } from "@/services/transactionApi";

export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  byCategory: Record<string, { income: number; expense: number }>;
}

export const useTransactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(async (category?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await transactionApi.getAll(category);
      setTransactions(res.transactions || []);
    } catch (err: any) {
      setError(err.message || "Failed to fetch transactions");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  const addTransaction = useCallback(async (tx: CreateTransactionPayload) => {
    const res = await transactionApi.create(tx);
    if (res.transaction) setTransactions(prev => [res.transaction!, ...prev]);
    return res;
  }, []);

  const updateTransaction = useCallback(async (id: string, data: UpdateTransactionPayload) => {
    const res = await transactionApi.update(id, data);
    if (res.transaction) setTransactions(prev => prev.map(tx => (tx.id === id ? res.transaction! : tx)));
  }, []);

  const deleteTransaction = useCallback(async (id: string) => {
    await transactionApi.delete(id);
    setTransactions(prev => prev.filter(tx => tx.id !== id));
  }, []);

  const summary: FinancialSummary = useMemo(() => {
    const totalIncome = transactions.filter(t => t.type === "income").reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = transactions.filter(t => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);
    const byCategory: Record<string, { income: number; expense: number }> = {};
    transactions.forEach(t => {
      if (!byCategory[t.category]) byCategory[t.category] = { income: 0, expense: 0 };
      if (t.type === "income") byCategory[t.category].income += t.amount;
      else byCategory[t.category].expense += t.amount;
    });
    return { totalIncome, totalExpenses, balance: totalIncome - totalExpenses, byCategory };
  }, [transactions]);

  return { transactions, summary, loading, error, fetchTransactions, addTransaction, updateTransaction, deleteTransaction };
};