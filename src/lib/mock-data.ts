import { Transaction } from "@/types";

export const CATEGORIES = {
  income: ["Salary", "Freelance", "Investments", "Gifts", "Other"],
  expense: ["Food", "Transport", "Housing", "Entertainment", "Shopping", "Health", "Education", "Other"],
};

export const mockTransactions: Transaction[] = [
  { id: "1", amount: 5200, type: "income", category: "Salary", description: "Monthly salary", date: "2026-02-01" },
  { id: "2", amount: 850, type: "income", category: "Freelance", description: "Design project", date: "2026-02-05" },
  { id: "3", amount: 120, type: "expense", category: "Food", description: "Grocery shopping", date: "2026-02-03" },
  { id: "4", amount: 60, type: "expense", category: "Transport", description: "Gas station", date: "2026-02-04" },
  { id: "5", amount: 1400, type: "expense", category: "Housing", description: "Rent payment", date: "2026-02-01" },
  { id: "6", amount: 45, type: "expense", category: "Entertainment", description: "Movie tickets", date: "2026-02-07" },
  { id: "7", amount: 200, type: "income", category: "Investments", description: "Dividend payout", date: "2026-02-10" },
  { id: "8", amount: 90, type: "expense", category: "Shopping", description: "New headphones", date: "2026-02-12" },
  { id: "9", amount: 35, type: "expense", category: "Health", description: "Pharmacy", date: "2026-02-14" },
  { id: "10", amount: 150, type: "expense", category: "Education", description: "Online course", date: "2026-02-15" },
];
