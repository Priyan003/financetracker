// app/(protected)/transactions/page.tsx
import { getTransactions } from "@/lib/actions/transactions"
import { getCategories } from "@/lib/actions/categories"
import { TransactionTable } from "@/components/transactions/transaction-table"
import { TransactionForm } from "@/components/transactions/transaction-form"

export default async function TransactionsPage() {
  const [transactions, categories] = await Promise.all([
    getTransactions(),
    getCategories(),
  ])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Transactions</h1>
          <p className="text-muted-foreground text-sm">
            {transactions.length} transaction
            {transactions.length !== 1 ? "s" : ""} au total
          </p>
        </div>
        <TransactionForm categories={categories} />
      </div>
      <TransactionTable transactions={transactions} categories={categories} />
    </div>
  )
}
