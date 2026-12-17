"use client"

import { useState } from "react"
import { ArrowDownLeft, ArrowUpRight, Repeat, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { categoryLabels, type Transaction } from "@/lib/types"
import { formatCurrency, formatDate } from "@/lib/store"
import { cn } from "@/lib/utils"

interface TransactionListProps {
  transactions: Transaction[]
  onDelete: (transaction: Transaction) => void
  onDeleteGroup: (transaction: Transaction) => void
  emptyText?: string
}

/** "Parcela 2/3" (gasto) ou "Mensal 2/12" (entrada que se repete) */
export function installmentLabel(t: Transaction): string | null {
  if (!t.installmentGroup || !t.installmentNumber || !t.installmentTotal) return null
  const prefix = t.type === "income" ? "Mensal" : "Parcela"
  return `${prefix} ${t.installmentNumber}/${t.installmentTotal}`
}

export function TransactionList({
  transactions,
  onDelete,
  onDeleteGroup,
  emptyText = "Nenhuma transacao neste mes",
}: TransactionListProps) {
  const [pending, setPending] = useState<Transaction | null>(null)

  const sortedTransactions = [...transactions].sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
  )

  const askDelete = (t: Transaction) => {
    if (t.installmentGroup) setPending(t)
    else onDelete(t)
  }

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-12 text-center">
        <p className="text-muted-foreground">{emptyText}</p>
        <p className="text-sm text-muted-foreground">Use os botoes Recebi ou Gastei para lancar</p>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-2">
        {sortedTransactions.map((transaction) => {
          const label = installmentLabel(transaction)
          return (
            <div
              key={transaction.id}
              data-testid="transaction-item"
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
                  <p className="truncate font-medium text-foreground">{transaction.description}</p>
                  <p className="flex flex-wrap items-center gap-x-1 text-sm text-muted-foreground">
                    <span>
                      {categoryLabels[transaction.category] ?? transaction.category} •{" "}
                      {formatDate(transaction.date)}
                    </span>
                    {label && (
                      <span className="inline-flex items-center gap-1 rounded bg-secondary px-1.5 py-0.5 text-xs font-medium text-foreground">
                        <Repeat className="h-3 w-3" />
                        {label}
                      </span>
                    )}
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
                  onClick={() => askDelete(transaction)}
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Excluir {transaction.description}</span>
                </Button>
              </div>
            </div>
          )
        })}
      </div>

      <AlertDialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir &quot;{pending?.description}&quot;?</AlertDialogTitle>
            <AlertDialogDescription>
              {pending?.type === "income"
                ? `Este lancamento se repete por ${pending?.installmentTotal} meses.`
                : `Esta compra foi parcelada em ${pending?.installmentTotal}x.`}{" "}
              Quer apagar so este mes ou todos?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <Button
              variant="outline"
              onClick={() => {
                if (pending) onDelete(pending)
                setPending(null)
              }}
            >
              So este mes
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (pending) onDeleteGroup(pending)
                setPending(null)
              }}
            >
              {pending?.type === "income" ? "Todos os meses" : "Todas as parcelas"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
