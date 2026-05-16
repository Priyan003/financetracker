// components/transactions/transaction-form.tsx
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
import { createTransaction, updateTransaction } from "@/lib/actions/transactions"
import { Plus, Pencil } from "lucide-react"
import { cn } from "@/lib/utils"

type Category = { id: string; name: string; color: string }
type Transaction = {
  id: string
  amount: number
  type: string
  description: string
  date: Date
  categoryId: string | null
}

export function TransactionForm({
  transaction,
  categories,
}: {
  transaction?: Transaction
  categories: Category[]
}) {
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<"income" | "expense">(
    (transaction?.type as "income" | "expense") ?? "expense"
  )
  const [categoryId, setCategoryId] = useState<string | null>(
    transaction?.categoryId ?? null
  )
  const [pending, setPending] = useState(false)

  const today = new Date().toISOString().split("T")[0]

  async function handleSubmit(formData: FormData) {
    setPending(true)
    try {
      const data = {
        amount: parseFloat(formData.get("amount") as string),
        type,
        description: formData.get("description") as string,
        date: formData.get("date") as string,
        categoryId: categoryId ?? undefined,
      }
      if (transaction) {
        await updateTransaction(transaction.id, data)
      } else {
        await createTransaction(data)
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
          transaction ? (
            <Button variant="ghost" size="icon" />
          ) : (
            <Button variant="default" />
          )
        }
      >
        {transaction ? (
          <Pencil className="h-4 w-4" />
        ) : (
          <>
            <Plus className="h-4 w-4 mr-2" />
            Nouvelle transaction
          </>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {transaction ? "Modifier" : "Nouvelle"} transaction
          </DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setType("expense")}
              className={cn(
                "py-2 rounded-lg text-sm font-medium border transition-colors",
                type === "expense"
                  ? "bg-destructive/10 text-destructive border-destructive/30"
                  : "border-border hover:bg-accent"
              )}
            >
              Dépense
            </button>
            <button
              type="button"
              onClick={() => setType("income")}
              className={cn(
                "py-2 rounded-lg text-sm font-medium border transition-colors",
                type === "income"
                  ? "bg-primary/10 text-primary border-primary/30"
                  : "border-border hover:bg-accent"
              )}
            >
              Revenu
            </button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Montant (€)</Label>
            <Input
              id="amount"
              name="amount"
              type="number"
              step="0.01"
              min="0"
              defaultValue={transaction?.amount}
              placeholder="0.00"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              name="description"
              defaultValue={transaction?.description}
              placeholder="Ex: Courses Lidl"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              name="date"
              type="date"
              defaultValue={
                transaction
                  ? new Date(transaction.date).toISOString().split("T")[0]
                  : today
              }
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Catégorie (optionnel)</Label>
            <Select
              value={categoryId ?? undefined}
              onValueChange={(val) => setCategoryId(val ?? null)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sélectionner une catégorie" />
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

          <Button type="submit" className="w-full" disabled={pending}>
            {pending
              ? "Enregistrement..."
              : transaction
              ? "Mettre à jour"
              : "Ajouter"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
