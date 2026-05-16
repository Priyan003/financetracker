// components/categories/category-card.tsx
"use client"

import * as Icons from "lucide-react"
import { Trash2, Tag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CategoryForm } from "@/components/categories/category-form"
import { deleteCategory } from "@/lib/actions/categories"

type Category = { id: string; name: string; icon: string; color: string }

export function CategoryCard({ category }: { category: Category }) {
  const Icon =
    (Icons as unknown as Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>>)[
      category.icon
    ] ?? Tag

  return (
    <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
      <div
        className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0"
        style={{ backgroundColor: category.color + "22" }}
      >
        <Icon className="h-5 w-5" style={{ color: category.color }} />
      </div>
      <span className="flex-1 font-medium">{category.name}</span>
      <div className="flex items-center gap-1">
        <CategoryForm category={category} />
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            if (confirm("Supprimer cette catégorie ? Les transactions associées seront désassignées.")) {
              deleteCategory(category.id)
            }
          }}
        >
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </div>
    </div>
  )
}
