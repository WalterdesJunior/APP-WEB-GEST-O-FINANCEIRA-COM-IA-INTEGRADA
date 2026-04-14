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
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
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
          className="flex items-center justify-between rounded-lg bg-card border border-border p-4 transition-colors hover:bg-secondary/50"
        >
          <div className="flex items-center gap-4">
            <div
              className={cn(
                "flex h-12 w-12 items-center justify-center rounded-full",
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
            <div>
              <p className="font-medium text-foreground">
                {transaction.description}
              </p>
              <p className="text-sm text-muted-foreground">
                {categoryLabels[transaction.category]} • {formatDate(transaction.date)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <p
              className={cn(
                "text-lg font-semibold",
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
