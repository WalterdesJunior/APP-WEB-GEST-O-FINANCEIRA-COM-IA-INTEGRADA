"use client"

import { ArrowDownLeft, ArrowUpRight, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { categoryLabels, type Transaction } from "@/lib/types"
import { formatCurrency, formatDate } from "@/lib/store"
import { cn } from "@/lib/utils"

interface TransactionListProps {
  transactions: Transaction[]
  onDelete: (id: string) => void
}

export function TransactionList({ transactions, onDelete }: TransactionListProps) {
  const sortedTransactions = [...transactions].sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
  )

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-12">
        <p className="text-muted-foreground">Nenhuma transacao encontrada</p>
        <p className="text-sm text-muted-foreground">
          Adicione sua primeira transacao
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {sortedTransactions.map((transaction) => (
        <div
          key={transaction.id}
          className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card p-3 transition-colors hover:bg-secondary/50 sm:gap-4 sm:p-4"
        >
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <div
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full sm:h-12 sm:w-12",
                transaction.type === "income"
                  ? "bg-primary/20 text-primary"
                  : "bg-destructive/20 text-destructive"
              )}
            >
              {transaction.type === "income" ? (
                <ArrowDownLeft className="h-5 w-5" />
              ) : (
                <ArrowUpRight className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">
                {transaction.description}
              </p>
              <p className="truncate text-sm text-muted-foreground">
                {categoryLabels[transaction.category]} • {formatDate(transaction.date)}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-4">
            <p
              className={cn(
                "text-sm font-semibold sm:text-lg",
                transaction.type === "income" ? "text-primary" : "text-destructive"
              )}
            >
              {transaction.type === "income" ? "+" : "-"}
              {formatCurrency(transaction.amount)}
            </p>
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive"
              onClick={() => onDelete(transaction.id)}
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Excluir transacao</span>
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
}
