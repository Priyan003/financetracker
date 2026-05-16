// lib/actions/auth.ts
"use server"

import { prisma } from "@/lib/prisma"
import { signIn, signOut } from "@/lib/auth"
import bcrypt from "bcryptjs"
import { isRedirectError } from "next/dist/client/components/redirect-error"

export async function signOutAction() {
  await signOut({ redirectTo: "/login" })
}

export async function registerUser(formData: FormData) {
  const name = formData.get("name") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  if (!email || !password) return { error: "Champs requis manquants" }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return { error: "Cet email est déjà utilisé" }

  const hashed = await bcrypt.hash(password, 12)
  await prisma.user.create({ data: { name: name || null, email, password: hashed } })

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
