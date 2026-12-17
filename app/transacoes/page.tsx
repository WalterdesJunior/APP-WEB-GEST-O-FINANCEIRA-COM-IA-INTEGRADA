"use client"

import { useMemo, useState } from "react"
import { Search } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/layout/page-header"
import { MonthPicker } from "@/components/month/month-picker"
import { TransactionForm } from "@/components/transactions/transaction-form"
import { TransactionList, isPaid } from "@/components/transactions/transaction-list"
import { PendingChecklist } from "@/components/transactions/pending-checklist"
import { walletFor } from "@/lib/wallet"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Transaction } from "@/lib/types"
import { useFinance } from "@/lib/finance-context"
import { useMonth } from "@/lib/month-context"
import { monthLabel, monthOf, shiftMonth } from "@/lib/month"
import { formatCurrency } from "@/lib/store"
import { cn } from "@/lib/utils"

const sum = (list: Transaction[]) => list.reduce((s, t) => s + t.amount, 0)


export default function MesPage() {
  const {
    transactions,
    addTransaction,
    deleteTransaction,
    deleteInstallmentGroup,
    restoreTransactions,
    setPaid,
  } = useFinance()
  const { month } = useMonth()
  const [searchTerm, setSearchTerm] = useState("")
  const [editing, setEditing] = useState<Transaction | null>(null)

  const monthTx = useMemo(
    () => transactions.filter((t) => monthOf(t.date) === month),
    [transactions, month]
  )

  const term = searchTerm.trim().toLowerCase()
  const visible = term
    ? monthTx.filter((t) => t.description.toLowerCase().includes(term))
    : monthTx
  const incomes = visible.filter((t) => t.type === "income")
  const expenses = visible.filter((t) => t.type === "expense")

  // Resumo do mes (sempre do mes inteiro, sem a busca)
  const allIncome = monthTx.filter((t) => t.type === "income")
  const allExpenses = monthTx.filter((t) => t.type === "expense")
  const totalIncome = sum(allIncome)
  const totalExpenses = sum(allExpenses)
  const spentPct = totalIncome > 0 ? (totalExpenses / totalIncome) * 100 : null
  // Carteira: so conta o que foi marcado; o resto fica no checklist
  const w = useMemo(() => walletFor(transactions, month), [transactions, month])
  const prevName = monthLabel(shiftMonth(month, -1)).split(" ")[0]

  const undoToast = (title: string, description: string, removed: Transaction[]) => {
    toast(title, {
      description,
      action: { label: "Desfazer", onClick: () => restoreTransactions(removed) },
    })
  }

  const handleDelete = (t: Transaction) => {
    deleteTransaction(t.id)
    undoToast("Lancamento excluido", t.description, [t])
  }

  const handleDeleteGroup = (t: Transaction) => {
    if (!t.installmentGroup) return handleDelete(t)
    const removed = transactions.filter((x) => x.installmentGroup === t.installmentGroup)
    deleteInstallmentGroup(t.installmentGroup)
    undoToast(`${removed.length} lancamentos excluidos`, t.description, removed)
  }

  const handleTogglePaid = (t: Transaction) => setPaid(t.id, !isPaid(t))

  const handleCheck = (t: Transaction) => {
    setPaid(t.id, true)
    toast.success(
      t.type === "income"
        ? `${t.description}: entrou na carteira`
        : `${t.description}: pago, saiu da carteira`,
      { action: { label: "Desfazer", onClick: () => setPaid(t.id, false) } }
    )
  }

  const emptyMonth = monthTx.length === 0

  return (
    <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <PageHeader
        title="Controle do mês"
        description="Anote a renda e as contas do mês e marque quando pagar."
        action={
          <>
            <TransactionForm
              onSubmit={addTransaction}
              editing={editing}
              onEditClose={() => setEditing(null)}
              onDelete={handleDelete}
              onDeleteGroup={handleDeleteGroup}
            />
            <MonthPicker className="sm:min-w-52" />
          </>
        }
      />

      <Card className="mb-6 gap-3 border-border bg-card py-4 sm:py-5" data-testid="month-summary">
        <CardContent className="space-y-4 px-4 sm:px-6">
          <div data-testid="wallet">
            <p className="text-sm text-muted-foreground">Na carteira</p>
            <p
              className={cn(
                "text-3xl font-bold tracking-tight sm:text-4xl",
                w.wallet < 0 ? "text-destructive" : "text-foreground"
              )}
              data-testid="wallet-total"
            >
              {formatCurrency(w.wallet)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Veio de {prevName}: {formatCurrency(w.carried)}. So conta o que voce ja marcou.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-border pt-3">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Ja entrou</p>
              <p className="truncate text-lg font-bold text-primary sm:text-xl" data-testid="month-income">
                {formatCurrency(w.receivedIn)}
              </p>
              <p className="truncate text-xs text-muted-foreground">de {formatCurrency(totalIncome)} previsto</p>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Ja saiu</p>
              <p className="truncate text-lg font-bold text-destructive sm:text-xl" data-testid="month-expenses">
                {formatCurrency(w.paidOut)}
              </p>
              <p className="truncate text-xs text-muted-foreground">de {formatCurrency(totalExpenses)} previsto</p>
            </div>
          </div>

          {spentPct !== null && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Porcentagem da renda gasta (previsto)</span>
                <span
                  className={cn(
                    "font-semibold",
                    spentPct > 100 ? "text-destructive" : spentPct > 80 ? "text-amber-400" : "text-primary"
                  )}
                  data-testid="spent-pct"
                >
                  {spentPct.toFixed(0)}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-secondary">
                <div
                  className={cn(
                    "h-full rounded-full",
                    spentPct > 100 ? "bg-destructive" : spentPct > 80 ? "bg-amber-400" : "bg-primary"
                  )}
                  style={{ width: `${Math.min(spentPct, 100)}%` }}
                />
              </div>
            </div>
          )}

          {w.pending.length > 0 && (
            <p
              className="flex justify-between gap-2 border-t border-border pt-3 text-sm text-muted-foreground"
              data-testid="forecast"
            >
              <span>Se tudo do checklist for marcado, fica</span>
              <span className={cn("font-semibold", w.forecast < 0 ? "text-destructive" : "text-foreground")}>
                {formatCurrency(w.forecast)}
              </span>
            </p>
          )}
        </CardContent>
      </Card>

      <PendingChecklist items={w.pending} onCheck={handleCheck} />

      {!emptyMonth && (
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar neste mes..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="min-w-0">
          <header className="mb-2 flex items-baseline justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-primary">Renda mensal</h2>
            <span className="text-sm font-semibold text-primary">{formatCurrency(sum(incomes))}</span>
          </header>
          <TransactionList
            transactions={incomes}
            onDelete={handleDelete}
            onDeleteGroup={handleDeleteGroup}
            onTogglePaid={handleTogglePaid}
            onEdit={setEditing}
            emptyText={term ? "Nada encontrado" : 'Nenhuma entrada. Toque em "Recebi" para anotar.'}
          />
        </section>

        <section className="min-w-0">
          <header className="mb-2 flex items-baseline justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-destructive">
              Despesas mensais
            </h2>
            <span className="text-sm font-semibold text-destructive">{formatCurrency(sum(expenses))}</span>
          </header>
          <TransactionList
            transactions={expenses}
            onDelete={handleDelete}
            onDeleteGroup={handleDeleteGroup}
            onTogglePaid={handleTogglePaid}
            onEdit={setEditing}
            emptyText={term ? "Nada encontrado" : 'Nenhuma conta. Toque em "Gastei" para anotar.'}
          />
        </section>
      </div>

      {emptyMonth && (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Nada lancado em {monthLabel(month)} ainda.
        </p>
      )}
    </div>
  )
}
