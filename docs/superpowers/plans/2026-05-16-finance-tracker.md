# Finance Tracker — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construire une application Next.js 14 de suivi des dépenses personnelles avec authentification multi-utilisateurs, sidebar fixe, et thème violet/turquoise clair/sombre.

**Architecture:** App Router Next.js avec route groups `(public)` / `(protected)`, Server Actions pour toutes les mutations, NextAuth v5 JWT pour l'auth, Prisma + SQLite comme base de données locale.

**Tech Stack:** Next.js 14 · TypeScript · Prisma + SQLite · NextAuth.js v5 · shadcn/ui · Tailwind CSS · Recharts · next-themes · lucide-react · bcryptjs · Vitest

---

## Fichiers à créer / modifier

```
Finance/
├── .env.local
├── next.config.ts
├── tailwind.config.ts
├── vitest.config.ts
├── types/
│   └── next-auth.d.ts
├── prisma/
│   └── schema.prisma
├── lib/
│   ├── prisma.ts
│   ├── auth.ts
│   ├── utils.ts
│   └── actions/
│       ├── auth.ts
│       ├── categories.ts
│       ├── transactions.ts
│       └── budgets.ts
├── tests/
│   └── utils.test.ts
├── middleware.ts
├── app/
│   ├── layout.tsx                          ← root layout + ThemeProvider
│   ├── globals.css                         ← variables CSS shadcn + thème custom
│   ├── (public)/
│   │   ├── page.tsx                        ← landing (HeroSection)
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (protected)/
│   │   ├── layout.tsx                      ← sidebar + structure protégée
│   │   ├── dashboard/page.tsx
│   │   ├── transactions/page.tsx
│   │   ├── categories/page.tsx
│   │   └── budgets/page.tsx
│   └── api/auth/[...nextauth]/route.ts
└── components/
    ├── ui/
    │   ├── button.tsx                      ← fourni
    │   ├── dialog.tsx                      ← shadcn
    │   ├── input.tsx                       ← shadcn
    │   ├── label.tsx                       ← shadcn
    │   ├── badge.tsx                       ← shadcn
    │   ├── select.tsx                      ← shadcn
    │   ├── progress.tsx                    ← shadcn
    │   └── dropdown-menu.tsx              ← shadcn
    ├── blocks/
    │   └── hero-section-9.tsx              ← fourni
    ├── layout/
    │   ├── sidebar.tsx
    │   └── theme-toggle.tsx
    ├── dashboard/
    │   ├── kpi-card.tsx
    │   ├── monthly-chart.tsx
    │   └── recent-transactions.tsx
    ├── transactions/
    │   ├── transaction-table.tsx
    │   └── transaction-form.tsx
    ├── categories/
    │   ├── category-card.tsx
    │   └── category-form.tsx
    └── budgets/
        ├── budget-card.tsx
        └── budget-form.tsx
```

---

## Task 1 : Initialisation du projet Next.js

**Files:**
- Create: `Finance/` (projet Next.js initialisé)
- Create: `package.json` (généré par create-next-app)

- [ ] **Step 1 : Initialiser le projet Next.js**

Depuis `C:\Users\isai_studio\Documents\Workspace\Finance` dans un terminal :

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*" --yes
```

Répondre `No` si demande de router Pages (on utilise App Router).

- [ ] **Step 2 : Installer toutes les dépendances**

```bash
npm install next-auth@beta @auth/prisma-adapter prisma @prisma/client bcryptjs next-themes recharts lucide-react @radix-ui/react-slot class-variance-authority clsx tailwind-merge
npm install -D @types/bcryptjs vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom
```

- [ ] **Step 3 : Créer `.env.local`**

```bash
# .env.local
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="changeme-generate-with-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"
```

- [ ] **Step 4 : Vérifier que l'app tourne**

```bash
npm run dev
```

Ouvrir http://localhost:3000 — page Next.js par défaut visible. Arrêter le serveur (Ctrl+C).

- [ ] **Step 5 : Commit**

```bash
git init
git add -A
git commit -m "chore: init Next.js 14 project with TypeScript and Tailwind"
```

---

## Task 2 : Prisma + SQLite

**Files:**
- Create: `prisma/schema.prisma`
- Create: `lib/prisma.ts`

- [ ] **Step 1 : Initialiser Prisma**

```bash
npx prisma init --datasource-provider sqlite
```

Cela crée `prisma/schema.prisma` et ajoute `DATABASE_URL` dans `.env` (déjà défini dans `.env.local`, ignorer le fichier `.env` généré).

- [ ] **Step 2 : Écrire le schéma Prisma**

Remplacer le contenu de `prisma/schema.prisma` :

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model User {
  id           String        @id @default(cuid())
  name         String?
  email        String        @unique
  password     String
  createdAt    DateTime      @default(now())
  transactions Transaction[]
  categories   Category[]
  budgets      Budget[]
}

model Category {
  id           String        @id @default(cuid())
  name         String
  icon         String
  color        String
  userId       String
  user         User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  transactions Transaction[]
  budgets      Budget[]
}

model Transaction {
  id          String    @id @default(cuid())
  amount      Float
  type        String
  description String
  date        DateTime  @default(now())
  userId      String
  categoryId  String?
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  category    Category? @relation(fields: [categoryId], references: [id])
}

model Budget {
  id         String   @id @default(cuid())
  limit      Float
  month      Int
  year       Int
  userId     String
  categoryId String
  user       User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  category   Category @relation(fields: [categoryId], references: [id], onDelete: Cascade)

  @@unique([userId, categoryId, month, year])
}
```

