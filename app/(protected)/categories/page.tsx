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
          <p className="text-muted-foreground text-sm">
            Organisez vos dépenses par catégorie
          </p>
        </div>
        <CategoryForm />
      </div>

      {categories.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card p-12 text-center">
          <p className="text-muted-foreground">
            Aucune catégorie. Créez-en une pour commencer.
          </p>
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
