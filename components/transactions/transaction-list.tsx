"use client"

import { useState } from "react"
import { Check, Pencil, Repeat, Trash2 } from "lucide-react"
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
import { formatCurrency, parseLocalDate, todayISO } from "@/lib/store"
import { cn } from "@/lib/utils"

interface TransactionListProps {
  transactions: Transaction[]
  onDelete: (transaction: Transaction) => void
  onDeleteGroup: (transaction: Transaction) => void
  /** Marca/desmarca como pago (o "OK" da planilha) */
  onTogglePaid: (transaction: Transaction) => void
  /** Abre a edicao do lancamento */
  onEdit: (transaction: Transaction) => void
  emptyText?: string
}

/** "Parcela 2/3" (compra parcelada) ou "Mensal 2/12" (conta fixa / renda todo mes) */
export function installmentLabel(t: Transaction): string | null {
  if (!t.installmentGroup || !t.installmentNumber || !t.installmentTotal) return null
  const mensal = t.recurrence === "mensal" || (!t.recurrence && t.type === "income")
  return `${mensal ? "Mensal" : "Parcela"} ${t.installmentNumber}/${t.installmentTotal}`
}

export const isPaid = (t: Transaction) => t.paid !== false

/** Ordem da planilha: por dia do mes, depois pela ordem em que foi lancado. */
export const byDay = (a: Transaction, b: Transaction) =>
  a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt)

export function TransactionList({
  transactions,
  onDelete,
  onDeleteGroup,
  onTogglePaid,
  onEdit,
  emptyText = "Nada lancado",
}: TransactionListProps) {
  const [pending, setPending] = useState<Transaction | null>(null)
  const today = todayISO()

  const askDelete = (t: Transaction) => {
    if (t.installmentGroup) setPending(t)
    else onDelete(t)
  }

  if (transactions.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border py-6 text-center text-sm text-muted-foreground">
        {emptyText}
      </p>
    )
  }

  const isMensal = pending?.recurrence === "mensal" || pending?.type === "income"

  return (
    <>
      <div className="space-y-2">
        {[...transactions].sort(byDay).map((t) => {
          const label = installmentLabel(t)
          const paid = isPaid(t)
          const income = t.type === "income"
          const late = !paid && t.date < today
          const day = parseLocalDate(t.date).getDate()
          return (
            <div
              key={t.id}
              data-testid="transaction-item"
              className={cn(
                "flex items-center justify-between gap-2 rounded-lg border bg-card p-2.5 transition-colors sm:gap-4 sm:p-3",
                late ? "border-destructive/50" : "border-border"
              )}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={paid}
                  aria-label={`${paid ? "Desmarcar" : "Marcar"} ${t.description} como ${income ? "recebido" : "pago"}`}
                  onClick={() => onTogglePaid(t)}
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                    paid
                      ? income
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-primary bg-primary/90 text-primary-foreground"
                      : "border-muted-foreground/50 text-transparent hover:border-primary hover:text-primary/50"
                  )}
                >
                  <Check className="h-5 w-5" strokeWidth={3} />
                </button>
                <div className="flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-md bg-secondary leading-none">
                  <span className="text-[10px] uppercase text-muted-foreground">dia</span>
                  <span className="text-sm font-semibold text-foreground">{day}</span>
                </div>
                <button
                  type="button"
                  className="min-w-0 flex-1 text-left"
                  onClick={() => onEdit(t)}
                  aria-label={`Editar ${t.description}`}
                >
                  <span
                    className={cn("block truncate font-medium", paid ? "text-foreground" : "text-foreground/90")}
                  >
                    {t.description}
                  </span>
                  <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted-foreground">
                    <span>{categoryLabels[t.category] ?? t.category}</span>
                    {label && (
                      <span className="inline-flex items-center gap-1 rounded bg-secondary px-1.5 py-0.5 font-medium text-foreground">
                        <Repeat className="h-3 w-3" />
                        {label}
                      </span>
                    )}
                    {!paid && (
                      <span
                        className={cn(
                          "rounded px-1.5 py-0.5 font-medium",
                          late ? "bg-destructive/20 text-destructive" : "bg-amber-500/15 text-amber-400"
                        )}
                      >
                        {late ? "Atrasada" : income ? "A receber" : "A pagar"}
                      </span>
                    )}
                  </span>
                </button>
              </div>

              <div className="flex shrink-0 items-center gap-0.5 sm:gap-3">
                <p
                  className={cn(
                    "text-sm font-semibold sm:text-base",
                    income ? "text-primary" : "text-destructive",
                    !paid && "opacity-70"
                  )}
                >
                  {income ? "+" : "-"}
                  {formatCurrency(t.amount)}
                </p>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                  onClick={() => onEdit(t)}
                >
                  <Pencil className="h-4 w-4" />
                  <span className="sr-only">Editar {t.description}</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="hidden h-8 w-8 text-muted-foreground hover:text-destructive sm:inline-flex"
                  onClick={() => askDelete(t)}
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Excluir {t.description}</span>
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
              {isMensal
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
              {isMensal ? "Todos os meses" : "Todas as parcelas"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