- [ ] **Step 3 : Créer la migration et générer le client**

```bash
npx prisma migrate dev --name init
```

Résultat attendu : `✔ Generated Prisma Client` et `prisma/dev.db` créé.

- [ ] **Step 4 : Créer `lib/prisma.ts`**

```typescript
// lib/prisma.ts
import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ log: process.env.NODE_ENV === "development" ? ["error"] : [] })

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
```

- [ ] **Step 5 : Commit**

```bash
git add prisma/ lib/prisma.ts .env
git commit -m "feat: add Prisma schema with User, Category, Transaction, Budget models"
```

---

## Task 3 : NextAuth v5 + Middleware

**Files:**
- Create: `lib/auth.ts`
- Create: `types/next-auth.d.ts`
- Create: `app/api/auth/[...nextauth]/route.ts`
- Create: `middleware.ts`

- [ ] **Step 1 : Créer `lib/auth.ts`**

```typescript
// lib/auth.ts
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        })
        if (!user) return null
        const valid = await bcrypt.compare(
          credentials.password as string,
          user.password
        )
        if (!valid) return null
        return { id: user.id, name: user.name, email: user.email }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.id = user.id
      return token
    },
    session({ session, token }) {
      if (token.id) session.user.id = token.id as string
      return session
    },
  },
  pages: { signIn: "/login" },
})
```

- [ ] **Step 2 : Créer `types/next-auth.d.ts`**

```typescript
// types/next-auth.d.ts
import type { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
    } & DefaultSession["user"]
  }
}
```

- [ ] **Step 3 : Créer `app/api/auth/[...nextauth]/route.ts`**

```typescript
// app/api/auth/[...nextauth]/route.ts
import { handlers } from "@/lib/auth"
export const { GET, POST } = handlers
```

- [ ] **Step 4 : Créer `middleware.ts`**

```typescript
// middleware.ts
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
  const isLoggedIn = !!req.auth
  const path = req.nextUrl.pathname
  const isProtected =
    path.startsWith("/dashboard") ||
    path.startsWith("/transactions") ||
    path.startsWith("/categories") ||
    path.startsWith("/budgets")

  if (isProtected && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login", req.nextUrl))
  }

  if (isLoggedIn && (path === "/login" || path === "/register")) {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl))
  }
})

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
```

- [ ] **Step 5 : Commit**

```bash
git add lib/auth.ts types/ app/api/ middleware.ts
git commit -m "feat: add NextAuth v5 with JWT credentials provider and route middleware"
```

---

## Task 4 : Vitest + utilitaires testés

**Files:**
- Create: `vitest.config.ts`
- Create: `lib/utils.ts`
- Create: `tests/utils.test.ts`

- [ ] **Step 1 : Créer `vitest.config.ts`**

```typescript
// vitest.config.ts
import { defineConfig } from "vitest/config"
import path from "path"

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./"),
    },
  },
})
```

- [ ] **Step 2 : Écrire le test en premier**

```typescript
// tests/utils.test.ts
import { describe, it, expect } from "vitest"
import { formatCurrency, cn } from "@/lib/utils"

describe("formatCurrency", () => {
  it("formate un montant positif en EUR", () => {
    expect(formatCurrency(1234.56)).toBe("1 234,56 €")
  })

  it("formate zéro", () => {
    expect(formatCurrency(0)).toBe("0,00 €")
  })

  it("formate un montant négatif", () => {
    expect(formatCurrency(-50)).toBe("-50,00 €")
  })
})

describe("cn", () => {
  it("fusionne des classes Tailwind sans conflit", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4")
  })

  it("ignore les valeurs falsy", () => {
    expect(cn("base", false && "hidden", undefined)).toBe("base")
  })
})
```

- [ ] **Step 3 : Lancer le test — vérifier qu'il échoue**

```bash
npx vitest run tests/utils.test.ts
```

Résultat attendu : FAIL — `Cannot find module '@/lib/utils'`

- [ ] **Step 4 : Créer `lib/utils.ts`**

```typescript
// lib/utils.ts
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(amount)
}
```

- [ ] **Step 5 : Lancer le test — vérifier qu'il passe**

```bash
npx vitest run tests/utils.test.ts
```

Résultat attendu : `✓ tests/utils.test.ts (5 tests) passed`

- [ ] **Step 6 : Commit**

```bash
git add vitest.config.ts lib/utils.ts tests/
git commit -m "feat: add cn and formatCurrency utilities with passing tests"
```

---

## Task 5 : shadcn/ui + composants fournis

**Files:**
- Create: `components/ui/button.tsx` (fourni)
- Create: `components/blocks/hero-section-9.tsx` (fourni)
- Create: `components/ui/` (dialog, input, label, badge, select, progress, dropdown-menu via shadcn CLI)

- [ ] **Step 1 : Initialiser shadcn/ui**

```bash
npx shadcn@latest init -d
```

