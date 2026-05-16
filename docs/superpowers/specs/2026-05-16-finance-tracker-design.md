# Finance Tracker — Document de conception
**Date :** 2026-05-16  
**Statut :** Approuvé

---

## Contexte

L'utilisateur souhaite une application web de suivi des dépenses personnelles construite avec Next.js, Prisma et SQLite. L'objectif est d'avoir une interface moderne, inspirée du composant `HeroSection` fourni (palette violette/turquoise, typographie propre, dark mode), permettant de gérer ses finances au quotidien.

---

## Stack technique

| Couche | Technologie |
|---|---|
| Framework | Next.js 14 App Router (TypeScript) |
| Base de données | SQLite via Prisma ORM |
| Authentification | NextAuth.js v5 (JWT + bcrypt) |
| Mutations | Server Actions (pas d'API REST) |
| UI | shadcn/ui + Tailwind CSS |
| Graphiques | Recharts |
| Icônes | lucide-react |
| Thème | next-themes (toggle clair/sombre) |

---

## Architecture & Routes

### Routes publiques
- `/` — Landing page avec `HeroSection` (composant fourni)
- `/login` — Formulaire de connexion (email + password)
- `/register` — Formulaire d'inscription (name + email + password)

### Routes protégées (middleware NextAuth)
- `/dashboard` — Vue d'ensemble : KPIs, graphique barres mensuel, dernières transactions
- `/transactions` — Table complète + dialog ajout/édition/suppression
- `/categories` — Grille de catégories (icône lucide + couleur + nom)
- `/budgets` — Cartes par catégorie avec barre de progression mensuelle

### Middleware
`middleware.ts` redirige vers `/login` si la session est absente sur toute route `/dashboard/*`, `/transactions/*`, `/categories/*`, `/budgets/*`.

---

## Modèle de données (Prisma + SQLite)

```prisma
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
  icon         String        // nom icône lucide-react (ex: "ShoppingCart")
  color        String        // hex (ex: "#9b99fe")
  userId       String
  user         User          @relation(fields: [userId], references: [id])
  transactions Transaction[]
  budgets      Budget[]
}

model Transaction {
  id          String    @id @default(cuid())
  amount      Float
  type        String    // "income" | "expense"
  description String
  date        DateTime  @default(now())
  userId      String
  categoryId  String?
  user        User      @relation(fields: [userId], references: [id])
  category    Category? @relation(fields: [categoryId], references: [id])
}

model Budget {
  id         String   @id @default(cuid())
  limit      Float
  month      Int      // 1–12
  year       Int
  userId     String
  categoryId String
  user       User     @relation(fields: [userId], references: [id])
  category   Category @relation(fields: [categoryId], references: [id])
}
```

---

## Structure des fichiers

```
app/
├── (public)/
│   ├── page.tsx                     ← Landing (HeroSection)
│   ├── login/page.tsx
│   └── register/page.tsx
├── (protected)/
│   ├── layout.tsx                   ← Sidebar + ThemeToggle
│   ├── dashboard/page.tsx
│   ├── transactions/page.tsx
│   ├── categories/page.tsx
│   └── budgets/page.tsx
├── api/auth/[...nextauth]/route.ts
└── middleware.ts

components/
├── ui/                              ← shadcn (button, dialog, input, badge…)
├── blocks/
│   └── hero-section-9.tsx           ← Composant fourni (copié tel quel)
├── layout/
│   ├── sidebar.tsx                  ← Nav liens + avatar utilisateur + logout
│   └── theme-toggle.tsx             ← Bouton clair/sombre (next-themes)
├── dashboard/
│   ├── kpi-card.tsx                 ← Carte stat (total, revenu, solde)
│   ├── monthly-chart.tsx            ← Graphique barres Recharts (dépenses/mois)
│   └── recent-transactions.tsx      ← Liste des 5 dernières transactions
├── transactions/
│   ├── transaction-table.tsx        ← Table avec tri, filtre, pagination
│   └── transaction-form.tsx         ← Dialog création/édition
├── categories/
│   └── category-card.tsx            ← Carte avec icône lucide + couleur
└── budgets/
    └── budget-card.tsx              ← Carte + barre de progression

lib/
├── auth.ts                          ← Config NextAuth (Prisma adapter, bcrypt)
├── prisma.ts                        ← Client singleton
├── utils.ts                         ← cn() + formatCurrency()
└── actions/
    ├── transactions.ts              ← createTransaction, updateTransaction, deleteTransaction
    ├── categories.ts                ← createCategory, updateCategory, deleteCategory
    └── budgets.ts                   ← upsertBudget, deleteBudget
```

---

## Thème visuel

Inspiré du composant `HeroSection` fourni :

| Élément | Valeur |
|---|---|
| Couleur principale | `#9b99fe` (violet) |
| Couleur secondaire | `#2bc8b7` (turquoise) |
| Accent alerte | `#f59e0b` (ambre) |
| Sidebar fond dark | `#0a0f1a` |
| Cards fond dark | `#1e293b` |
| Border subtile | `#334155` |
| Font | Inter (via Next.js font) |
| Border radius | `--radius: 0.5rem` (shadcn default) |

Le toggle dark/light est géré par `next-themes` avec la classe `dark` sur `<html>`.

---

## Auth flow

1. L'utilisateur visite `/` → page publique, pas de redirect
2. Il clique "Login" → `/login` avec formulaire email/password
3. NextAuth vérifie credentials → hash bcrypt → session JWT
4. Redirect vers `/dashboard` après connexion
5. Middleware protège toutes les routes `/dashboard`, `/transactions`, `/categories`, `/budgets`
6. Logout via Server Action `signOut()` dans la sidebar

---

## Composants fournis à intégrer

| Fichier source | Destination |
|---|---|
| `hero-section-9.tsx` | `components/blocks/hero-section-9.tsx` |
| `shadcn/button` | `components/ui/button.tsx` |
| `demo.tsx` | `app/(public)/page.tsx` (adapté) |

**Dépendances NPM à installer :**
```bash
lucide-react @radix-ui/react-slot class-variance-authority
next-auth@beta @auth/prisma-adapter
bcryptjs @types/bcryptjs
recharts
next-themes
```

---

## Vérification (end-to-end)

1. `npx prisma migrate dev` → tables créées dans `dev.db`
2. Visiter `/` → HeroSection visible avec nav Login/Register
3. `/register` → créer un compte → redirect `/dashboard`
4. `/dashboard` → KPIs à 0, graphique vide
5. `/categories` → créer 3 catégories (Alimentation, Transport, Loisirs)
6. `/transactions` → ajouter une dépense → réapparaît dans le dashboard
7. `/budgets` → définir un budget → barre de progression affichée
8. Toggle dark/light → thème persisté au rechargement
9. Logout → redirect `/login`, accès `/dashboard` bloqué par middleware
