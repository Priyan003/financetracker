// components/dashboard/kpi-card.tsx
import { type LucideIcon } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { cn } from "@/lib/utils"

type KpiCardProps = {
  label: string
  amount: number
  icon: LucideIcon
  variant: "default" | "income" | "expense"
}

export function KpiCard({ label, amount, icon: Icon, variant }: KpiCardProps) {
  const styles = {
    default: { border: "border-l-primary", text: "text-primary", bg: "bg-primary/10" },
    income: { border: "border-l-[#2bc8b7]", text: "text-[#2bc8b7]", bg: "bg-[#2bc8b7]/10" },
    expense: { border: "border-l-destructive", text: "text-destructive", bg: "bg-destructive/10" },
  }

  const s = styles[variant]

  return (
    <div className={cn("rounded-xl border border-l-4 bg-card p-5 flex items-center gap-4", s.border)}>
      <div className={cn("rounded-lg p-2", s.bg)}>
        <Icon className={cn("h-5 w-5", s.text)} />
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-xl font-semibold">{formatCurrency(amount)}</p>
      </div>
    </div>
  )
}