Quand demandé : choisir `Default` style, `Zinc` base color, `yes` pour CSS variables. Si le CLI pose des questions sur `globals.css` et `tailwind.config`, accepter les valeurs par défaut.

- [ ] **Step 2 : Ajouter les composants shadcn nécessaires**

```bash
npx shadcn@latest add dialog input label badge select progress dropdown-menu avatar separator
```

- [ ] **Step 3 : Créer `components/ui/button.tsx`** (composant fourni)

```typescript
// components/ui/button.tsx
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
```

- [ ] **Step 4 : Créer `components/blocks/hero-section-9.tsx`** (composant fourni)

```typescript
// components/blocks/hero-section-9.tsx
import * as React from "react"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Menu, X } from "lucide-react"

const menuItems = [
  { name: "Fonctionnalités", href: "#" },
  { name: "Tarifs", href: "#" },
  { name: "À propos", href: "#" },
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
              <Button asChild size="lg">
                <Link href="/register">
                  <span>Commencer gratuitement</span>
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="bg-background relative z-10 py-16">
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
```

- [ ] **Step 5 : Commit**

```bash
git add components/
git commit -m "feat: add shadcn components and provided HeroSection block"
```

---

## Task 6 : Thème Tailwind + CSS variables

**Files:**
- Modify: `app/globals.css`
- Modify: `tailwind.config.ts`
- Create: `app/layout.tsx`

- [ ] **Step 1 : Mettre à jour `app/globals.css`**

Remplacer le contenu complet :

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 241 98% 80%;
    --primary-foreground: 0 0% 9%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 241 98% 80%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222 47% 5%;
    --foreground: 210 40% 98%;
    --card: 217 33% 10%;
    --card-foreground: 210 40% 98%;
    --popover: 217 33% 10%;
    --popover-foreground: 210 40% 98%;
    --primary: 241 98% 80%;
    --primary-foreground: 0 0% 9%;
    --secondary: 217 33% 17%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217 33% 17%;
    --muted-foreground: 215 20.2% 55%;
    --accent: 217 33% 17%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 50%;
    --destructive-foreground: 210 40% 98%;
    --border: 217 33% 17%;
    --input: 217 33% 17%;
    --ring: 241 98% 80%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

- [ ] **Step 2 : Mettre à jour `tailwind.config.ts`**

```typescript
// tailwind.config.ts
import type { Config } from "tailwindcss"

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        violet: "#9b99fe",
        teal: "#2bc8b7",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [],
}

export default config
```

- [ ] **Step 3 : Créer `app/layout.tsx`** (root layout avec ThemeProvider)

```typescript
// app/layout.tsx
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { ThemeProvider } from "next-themes"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Finance Tracker",
  description: "Suivez vos dépenses et gérez vos budgets",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
```

- [ ] **Step 4 : Commit**

```bash
git add app/globals.css tailwind.config.ts app/layout.tsx
git commit -m "feat: configure custom violet/teal theme with dark mode support"
```

---

## Task 7 : Page d'accueil publique + pages auth

**Files:**
- Create: `app/(public)/page.tsx`
- Create: `app/(public)/login/page.tsx`
- Create: `app/(public)/register/page.tsx`
- Create: `lib/actions/auth.ts`

- [ ] **Step 1 : Créer `app/(public)/page.tsx`**

```typescript
// app/(public)/page.tsx
import { HeroSection } from "@/components/blocks/hero-section-9"

export default function HomePage() {
  return <HeroSection />
}
```

- [ ] **Step 2 : Créer `lib/actions/auth.ts`**

```typescript
// lib/actions/auth.ts
"use server"

import { prisma } from "@/lib/prisma"
import { signIn } from "@/lib/auth"
import bcrypt from "bcryptjs"
import { redirect } from "next/navigation"

export async function registerUser(formData: FormData) {
  const name = formData.get("name") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  if (!email || !password) return { error: "Champs requis manquants" }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return { error: "Cet email est déjà utilisé" }

  const hashed = await bcrypt.hash(password, 12)
  await prisma.user.create({ data: { name, email, password: hashed } })

  await signIn("credentials", { email, password, redirectTo: "/dashboard" })
}

export async function loginUser(formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  try {
    await signIn("credentials", { email, password, redirectTo: "/dashboard" })
  } catch {
    return { error: "Email ou mot de passe incorrect" }
  }
}
```

- [ ] **Step 3 : Créer `app/(public)/login/page.tsx`**

```typescript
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
          <p className="text-muted-foreground text-sm">Entrez vos identifiants pour accéder à votre tableau de bord</p>
        </div>

        <form action={loginUser} className="space-y-4">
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
```

- [ ] **Step 4 : Créer `app/(public)/register/page.tsx`**

```typescript
// app/(public)/register/page.tsx
import Link from "next/link"
import { registerUser } from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Logo } from "@/components/blocks/hero-section-9"

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2">
          <Logo />
          <h1 className="text-2xl font-semibold mt-4">Créer un compte</h1>
          <p className="text-muted-foreground text-sm">Commencez à gérer vos finances dès aujourd&apos;hui</p>
        </div>

        <form action={registerUser} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nom</Label>
            <Input id="name" name="name" type="text" placeholder="Jean Dupont" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" placeholder="vous@exemple.com" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Mot de passe</Label>
            <Input id="password" name="password" type="password" placeholder="••••••••" required />
          </div>
          <Button type="submit" className="w-full">Créer mon compte</Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Déjà un compte ?{" "}
          <Link href="/login" className="text-primary hover:underline font-medium">Se connecter</Link>
        </p>
      </div>
    </div>
  )
}
```

