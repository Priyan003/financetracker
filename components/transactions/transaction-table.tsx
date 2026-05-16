// components/transactions/transaction-table.tsx
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { TransactionForm } from "@/components/transactions/transaction-form"
import { deleteTransaction } from "@/lib/actions/transactions"
import { formatCurrency } from "@/lib/utils"
import { Trash2, TrendingDown, TrendingUp } from "lucide-react"

type Category = { id: string; name: string; color: string }
type Transaction = {
  id: string
  amount: number
  type: string
  description: string
  date: Date
  categoryId: string | null
  category: Category | null
}

export function TransactionTable({
  transactions,
  categories,
}: {
  transactions: Transaction[]
  categories: Category[]
}) {
  const [search, setSearch] = useState("")

  const filtered = transactions.filter((t) =>
    t.description.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-4">
      <input
        type="text"
        placeholder="Rechercher une transaction..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-xs rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
      />

      <div className="rounded-xl border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Description
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Catégorie
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Date
              </th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                Montant
              </th>
              <th className="px-4 py-3 w-20"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-12 text-center text-muted-foreground"
                >
                  {search
                    ? "Aucune transaction trouvée"
                    : "Aucune transaction. Commencez par en ajouter une."}
                </td>
              </tr>
            ) : (
              filtered.map((t) => (
                <tr
                  key={t.id}
                  className="border-b last:border-0 hover:bg-muted/30 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {t.type === "expense" ? (
                        <TrendingDown className="h-4 w-4 text-destructive shrink-0" />
                      ) : (
                        <TrendingUp className="h-4 w-4 text-primary shrink-0" />
                      )}
                      <span className="truncate max-w-[200px]">
                        {t.description}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {t.category ? (
                      <span
                        className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
                        style={{
                          color: t.category.color,
                          backgroundColor: t.category.color + "22",
                        }}
                      >
                        {t.category.name}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(t.date).toLocaleDateString("fr-FR")}
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-medium ${
                      t.type === "expense" ? "text-destructive" : "text-primary"
                    }`}
                  >
                    {t.type === "expense" ? "−" : "+"}
                    {formatCurrency(t.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <TransactionForm transaction={t} categories={categories} />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          if (confirm("Supprimer cette transaction ?")) {
                            deleteTransaction(t.id)
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
