// components/dashboard/recent-transactions.tsx
import Link from "next/link"
import { TrendingDown, TrendingUp } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

type Transaction = {
  id: string
  amount: number
  type: string
  description: string
  date: Date
  category: { name: string; color: string } | null
}

export function RecentTransactions({ transactions }: { transactions: Transaction[] }) {
  return (
    <div className="rounded-xl border bg-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Dernières transactions</h2>
        <Link
          href="/transactions"
          className="text-sm text-primary hover:underline">
          Voir tout →
        </Link>
      </div>
      <div className="space-y-1">
        {transactions.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-6">
            Aucune transaction récente
          </p>
        ) : (
          transactions.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-3 py-2.5 border-b last:border-0">
              <div
                className={`rounded-lg p-1.5 shrink-0 ${
                  t.type === "expense" ? "bg-destructive/10" : "bg-primary/10"
                }`}>
                {t.type === "expense" ? (
                  <TrendingDown className="h-4 w-4 text-destructive" />
                ) : (
                  <TrendingUp className="h-4 w-4 text-primary" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{t.description}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(t.date).toLocaleDateString("fr-FR")}
                </p>
              </div>
              {t.category && (
                <span
                  className="text-xs rounded-full px-2 py-0.5 shrink-0"
                  style={{
                    color: t.category.color,
                    backgroundColor: t.category.color + "22",
                  }}>
                  {t.category.name}
                </span>
              )}
              <span
                className={`text-sm font-medium shrink-0 ${
                  t.type === "expense" ? "text-destructive" : "text-primary"
                }`}>
                {t.type === "expense" ? "−" : "+"}
                {formatCurrency(t.amount)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
