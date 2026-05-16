// components/budgets/budget-card.tsx
"use client"

import { Button } from "@/components/ui/button"
import { Trash2, Tag } from "lucide-react"
import * as Icons from "lucide-react"
import { deleteBudget } from "@/lib/actions/budgets"
import { formatCurrency } from "@/lib/utils"

type BudgetWithSpending = {
  id: string
  limit: number
  spent: number
  category: { id: string; name: string; icon: string; color: string }
}

export function BudgetCard({ budget }: { budget: BudgetWithSpending }) {
  const percentage = Math.min(Math.round((budget.spent / budget.limit) * 100), 100)
  const isOver = budget.spent > budget.limit
  const Icon = (Icons as unknown as Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>>)[budget.category.icon] ?? Tag

  return (
    <div className="rounded-xl border bg-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="h-9 w-9 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: budget.category.color + "22" }}>
            <Icon className="h-4 w-4" style={{ color: budget.category.color }} />
          </div>
          <span className="font-medium">{budget.category.name}</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            if (confirm("Supprimer ce budget ?")) {
              deleteBudget(budget.id)
            }
          }}>
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className={isOver ? "text-destructive font-medium" : "text-muted-foreground"}>
            {formatCurrency(budget.spent)} dépensés
          </span>
          <span className="text-muted-foreground">sur {formatCurrency(budget.limit)}</span>
        </div>

        {/* Progress bar — styled manually to work regardless of Progress component API */}
        <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${percentage}%`,
              backgroundColor: isOver ? "var(--destructive)" : "var(--primary)",
            }}
          />
        </div>

        <p className="text-xs text-right text-muted-foreground">
          {isOver
            ? `Dépassement de ${formatCurrency(budget.spent - budget.limit)}`
            : `${formatCurrency(budget.limit - budget.spent)} restants (${100 - percentage}%)`}
        </p>
      </div>
    </div>
  )
}
