// components/budgets/budget-form.tsx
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { upsertBudget } from "@/lib/actions/budgets"
import { Plus } from "lucide-react"

type Category = { id: string; name: string }

export function BudgetForm({
  categories,
  month,
  year,
}: {
  categories: Category[]
  month: number
  year: number
}) {
  const [open, setOpen] = useState(false)
  const [categoryId, setCategoryId] = useState("")
  const [pending, setPending] = useState(false)

  async function handleSubmit(formData: FormData) {
    if (!categoryId) return
    setPending(true)
    try {
      await upsertBudget({
        categoryId,
        limit: parseFloat(formData.get("limit") as string),
        month,
        year,
      })
      setOpen(false)
      setCategoryId("")
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="default" />}>
        <Plus className="h-4 w-4 mr-2" />
        Définir un budget
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Définir un budget mensuel</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Catégorie</Label>
            <Select value={categoryId} onValueChange={(val) => setCategoryId(val ?? "")}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choisir une catégorie" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="limit">Limite mensuelle (€)</Label>
            <Input
              id="limit"
              name="limit"
              type="number"
              step="0.01"
              min="1"
              placeholder="500.00"
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={pending || !categoryId}>
            {pending ? "Enregistrement..." : "Enregistrer le budget"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
