"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, ArrowLeftRight, Tag, Wallet, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"
import { Logo } from "@/components/blocks/hero-section-9"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { Button } from "@/components/ui/button"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/categories", label: "Catégories", icon: Tag },
  { href: "/budgets", label: "Budgets", icon: Wallet },
]

export function Sidebar({ userName }: { userName: string | null | undefined }) {
  const pathname = usePathname()

  async function handleSignOut() {
    const { signOut } = await import("next-auth/react")
    signOut({ callbackUrl: "/login" })
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r bg-card">
      <div className="flex h-16 items-center px-6 border-b">
        <Logo />
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname === href
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}>
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="border-t px-3 py-4 space-y-2">
        <div className="flex items-center justify-between px-3">
          <span className="text-sm text-muted-foreground truncate max-w-[120px]">{userName ?? "Utilisateur"}</span>
          <ThemeToggle />
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-3 text-muted-foreground"
          onClick={handleSignOut}>
          <LogOut className="h-4 w-4" />
          Déconnexion
        </Button>
      </div>
    </aside>
  )
}
