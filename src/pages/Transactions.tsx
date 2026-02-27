import { AppLayout } from "@/components/layout/AppLayout";
import { TransactionList } from "@/components/transactions/TransactionList";
import { useTransactions } from "@/hooks/useTransactions";

const Transactions = () => {
  const { transactions, addTransaction, updateTransaction, deleteTransaction } = useTransactions();

  return (
    <AppLayout>
      <TransactionList
        transactions={transactions}
        onAdd={addTransaction}
        onUpdate={updateTransaction}
        onDelete={deleteTransaction}
      />
    </AppLayout>
  );
};

export default Transactions;
