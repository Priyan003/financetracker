// lib/actions/auth.ts
"use server"

import { prisma } from "@/lib/prisma"
import { signIn, signOut } from "@/lib/auth"
import bcrypt from "bcryptjs"
import { isRedirectError } from "next/dist/client/components/redirect-error"

export async function signOutAction() {
  await signOut({ redirectTo: "/" })
}

export async function registerUser(formData: FormData) {
  const name = formData.get("name") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  if (!email || !password) return { error: "Champs requis manquants" }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return { error: "Cet email est déjà utilisé" }

  const hashed = await bcrypt.hash(password, 12)
  const newUser = await prisma.user.create({ data: { name: name || null, email, password: hashed } })

  await prisma.category.createMany({
    data: [
      { name: "Alimentation", icon: "ShoppingCart", color: "#10b981", userId: newUser.id },
      { name: "Transport",    icon: "Car",          color: "#3b82f6", userId: newUser.id },
      { name: "Logement",    icon: "Home",          color: "#f59e0b", userId: newUser.id },
      { name: "Salaire",     icon: "Briefcase",     color: "#9b99fe", userId: newUser.id },
      { name: "Loisirs",     icon: "Gamepad2",      color: "#8b5cf6", userId: newUser.id },
      { name: "Santé",       icon: "Heart",         color: "#ef4444", userId: newUser.id },
      { name: "Restaurants", icon: "Utensils",      color: "#2bc8b7", userId: newUser.id },
    ],
  })

  try {
    await signIn("credentials", { email, password, redirectTo: "/dashboard" })
  } catch (error) {
    if (isRedirectError(error)) throw error
    return { error: "Erreur lors de la connexion après inscription" }
  }
}

export async function loginUser(formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  try {
    await signIn("credentials", { email, password, redirectTo: "/dashboard" })
  } catch (error) {
    if (isRedirectError(error)) throw error
    return { error: "Email ou mot de passe incorrect" }
  }
}
