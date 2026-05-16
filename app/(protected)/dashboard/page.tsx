// app/(protected)/dashboard/page.tsx
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { KpiCard } from "@/components/dashboard/kpi-card"
import { MonthlyChart } from "@/components/dashboard/monthly-chart"
import { RecentTransactions } from "@/components/dashboard/recent-transactions"
import { Wallet, TrendingUp, TrendingDown } from "lucide-react"

const MONTH_NAMES = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"]

async function getDashboardData(userId: string) {
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)

  const [incomeAgg, expenseAgg, recentTransactions] = await Promise.all([
    prisma.transaction.aggregate({
      where: { userId, type: "income", date: { gte: startOfMonth, lte: endOfMonth } },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: { userId, type: "expense", date: { gte: startOfMonth, lte: endOfMonth } },
      _sum: { amount: true },
    }),
    prisma.transaction.findMany({
      where: { userId },
      include: { category: true },
      orderBy: { date: "desc" },
      take: 5,
    }),
  ])

  const income = incomeAgg._sum.amount ?? 0
  const expenses = expenseAgg._sum.amount ?? 0

  // 6 derniers mois pour le graphique
  const chartData = await Promise.all(
    Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)
      return { m: d.getMonth(), y: d.getFullYear(), label: MONTH_NAMES[d.getMonth()] }
    }).map(async ({ m, y, label }) => {
      const start = new Date(y, m, 1)
      const end = new Date(y, m + 1, 0, 23, 59, 59)
      const [inc, exp] = await Promise.all([
        prisma.transaction.aggregate({
          where: { userId, type: "income", date: { gte: start, lte: end } },
          _sum: { amount: true },
        }),
        prisma.transaction.aggregate({
          where: { userId, type: "expense", date: { gte: start, lte: end } },
          _sum: { amount: true },
        }),
      ])
      return {
        month: label,
        depenses: exp._sum.amount ?? 0,
        revenus: inc._sum.amount ?? 0,
      }
    })
  )

  return { income, expenses, balance: income - expenses, recentTransactions, chartData }
}

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  const { income, expenses, balance, recentTransactions, chartData } =
    await getDashboardData(session.user.id)

  const monthLabel = new Date().toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground text-sm capitalize">{monthLabel}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Revenus du mois" amount={income} icon={TrendingUp} variant="income" />
        <KpiCard label="Dépenses du mois" amount={expenses} icon={TrendingDown} variant="expense" />
        <KpiCard label="Solde" amount={balance} icon={Wallet} variant="default" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <MonthlyChart data={chartData} />
        <RecentTransactions transactions={recentTransactions} />
      </div>
    </div>
  )
}
