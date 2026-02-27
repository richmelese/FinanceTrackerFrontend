import { AppLayout } from "@/components/layout/AppLayout";
import { TransactionFilterByDate } from "@/components/transactions/TransactionFilterByDate";
const Transactionmonthfilter = () => {
  return (
    <AppLayout>
      <TransactionFilterByDate />
    </AppLayout>
  );
};

export default Transactionmonthfilter;