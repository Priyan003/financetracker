// components/categories/category-form.tsx
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { createCategory, updateCategory } from "@/lib/actions/categories"
import { Plus, Pencil } from "lucide-react"

const COLORS = [
  "#9b99fe",
  "#2bc8b7",
  "#f59e0b",
  "#ef4444",
  "#10b981",
  "#3b82f6",
  "#8b5cf6",
  "#f43f5e",
]
const ICONS = [
  "ShoppingCart",
  "Car",
  "Home",
  "Coffee",
  "Gamepad2",
  "Heart",
  "Briefcase",
  "Plane",
  "Utensils",
  "Shirt",
]

type Category = { id: string; name: string; icon: string; color: string }

export function CategoryForm({ category }: { category?: Category }) {
  const [open, setOpen] = useState(false)
  const [color, setColor] = useState(category?.color ?? "#9b99fe")
  const [icon, setIcon] = useState(category?.icon ?? "ShoppingCart")
  const [pending, setPending] = useState(false)

  async function handleSubmit(formData: FormData) {
    setPending(true)
    const data = {
      name: formData.get("name") as string,
      icon,
      color,
    }
    try {
      if (category) {
        await updateCategory(category.id, data)
      } else {
        await createCategory(data)
      }
      setOpen(false)
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          category ? (
            <Button variant="ghost" size="icon" />
          ) : (
            <Button variant="default" />
          )
        }
      >
        {category ? (
          <Pencil className="h-4 w-4" />
        ) : (
          <>
            <Plus className="h-4 w-4 mr-2" />
            Nouvelle catégorie
          </>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {category ? "Modifier" : "Nouvelle"} catégorie
          </DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nom</Label>
            <Input
              id="name"
              name="name"
              defaultValue={category?.name}
              placeholder="Alimentation"
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Couleur</Label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="h-7 w-7 rounded-full transition-transform hover:scale-110"
                  style={{
                    backgroundColor: c,
                    outline: color === c ? "2px solid white" : "none",
                    outlineOffset: "2px",
                    boxShadow: color === c ? `0 0 0 4px ${c}44` : "none",
                  }}
                />
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Icône</Label>
            <div className="flex gap-2 flex-wrap">
              {ICONS.map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIcon(i)}
                  className={`px-2 py-1 rounded text-xs border transition-colors ${
                    icon === i
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border hover:bg-accent"
                  }`}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={pending}>
            {pending
              ? "Enregistrement..."
              : category
              ? "Mettre à jour"
              : "Créer"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
