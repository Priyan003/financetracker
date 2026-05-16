"use client"

// components/blocks/hero-section-9.tsx
import * as React from "react"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { LiquidButton } from "@/components/ui/liquid-glass-button"
import { Menu, X } from "lucide-react"

const menuItems = [
  { name: "Fonctionnalités", href: "#fonctionnalites" },
  { name: "Tarifs", href: "#tarifs" },
  { name: "À propos", href: "#a-propos" },
]

export const HeroSection = () => {
  const [menuState, setMenuState] = React.useState(false)
  return (
    <div>
      <header>
        <nav
          data-state={menuState && "active"}
          className="group fixed z-20 w-full border-b border-dashed bg-white backdrop-blur md:relative dark:bg-zinc-950/50 lg:dark:bg-transparent">
          <div className="m-auto max-w-5xl px-6">
            <div className="flex flex-wrap items-center justify-between gap-6 py-3 lg:gap-0 lg:py-4">
              <div className="flex w-full justify-between lg:w-auto">
                <Link href="/" aria-label="home" className="flex items-center space-x-2">
                  <Logo />
                </Link>
                <button
                  onClick={() => setMenuState(!menuState)}
                  aria-label={menuState ? "Close Menu" : "Open Menu"}
                  className="relative z-20 -m-2.5 -mr-4 block cursor-pointer p-2.5 lg:hidden">
                  <Menu className="group-data-[state=active]:rotate-180 group-data-[state=active]:scale-0 group-data-[state=active]:opacity-0 m-auto size-6 duration-200" />
                  <X className="group-data-[state=active]:rotate-0 group-data-[state=active]:scale-100 group-data-[state=active]:opacity-100 absolute inset-0 m-auto size-6 -rotate-180 scale-0 opacity-0 duration-200" />
                </button>
              </div>
              <div className="bg-background group-data-[state=active]:block lg:group-data-[state=active]:flex mb-6 hidden w-full flex-wrap items-center justify-end space-y-8 rounded-3xl border p-6 shadow-2xl shadow-zinc-300/20 md:flex-nowrap lg:m-0 lg:flex lg:w-fit lg:gap-6 lg:space-y-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:shadow-none dark:shadow-none dark:lg:bg-transparent">
                <div className="lg:pr-4">
                  <ul className="space-y-6 text-base lg:flex lg:gap-8 lg:space-y-0 lg:text-sm">
                    {menuItems.map((item, index) => (
                      <li key={index}>
                        <Link href={item.href} className="text-muted-foreground hover:text-accent-foreground block duration-150">
                          <span>{item.name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex w-full flex-col space-y-3 sm:flex-row sm:gap-3 sm:space-y-0 md:w-fit lg:border-l lg:pl-6">
                  <Button asChild variant="outline" size="sm">
                    <Link href="/login"><span>Connexion</span></Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link href="/register"><span>Commencer</span></Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </header>

      <main>
        <div aria-hidden className="z-[2] absolute inset-0 pointer-events-none isolate opacity-50 contain-strict hidden lg:block">
          <div className="w-[35rem] h-[80rem] -translate-y-87.5 absolute left-0 top-0 -rotate-45 rounded-full bg-[radial-gradient(68.54%_68.72%_at_55.02%_31.46%,hsla(0,0%,85%,.08)_0,hsla(0,0%,55%,.02)_50%,hsla(0,0%,45%,0)_80%)]" />
          <div className="h-[80rem] absolute left-0 top-0 w-56 -rotate-45 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,hsla(0,0%,85%,.06)_0,hsla(0,0%,45%,.02)_80%,transparent_100%)] [translate:5%_-50%]" />
        </div>

        <section className="overflow-hidden bg-white dark:bg-transparent">
          <div className="relative mx-auto max-w-5xl px-6 py-28 lg:py-24">
            <div className="relative z-10 mx-auto max-w-2xl text-center">
              <h1 className="text-balance text-4xl font-semibold md:text-5xl lg:text-6xl">
                Gérez vos finances avec clarté
              </h1>
              <p className="mx-auto my-8 max-w-2xl text-xl text-muted-foreground">
                Suivez vos dépenses, définissez des budgets et visualisez vos habitudes financières — tout au même endroit.
              </p>
              <LiquidButton asChild size="xl">
                <Link href="/register">
                  Commencer gratuitement
                </Link>
              </LiquidButton>
            </div>
          </div>
        </section>

        {/* Fonctionnalités */}
        <section id="fonctionnalites" className="bg-background relative z-10 py-16 scroll-mt-20">
          <div className="m-auto max-w-5xl px-6">
            <h2 className="text-center text-lg font-medium">Tout ce dont vous avez besoin pour vos finances</h2>
            <div className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-3">
              {[
                { title: "Transactions", desc: "Enregistrez dépenses et revenus en quelques secondes" },
                { title: "Catégories", desc: "Organisez avec des catégories personnalisées et colorées" },
                { title: "Budgets", desc: "Fixez des limites mensuelles et suivez votre progression" },
              ].map((f) => (
                <div key={f.title} className="rounded-xl border bg-card p-6">
                  <h3 className="font-semibold mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Tarifs */}
        <section id="tarifs" className="py-16 scroll-mt-20">
          <div className="m-auto max-w-5xl px-6">
            <h2 className="text-center text-lg font-medium mb-4">Tarifs</h2>
            <p className="text-center text-muted-foreground mb-12">Simple et transparent — un seul plan pour tout.</p>
            <div className="mx-auto max-w-sm">
              <div className="rounded-xl border bg-card p-8 text-center space-y-4">
                <p className="text-4xl font-bold">Gratuit</p>
                <p className="text-muted-foreground">Pour toujours</p>
                <ul className="space-y-2 text-sm text-left mt-6">
                  {[
                    "Transactions illimitées",
                    "Catégories personnalisées",
                    "Budgets mensuels",
                    "Graphiques et statistiques",
                    "Thème clair / sombre",
                  ].map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                      {feat}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex justify-center">
                  <LiquidButton asChild size="xl">
                    <Link href="/register">Commencer gratuitement</Link>
                  </LiquidButton>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* À propos */}
        <section id="a-propos" className="bg-background py-16 scroll-mt-20">
          <div className="m-auto max-w-5xl px-6 text-center space-y-4">
            <h2 className="text-lg font-medium">À propos</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Finance Tracker est une application open-source de gestion de finances personnelles.
              Construite avec Next.js, Prisma et SQLite — légère, rapide et privée.
              Vos données restent sur votre serveur.
            </p>
            <LiquidButton asChild size="lg">
              <Link href="/register">Créer un compte</Link>
            </LiquidButton>
          </div>
        </section>
      </main>
    </div>
  )
}

export const Logo = ({ className }: { className?: string }) => {
  return (
    <svg viewBox="0 0 78 18" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("h-5 w-auto", className)}>
      <path d="M3 0H5V18H3V0ZM13 0H15V18H13V0ZM18 3V5H0V3H18ZM0 15V13H18V15H0Z" fill="url(#logo-gradient)" />
      <path d="M27.06 7.054V12.239C27.06 12.5903 27.1393 12.8453 27.298 13.004C27.468 13.1513 27.7513 13.225 28.148 13.225H29.338V14.84H27.808C26.9353 14.84 26.2667 14.636 25.802 14.228C25.3373 13.82 25.105 13.157 25.105 12.239V7.054H24V5.473H25.105V3.144H27.06V5.473H29.338V7.054H27.06Z" fill="currentColor" />
      <defs>
        <linearGradient id="logo-gradient" x1="10" y1="0" x2="10" y2="20" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9b99fe" />
          <stop offset="1" stopColor="#2bc8b7" />
        </linearGradient>
      </defs>
    </svg>
  )
}