- [ ] **Step 5 : Tester manuellement**

```bash
npm run dev
```

- Ouvrir http://localhost:3000 → HeroSection visible
- Cliquer "Connexion" → `/login` avec formulaire
- Cliquer "Commencer" → `/register` avec formulaire
- Tenter d'accéder à http://localhost:3000/dashboard → redirect vers `/login`

- [ ] **Step 6 : Commit**

```bash
git add app/\(public\)/ lib/actions/auth.ts
git commit -m "feat: add landing page, login and register pages with auth actions"
```

---

## Task 8 : Layout protégé + Sidebar + ThemeToggle

**Files:**
- Create: `components/layout/theme-toggle.tsx`
- Create: `components/layout/sidebar.tsx`
- Create: `app/(protected)/layout.tsx`

- [ ] **Step 1 : Créer `components/layout/theme-toggle.tsx`**

```typescript
// components/layout/theme-toggle.tsx
"use client"

import { useTheme } from "next-themes"
import { Sun, Moon } from "lucide-react"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      aria-label="Basculer le thème">
      <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
    </Button>
  )
}
```

- [ ] **Step 2 : Créer `components/layout/sidebar.tsx`**

```typescript
// components/layout/sidebar.tsx
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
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
          <span className="text-sm text-muted-foreground truncate">{userName ?? "Utilisateur"}</span>
          <ThemeToggle />
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-3 text-muted-foreground"
          onClick={() => signOut({ callbackUrl: "/login" })}>
          <LogOut className="h-4 w-4" />
          Déconnexion
        </Button>
      </div>
    </aside>
  )
}
```

- [ ] **Step 3 : Créer `app/(protected)/layout.tsx`**

```typescript
// app/(protected)/layout.tsx
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Sidebar } from "@/components/layout/sidebar"

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session) redirect("/login")

  return (
    <div className="flex min-h-screen">
      <Sidebar userName={session.user?.name} />
      <main className="ml-60 flex-1 p-8">
        {children}
      </main>
    </div>
  )
}
```

- [ ] **Step 4 : Tester manuellement**

```bash
npm run dev
```

