// lib/actions/transactions.ts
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

export async function getTransactions() {
  const userId = await getUserId()
  return prisma.transaction.findMany({
    where: { userId },
    include: { category: true },
    orderBy: { date: "desc" },
  })
}

async function resolvedCategoryId(categoryId: string | undefined, userId: string) {
  if (!categoryId) return null
  const cat = await prisma.category.findFirst({ where: { id: categoryId, userId }, select: { id: true } })
  return cat?.id ?? null
}

export async function createTransaction(data: {
  amount: number
  type: "income" | "expense"
  description: string
  date: string
  categoryId?: string
}) {
  const userId = await getUserId()
  await prisma.transaction.create({
    data: {
      amount: data.amount,
      type: data.type,
      description: data.description,
      date: new Date(data.date),
      userId,
      categoryId: await resolvedCategoryId(data.categoryId, userId),
    },
  })
  revalidatePath("/transactions")
  revalidatePath("/dashboard")
}

export async function updateTransaction(
  id: string,
  data: { amount: number; type: "income" | "expense"; description: string; date: string; categoryId?: string }
) {
  const userId = await getUserId()
  await prisma.transaction.updateMany({
    where: { id, userId },
    data: {
      amount: data.amount,
      type: data.type,
      description: data.description,
      date: new Date(data.date),
      categoryId: await resolvedCategoryId(data.categoryId, userId),
    },
  })
  revalidatePath("/transactions")
  revalidatePath("/dashboard")
}

export async function deleteTransaction(id: string) {
  const userId = await getUserId()
  await prisma.transaction.deleteMany({ where: { id, userId } })
  revalidatePath("/transactions")
  revalidatePath("/dashboard")
}
