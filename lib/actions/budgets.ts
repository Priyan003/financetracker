// lib/actions/budgets.ts
"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

async function getUserId() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")
  return session.user.id
}

export async function getBudgetsWithSpending(month: number, year: number) {
  const userId = await getUserId()

  const budgets = await prisma.budget.findMany({
    where: { userId, month, year },
    include: { category: true },
  })

  const result = await Promise.all(
    budgets.map(async (budget) => {
      const spending = await prisma.transaction.aggregate({
        where: {
          userId,
          categoryId: budget.categoryId,
          type: "expense",
          date: {
            gte: new Date(year, month - 1, 1),
            lt: new Date(year, month, 1),
          },
        },
        _sum: { amount: true },
      })
      return { ...budget, spent: spending._sum.amount ?? 0 }
    })
  )

  return result
}

export async function upsertBudget(data: {
  categoryId: string
  limit: number
  month: number
  year: number
}) {
  const userId = await getUserId()
  const cat = await prisma.category.findFirst({ where: { id: data.categoryId, userId }, select: { id: true } })
  if (!cat) return { error: "Catégorie introuvable" }
  await prisma.budget.upsert({
    where: {
      userId_categoryId_month_year: {
        userId,
        categoryId: data.categoryId,
        month: data.month,
        year: data.year,
      },
    },
    create: { ...data, userId },
    update: { limit: data.limit },
  })
  revalidatePath("/budgets")
}

export async function deleteBudget(id: string) {
  const userId = await getUserId()
  await prisma.budget.deleteMany({ where: { id, userId } })
  revalidatePath("/budgets")
}
