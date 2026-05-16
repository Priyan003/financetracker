// app/(protected)/budgets/page.tsx
import { getBudgetsWithSpending } from "@/lib/actions/budgets"
import { getCategories } from "@/lib/actions/categories"
import { BudgetCard } from "@/components/budgets/budget-card"
import { BudgetForm } from "@/components/budgets/budget-form"

export default async function BudgetsPage() {
  const now = new Date()
  const month = now.getMonth() + 1
  const year = now.getFullYear()

  const [budgets, categories] = await Promise.all([
    getBudgetsWithSpending(month, year),
    getCategories(),
  ])

  const monthLabel = now.toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Budgets</h1>
          <p className="text-muted-foreground text-sm capitalize">{monthLabel}</p>
        </div>
        <BudgetForm categories={categories} month={month} year={year} />
      </div>

      {budgets.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card p-12 text-center">
          <p className="text-muted-foreground">
            Aucun budget pour ce mois. Définissez-en un pour commencer.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {budgets.map((budget) => (
            <BudgetCard key={budget.id} budget={budget} />
          ))}
        </div>
      )}
    </div>
  )
}
