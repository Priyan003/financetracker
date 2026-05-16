// lib/actions/categories.ts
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

export async function getCategories() {
  const userId = await getUserId()
  return prisma.category.findMany({ where: { userId }, orderBy: { name: "asc" } })
}

export async function createCategory(data: { name: string; icon: string; color: string }) {
  const userId = await getUserId()
  await prisma.category.create({ data: { ...data, userId } })
  revalidatePath("/categories")
}

export async function updateCategory(id: string, data: { name: string; icon: string; color: string }) {
  const userId = await getUserId()
  await prisma.category.updateMany({ where: { id, userId }, data })
  revalidatePath("/categories")
}

export async function deleteCategory(id: string) {
  const userId = await getUserId()
  await prisma.category.deleteMany({ where: { id, userId } })
  revalidatePath("/categories")
}
