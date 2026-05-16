// app/(public)/login/page.tsx
import Link from "next/link"
import { loginUser } from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Logo } from "@/components/blocks/hero-section-9"

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2">
          <Logo />
          <h1 className="text-2xl font-semibold mt-4">Connexion</h1>
          <p className="text-muted-foreground text-sm text-center">Entrez vos identifiants pour accéder à votre tableau de bord</p>
        </div>

        <form action={loginUser as (formData: FormData) => void} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" placeholder="vous@exemple.com" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Mot de passe</Label>
            <Input id="password" name="password" type="password" placeholder="••••••••" required />
          </div>
          <Button type="submit" className="w-full">Se connecter</Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Pas encore de compte ?{" "}
          <Link href="/register" className="text-primary hover:underline font-medium">Créer un compte</Link>
        </p>
      </div>
    </div>
  )
}
