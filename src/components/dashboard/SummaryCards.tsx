// src/components/dashboard/SummaryCards.tsx
import { FinancialSummary } from "@/types";
import { TrendingUp, TrendingDown, Wallet, ArrowUpDown } from "lucide-react";

interface SummaryCardsProps {
  summary: FinancialSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(val ?? 0);

  const cards = [
    {
      key: "balance" as const,
      label: "Balance",
      icon: Wallet,
      colorClass: summary.balance >= 0 ? "text-green-600" : "text-red-600",
      bgClass: "bg-primary/10",
      iconClass: "text-primary",
      getValue: (s: FinancialSummary) => s.balance,
    },
    {
      key: "income" as const,
      label: "Total Income",
      icon: TrendingUp,
      colorClass: "text-income",
      bgClass: "bg-income/10",
      iconClass: "text-income",
      getValue: (s: FinancialSummary) => s.totalIncome,
    },
    {
      key: "expenses" as const,
      label: "Total Expenses",
      icon: TrendingDown,
      colorClass: "text-expense",
      bgClass: "bg-expense/10",
      iconClass: "text-expense",
      getValue: (s: FinancialSummary) => s.totalExpense,
    },
    {
      key: "transactions" as const,
      label: "Transactions",
      icon: ArrowUpDown,
      colorClass: "text-foreground",
      bgClass: "bg-muted",
      iconClass: "text-muted-foreground",
      getValue: (s: FinancialSummary) => s.totalTransactions ?? 0,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, i) => (
        <div
          key={card.key}
          className="group rounded-xl border border-border bg-card p-5 shadow-card transition-all hover:shadow-card-hover animate-fade-in"
          style={{ animationDelay: `${i * 80}ms`, animationFillMode: "both" }}
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
            <div className={`rounded-lg p-2 ${card.bgClass}`}>
              <card.icon className={`h-4 w-4 ${card.iconClass}`} />
            </div>
          </div>
          <p className={`mt-2 font-heading text-2xl font-bold ${card.colorClass}`}>
            {card.key === "transactions"
              ? card.getValue(summary)
              : formatCurrency(card.getValue(summary))}
          </p>
        </div>
      ))}
    </div>
  );
}