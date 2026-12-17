"use client"

import { Check, ListChecks } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Transaction } from "@/lib/types"
import { formatCurrency, parseLocalDate, todayISO } from "@/lib/store"
import { cn } from "@/lib/utils"

interface PendingChecklistProps {
  /** Lancamentos ainda nao marcados */
  items: Transaction[]
  onCheck: (transaction: Transaction) => void
}

/**
 * Checklist do mes: o que ainda nao entrou ou nao foi pago.
 * Ao marcar, o valor passa a contar na carteira.
 */
export function PendingChecklist({ items, onCheck }: PendingChecklistProps) {
  if (items.length === 0) return null
  const today = todayISO()

  return (
    <Card className="mb-6 gap-3 border-amber-500/30 bg-card py-4" data-testid="checklist">
      <CardHeader className="px-4 sm:px-6">
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <ListChecks className="h-5 w-5 text-amber-400" />
          Para marcar ({items.length})
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Marque quando o dinheiro entrar ou quando pagar. So o que esta marcado conta na carteira.
        </p>
      </CardHeader>
      <CardContent className="space-y-1 px-2 sm:px-4">
        {items.map((t) => {
          const income = t.type === "income"
          const late = t.date < today
          const day = parseLocalDate(t.date).getDate()
          return (
            <button
              key={t.id}
              type="button"
              role="checkbox"
              aria-checked={false}
              aria-label={`Marcar ${t.description} como ${income ? "recebido" : "pago"}`}
              onClick={() => onCheck(t)}
              className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-secondary/60 active:bg-secondary"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-2 border-muted-foreground/60 text-transparent">
                <Check className="h-4 w-4" strokeWidth={3} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-foreground">{t.description}</span>
                <span className={cn("text-xs", late ? "text-destructive" : "text-muted-foreground")}>
                  Dia {day} · {late ? "atrasada" : income ? "a receber" : "a pagar"}
                </span>
              </span>
              <span className={cn("shrink-0 text-sm font-semibold", income ? "text-primary" : "text-destructive")}>
                {income ? "+" : "-"}
                {formatCurrency(t.amount)}
              </span>
            </button>
          )
        })}
      </CardContent>
    </Card>
  )
}