- S'inscrire sur `/register`
- Vérifier redirect vers `/dashboard` (page vide pour l'instant)
- Sidebar visible avec les 4 liens de navigation
- Toggle dark/light dans la sidebar fonctionne
- Bouton "Déconnexion" redirige vers `/login`

- [ ] **Step 5 : Commit**

```bash
git add components/layout/ app/\(protected\)/layout.tsx
git commit -m "feat: add sidebar navigation with theme toggle and protected layout"
```

---

## Task 9 : Server Actions — Catégories + page

**Files:**
- Create: `lib/actions/categories.ts`
- Create: `components/categories/category-form.tsx`
- Create: `components/categories/category-card.tsx`
- Create: `app/(protected)/categories/page.tsx`

- [ ] **Step 1 : Créer `lib/actions/categories.ts`**

```typescript
// lib/actions/categories.ts
"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"

async function getUserId() {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Non authentifié")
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
```

- [ ] **Step 2 : Créer `components/categories/category-form.tsx`**

```typescript
// components/categories/category-form.tsx
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { createCategory, updateCategory } from "@/lib/actions/categories"
import { Plus, Pencil } from "lucide-react"

const COLORS = ["#9b99fe", "#2bc8b7", "#f59e0b", "#ef4444", "#10b981", "#3b82f6", "#8b5cf6", "#f43f5e"]
const ICONS = ["ShoppingCart", "Car", "Home", "Coffee", "Gamepad2", "Heart", "Briefcase", "Plane", "Utensils", "Shirt"]

type Category = { id: string; name: string; icon: string; color: string }

export function CategoryForm({ category }: { category?: Category }) {
  const [open, setOpen] = useState(false)
  const [color, setColor] = useState(category?.color ?? "#9b99fe")
  const [icon, setIcon] = useState(category?.icon ?? "ShoppingCart")

  async function handleSubmit(formData: FormData) {
    const data = {
      name: formData.get("name") as string,
      icon,
      color,
    }
    if (category) {
      await updateCategory(category.id, data)
    } else {
      await createCategory(data)
    }
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={category ? "ghost" : "default"} size={category ? "icon" : "default"}>
          {category ? <Pencil className="h-4 w-4" /> : <><Plus className="h-4 w-4 mr-2" />Nouvelle catégorie</>}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{category ? "Modifier" : "Nouvelle"} catégorie</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nom</Label>
            <Input id="name" name="name" defaultValue={category?.name} placeholder="Alimentation" required />
          </div>
          <div className="space-y-2">
            <Label>Couleur</Label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map((c) => (
                <button key={c} type="button" onClick={() => setColor(c)}
                  className="h-7 w-7 rounded-full border-2 transition-transform hover:scale-110"
                  style={{ backgroundColor: c, borderColor: color === c ? "white" : "transparent" }} />
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Icône</Label>
            <div className="flex gap-2 flex-wrap">
              {ICONS.map((i) => (
                <button key={i} type="button" onClick={() => setIcon(i)}
                  className={`px-2 py-1 rounded text-xs border transition-colors ${icon === i ? "bg-primary text-primary-foreground border-primary" : "border-border hover:bg-accent"}`}>
                  {i}
                </button>
              ))}
            </div>
          </div>
          <Button type="submit" className="w-full">{category ? "Mettre à jour" : "Créer"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
```

- [ ] **Step 3 : Créer `components/categories/category-card.tsx`**

```typescript
// components/categories/category-card.tsx
"use client"

import * as Icons from "lucide-react"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CategoryForm } from "@/components/categories/category-form"
import { deleteCategory } from "@/lib/actions/categories"

type Category = { id: string; name: string; icon: string; color: string }

export function CategoryCard({ category }: { category: Category }) {
  const Icon = (Icons as Record<string, React.ComponentType<{ className?: string }>>)[category.icon] ?? Icons.Tag

  return (
    <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
      <div className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: category.color + "22" }}>
        <Icon className="h-5 w-5" style={{ color: category.color }} />
      </div>
      <span className="flex-1 font-medium">{category.name}</span>
      <div className="flex items-center gap-1">
        <CategoryForm category={category} />
        <Button variant="ghost" size="icon" onClick={() => deleteCategory(category.id)}>
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </div>
    </div>
  )
}
```

- [ ] **Step 4 : Créer `app/(protected)/categories/page.tsx`**

```typescript
// app/(protected)/categories/page.tsx
import { getCategories } from "@/lib/actions/categories"
import { CategoryCard } from "@/components/categories/category-card"
import { CategoryForm } from "@/components/categories/category-form"

export default async function CategoriesPage() {
  const categories = await getCategories()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Catégories</h1>
          <p className="text-muted-foreground text-sm">Organisez vos dépenses par catégorie</p>
        </div>
        <CategoryForm />
      </div>

      {categories.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card p-12 text-center">
          <p className="text-muted-foreground">Aucune catégorie. Créez-en une pour commencer.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <CategoryCard key={cat.id} category={cat} />
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 5 : Tester manuellement**

```bash
npm run dev
```

- Naviguer vers `/categories`
- Créer 3 catégories : Alimentation (ShoppingCart, #9b99fe), Transport (Car, #2bc8b7), Loisirs (Gamepad2, #f59e0b)
- Vérifier affichage en grille avec icônes et couleurs
- Modifier et supprimer une catégorie

- [ ] **Step 6 : Commit**

```bash
git add lib/actions/categories.ts components/categories/ app/\(protected\)/categories/
git commit -m "feat: add categories page with create, update, delete"
```

---

## Task 10 : Server Actions — Transactions + page

**Files:**
- Create: `lib/actions/transactions.ts`
- Create: `components/transactions/transaction-form.tsx`
- Create: `components/transactions/transaction-table.tsx`
- Create: `app/(protected)/transactions/page.tsx`

- [ ] **Step 1 : Créer `lib/actions/transactions.ts`**

```typescript
// lib/actions/transactions.ts
"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"

async function getUserId() {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Non authentifié")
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

export async function createTransaction(data: {
  amount: number
  type: "income" | "expense"
  description: string
  date: string
  categoryId?: string
}) {
  const userId = await getUserId()
  await prisma.transaction.create({
    data: { ...data, date: new Date(data.date), userId },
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
    data: { ...data, date: new Date(data.date) },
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
```

- [ ] **Step 2 : Créer `components/transactions/transaction-form.tsx`**

```typescript
// components/transactions/transaction-form.tsx
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createTransaction, updateTransaction } from "@/lib/actions/transactions"
import { Plus, Pencil } from "lucide-react"

type Category = { id: string; name: string; color: string }
type Transaction = { id: string; amount: number; type: string; description: string; date: Date; categoryId: string | null }

export function TransactionForm({ transaction, categories }: { transaction?: Transaction; categories: Category[] }) {
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<"income" | "expense">(
    (transaction?.type as "income" | "expense") ?? "expense"
  )
  const [categoryId, setCategoryId] = useState(transaction?.categoryId ?? "")

  async function handleSubmit(formData: FormData) {
    const data = {
      amount: parseFloat(formData.get("amount") as string),
      type,
      description: formData.get("description") as string,
      date: formData.get("date") as string,
      categoryId: categoryId || undefined,
    }
    if (transaction) {
      await updateTransaction(transaction.id, data)
    } else {
      await createTransaction(data)
    }
    setOpen(false)
  }

  const today = new Date().toISOString().split("T")[0]

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={transaction ? "ghost" : "default"} size={transaction ? "icon" : "default"}>
          {transaction ? <Pencil className="h-4 w-4" /> : <><Plus className="h-4 w-4 mr-2" />Nouvelle transaction</>}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{transaction ? "Modifier" : "Nouvelle"} transaction</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setType("expense")}
              className={`py-2 rounded-lg text-sm font-medium border transition-colors ${type === "expense" ? "bg-destructive/10 text-destructive border-destructive/30" : "border-border hover:bg-accent"}`}>
              Dépense
            </button>
            <button type="button" onClick={() => setType("income")}
              className={`py-2 rounded-lg text-sm font-medium border transition-colors ${type === "income" ? "bg-primary/10 text-primary border-primary/30" : "border-border hover:bg-accent"}`}>
              Revenu
            </button>
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Montant (€)</Label>
            <Input id="amount" name="amount" type="number" step="0.01" min="0" defaultValue={transaction?.amount} placeholder="0.00" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input id="description" name="description" defaultValue={transaction?.description} placeholder="Ex: Courses Lidl" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input id="date" name="date" type="date" defaultValue={transaction ? new Date(transaction.date).toISOString().split("T")[0] : today} required />
          </div>
          <div className="space-y-2">
            <Label>Catégorie</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner une catégorie" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full">{transaction ? "Mettre à jour" : "Ajouter"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
```

- [ ] **Step 3 : Créer `components/transactions/transaction-table.tsx`**

```typescript
// components/transactions/transaction-table.tsx
"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TransactionForm } from "@/components/transactions/transaction-form"
import { deleteTransaction } from "@/lib/actions/transactions"
import { formatCurrency } from "@/lib/utils"
import { Trash2, TrendingDown, TrendingUp } from "lucide-react"

type Category = { id: string; name: string; color: string }
type Transaction = {
  id: string; amount: number; type: string; description: string
  date: Date; categoryId: string | null
  category: Category | null
}

export function TransactionTable({ transactions, categories }: { transactions: Transaction[]; categories: Category[] }) {
  const [search, setSearch] = useState("")

  const filtered = transactions.filter((t) =>
    t.description.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-4">
      <input
        type="text"
        placeholder="Rechercher..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-xs rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
      />

      <div className="rounded-xl border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Description</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Catégorie</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Montant</th>
              <th className="px-4 py-3 w-20"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                  Aucune transaction trouvée
                </td>
              </tr>
            ) : (
              filtered.map((t) => (
                <tr key={t.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {t.type === "expense"
                        ? <TrendingDown className="h-4 w-4 text-destructive shrink-0" />
                        : <TrendingUp className="h-4 w-4 text-primary shrink-0" />}
                      {t.description}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {t.category ? (
                      <Badge variant="secondary" style={{ borderColor: t.category.color + "44", color: t.category.color, backgroundColor: t.category.color + "11" }}>
                        {t.category.name}
                      </Badge>
                    ) : <span className="text-muted-foreground">—</span>}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(t.date).toLocaleDateString("fr-FR")}
                  </td>
                  <td className={`px-4 py-3 text-right font-medium ${t.type === "expense" ? "text-destructive" : "text-primary"}`}>
                    {t.type === "expense" ? "−" : "+"}{formatCurrency(t.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <TransactionForm transaction={t} categories={categories} />
                      <Button variant="ghost" size="icon" onClick={() => deleteTransaction(t.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 4 : Créer `app/(protected)/transactions/page.tsx`**

```typescript
// app/(protected)/transactions/page.tsx
import { getTransactions } from "@/lib/actions/transactions"
import { getCategories } from "@/lib/actions/categories"
import { TransactionTable } from "@/components/transactions/transaction-table"
import { TransactionForm } from "@/components/transactions/transaction-form"

export default async function TransactionsPage() {
  const [transactions, categories] = await Promise.all([getTransactions(), getCategories()])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Transactions</h1>
          <p className="text-muted-foreground text-sm">{transactions.length} transaction{transactions.length !== 1 ? "s" : ""} au total</p>
        </div>
        <TransactionForm categories={categories} />
      </div>
      <TransactionTable transactions={transactions} categories={categories} />
    </div>
  )
}
```

- [ ] **Step 5 : Tester manuellement**

```bash
npm run dev
```

- Naviguer vers `/transactions`
- Ajouter 3 transactions (2 dépenses, 1 revenu) avec différentes catégories
- Vérifier affichage dans le tableau avec couleurs et badges
- Rechercher une transaction par description
- Modifier et supprimer une transaction

- [ ] **Step 6 : Commit**

```bash
git add lib/actions/transactions.ts components/transactions/ app/\(protected\)/transactions/
git commit -m "feat: add transactions page with table, search, create, update, delete"
```

---

## Task 11 : Server Actions — Budgets + page

**Files:**
- Create: `lib/actions/budgets.ts`
- Create: `components/budgets/budget-card.tsx`
- Create: `components/budgets/budget-form.tsx`
- Create: `app/(protected)/budgets/page.tsx`

- [ ] **Step 1 : Créer `lib/actions/budgets.ts`**

```typescript
// lib/actions/budgets.ts
"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"

async function getUserId() {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Non authentifié")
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

export async function upsertBudget(data: { categoryId: string; limit: number; month: number; year: number }) {
  const userId = await getUserId()
  await prisma.budget.upsert({
    where: { userId_categoryId_month_year: { userId, categoryId: data.categoryId, month: data.month, year: data.year } },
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
```

- [ ] **Step 2 : Créer `components/budgets/budget-card.tsx`**

```typescript
// components/budgets/budget-card.tsx
"use client"

import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"
import { deleteBudget } from "@/lib/actions/budgets"
import { formatCurrency } from "@/lib/utils"
import * as Icons from "lucide-react"

type BudgetWithSpending = {
  id: string
  limit: number
  spent: number
  category: { id: string; name: string; icon: string; color: string }
}

export function BudgetCard({ budget }: { budget: BudgetWithSpending }) {
  const percentage = Math.min(Math.round((budget.spent / budget.limit) * 100), 100)
  const isOver = budget.spent > budget.limit
  const Icon = (Icons as Record<string, React.ComponentType<{ className?: string }>>)[budget.category.icon] ?? Icons.Tag

  return (
    <div className="rounded-xl border bg-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: budget.category.color + "22" }}>
            <Icon className="h-4 w-4" style={{ color: budget.category.color }} />
          </div>
          <span className="font-medium">{budget.category.name}</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => deleteBudget(budget.id)}>
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className={isOver ? "text-destructive font-medium" : "text-muted-foreground"}>
            {formatCurrency(budget.spent)} dépensés
          </span>
          <span className="text-muted-foreground">sur {formatCurrency(budget.limit)}</span>
        </div>
        <Progress
          value={percentage}
          className={`h-2 ${isOver ? "[&>div]:bg-destructive" : "[&>div]:bg-primary"}`}
        />
        <p className="text-xs text-right text-muted-foreground">
          {isOver
            ? `Dépassement de ${formatCurrency(budget.spent - budget.limit)}`
            : `${formatCurrency(budget.limit - budget.spent)} restants`}
        </p>
      </div>
    </div>
  )
}
```

- [ ] **Step 3 : Créer `components/budgets/budget-form.tsx`**

```typescript
// components/budgets/budget-form.tsx
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { upsertBudget } from "@/lib/actions/budgets"
import { Plus } from "lucide-react"

type Category = { id: string; name: string }

export function BudgetForm({ categories, month, year }: { categories: Category[]; month: number; year: number }) {
  const [open, setOpen] = useState(false)
  const [categoryId, setCategoryId] = useState("")

  async function handleSubmit(formData: FormData) {
    await upsertBudget({
      categoryId,
      limit: parseFloat(formData.get("limit") as string),
      month,
      year,
    })
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />Définir un budget
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Définir un budget mensuel</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Catégorie</Label>
            <Select value={categoryId} onValueChange={setCategoryId} required>
              <SelectTrigger>
                <SelectValue placeholder="Choisir une catégorie" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="limit">Limite mensuelle (€)</Label>
            <Input id="limit" name="limit" type="number" step="0.01" min="1" placeholder="500.00" required />
          </div>
          <Button type="submit" className="w-full">Enregistrer</Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
```

- [ ] **Step 4 : Créer `app/(protected)/budgets/page.tsx`**

```typescript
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

  const monthLabel = now.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })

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
          <p className="text-muted-foreground">Aucun budget pour ce mois. Définissez-en un pour commencer.</p>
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
```

- [ ] **Step 5 : Tester manuellement**

```bash
npm run dev
```

- Naviguer vers `/budgets`
- Définir un budget pour "Alimentation" à 300 €
- Vérifier la barre de progression (basée sur les transactions existantes)
- Supprimer un budget

- [ ] **Step 6 : Commit**

```bash
git add lib/actions/budgets.ts components/budgets/ app/\(protected\)/budgets/
git commit -m "feat: add budgets page with monthly progress tracking"
```

---

## Task 12 : Dashboard

**Files:**
- Create: `components/dashboard/kpi-card.tsx`
- Create: `components/dashboard/monthly-chart.tsx`
- Create: `components/dashboard/recent-transactions.tsx`
- Create: `app/(protected)/dashboard/page.tsx`

- [ ] **Step 1 : Créer `components/dashboard/kpi-card.tsx`**

```typescript
// components/dashboard/kpi-card.tsx
import { LucideIcon } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { cn } from "@/lib/utils"

type KpiCardProps = {
  label: string
  amount: number
  icon: LucideIcon
  variant: "default" | "income" | "expense"
}

export function KpiCard({ label, amount, icon: Icon, variant }: KpiCardProps) {
  const colors = {
    default: "border-l-primary text-primary",
    income: "border-l-[#2bc8b7] text-[#2bc8b7]",
    expense: "border-l-destructive text-destructive",
  }

  return (
    <div className={cn("rounded-xl border border-l-4 bg-card p-5 flex items-center gap-4", colors[variant])}>
      <div className="rounded-lg p-2 bg-current/10">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-xl font-semibold text-foreground">{formatCurrency(amount)}</p>
      </div>
    </div>
  )
}
```

- [ ] **Step 2 : Créer `components/dashboard/monthly-chart.tsx`**

```typescript
// components/dashboard/monthly-chart.tsx
"use client"

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts"
import { formatCurrency } from "@/lib/utils"

type MonthData = { month: string; depenses: number; revenus: number }

export function MonthlyChart({ data }: { data: MonthData[] }) {
  return (
    <div className="rounded-xl border bg-card p-5 space-y-4">
      <h2 className="font-semibold">Évolution sur 6 mois</h2>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}€`} />
          <Tooltip
            formatter={(value: number, name: string) => [formatCurrency(value), name === "depenses" ? "Dépenses" : "Revenus"]}
            contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
          />
          <Bar dataKey="depenses" fill="#ef4444" radius={[4, 4, 0, 0]} opacity={0.85} />
          <Bar dataKey="revenus" fill="#9b99fe" radius={[4, 4, 0, 0]} opacity={0.85} />
        </BarChart>
      </ResponsiveContainer>
      <div className="flex gap-4 text-sm text-muted-foreground">
        <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-destructive"></span>Dépenses</span>
        <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-primary"></span>Revenus</span>
      </div>
    </div>
  )
}
```

- [ ] **Step 3 : Créer `components/dashboard/recent-transactions.tsx`**

```typescript
// components/dashboard/recent-transactions.tsx
import Link from "next/link"
import { TrendingDown, TrendingUp } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

type Transaction = {
  id: string; amount: number; type: string; description: string
  date: Date; category: { name: string; color: string } | null
}

export function RecentTransactions({ transactions }: { transactions: Transaction[] }) {
  return (
    <div className="rounded-xl border bg-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Dernières transactions</h2>
        <Link href="/transactions" className="text-sm text-primary hover:underline">Voir tout</Link>
      </div>
      <div className="space-y-2">
        {transactions.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-4">Aucune transaction récente</p>
        ) : (
          transactions.map((t) => (
            <div key={t.id} className="flex items-center gap-3 py-2 border-b last:border-0">
              <div className={`rounded-lg p-1.5 ${t.type === "expense" ? "bg-destructive/10" : "bg-primary/10"}`}>
                {t.type === "expense"
                  ? <TrendingDown className="h-4 w-4 text-destructive" />
                  : <TrendingUp className="h-4 w-4 text-primary" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{t.description}</p>
                <p className="text-xs text-muted-foreground">{new Date(t.date).toLocaleDateString("fr-FR")}</p>
              </div>
              {t.category && (
                <Badge variant="secondary" className="text-xs shrink-0" style={{ color: t.category.color, backgroundColor: t.category.color + "11" }}>
                  {t.category.name}
                </Badge>
              )}
              <span className={`text-sm font-medium shrink-0 ${t.type === "expense" ? "text-destructive" : "text-primary"}`}>
                {t.type === "expense" ? "−" : "+"}{formatCurrency(t.amount)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 4 : Créer `app/(protected)/dashboard/page.tsx`**

```typescript
// app/(protected)/dashboard/page.tsx
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { KpiCard } from "@/components/dashboard/kpi-card"
import { MonthlyChart } from "@/components/dashboard/monthly-chart"
import { RecentTransactions } from "@/components/dashboard/recent-transactions"
import { Wallet, TrendingUp, TrendingDown } from "lucide-react"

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

  // Données des 6 derniers mois pour le graphique
  const monthNames = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"]
  const chartData = await Promise.all(
    Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)
      return { month: d.getMonth(), year: d.getFullYear(), label: monthNames[d.getMonth()] }
    }).map(async ({ month, year, label }) => {
      const start = new Date(year, month, 1)
      const end = new Date(year, month + 1, 0, 23, 59, 59)
      const [inc, exp] = await Promise.all([
        prisma.transaction.aggregate({ where: { userId, type: "income", date: { gte: start, lte: end } }, _sum: { amount: true } }),
        prisma.transaction.aggregate({ where: { userId, type: "expense", date: { gte: start, lte: end } }, _sum: { amount: true } }),
      ])
      return { month: label, depenses: exp._sum.amount ?? 0, revenus: inc._sum.amount ?? 0 }
    })
  )

  return { income, expenses, balance: income - expenses, recentTransactions, chartData }
}

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  const { income, expenses, balance, recentTransactions, chartData } = await getDashboardData(session.user.id)
  const monthLabel = new Date().toLocaleDateString("fr-FR", { month: "long", year: "numeric" })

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
```

- [ ] **Step 5 : Tester manuellement — golden path complet**

```bash
npm run dev
```

Effectuer le parcours complet :
1. Créer un compte sur `/register`
2. `/categories` → créer Alimentation, Transport, Loisirs
3. `/transactions` → ajouter 5 transactions variées (revenus + dépenses)
4. `/budgets` → définir des budgets par catégorie
5. `/dashboard` → vérifier KPIs, graphique barres (6 mois), liste des 5 dernières transactions
6. Toggle dark/light dans la sidebar → thème persisté après F5

- [ ] **Step 6 : Commit final**

```bash
git add components/dashboard/ app/\(protected\)/dashboard/
git commit -m "feat: add dashboard with KPIs, 6-month chart and recent transactions"
```

---

## Vérification end-to-end

```bash
# Tests unitaires
npx vitest run

# Build de production
npm run build

# Vérifier qu'il n'y a pas d'erreur TypeScript
npx tsc --noEmit
```

**Parcours de vérification manuelle :**
1. `http://localhost:3000` → HeroSection avec nav Login/Commencer
2. `/register` → inscription → redirect `/dashboard`
3. `/categories` → créer 3 catégories avec icônes et couleurs
4. `/transactions` → ajouter dépenses et revenus → badges colorés dans le tableau
5. `/budgets` → définir limites → barres de progression
6. `/dashboard` → KPIs corrects, graphique 6 mois, 5 dernières transactions
7. Toggle dark/light → persistance au rechargement
8. Logout → redirect `/login`, accès `/dashboard` bloqué → redirect `/login`
