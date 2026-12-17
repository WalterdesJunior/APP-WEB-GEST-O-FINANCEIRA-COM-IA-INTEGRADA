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

function Row({ label, value, tone }: { label: string; value: number; tone?: "income" | "expense" }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={cn(
          "font-medium",
          tone === "income" ? "text-primary" : tone === "expense" || value < 0 ? "text-destructive" : "text-foreground"
        )}
      >
        {formatCurrency(value)}
      </span>
    </div>
  )
}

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
  const balance = totalIncome - totalExpenses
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
    <div className="mx-auto max-w-5xl p-4 sm:p-6 lg:p-8">
      <PageHeader
        title="Controle do mes"
        description="Anote a renda e as contas do mes e marque quando pagar"
        action={<TransactionForm onSubmit={addTransaction} />}
      />

      <MonthPicker className="mb-4" />

      <Card className="mb-6 gap-3 border-border bg-card py-4 sm:py-5" data-testid="month-summary">
        <CardContent className="space-y-4 px-4 sm:px-6">
          <div className="grid grid-cols-3 gap-2 text-center sm:gap-4">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Renda do mes</p>
              <p className="truncate text-base font-bold text-primary sm:text-2xl" data-testid="month-income">
                {formatCurrency(totalIncome)}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Despesas</p>
              <p className="truncate text-base font-bold text-destructive sm:text-2xl" data-testid="month-expenses">
                {formatCurrency(totalExpenses)}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Saldo</p>
              <p
                className={cn(
                  "truncate text-base font-bold sm:text-2xl",
                  balance >= 0 ? "text-foreground" : "text-destructive"
                )}
                data-testid="month-balance"
              >
                {formatCurrency(balance)}
              </p>
            </div>
          </div>

          {spentPct !== null && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Porcentagem da renda gasta</span>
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

          <div className="space-y-1.5 border-t border-border pt-3 text-sm" data-testid="wallet">
            <Row label={`Veio de ${prevName}`} value={w.carried} />
            <Row label="Ja entrou" value={w.receivedIn} tone="income" />
            <Row label="Ja saiu" value={-w.paidOut} tone="expense" />
            <div className="flex justify-between gap-2 border-t border-border pt-1.5 text-base">
              <span className="font-semibold text-foreground">Na carteira</span>
              <span
                className={cn("font-bold", w.wallet < 0 ? "text-destructive" : "text-primary")}
                data-testid="wallet-total"
              >
                {formatCurrency(w.wallet)}
              </span>
            </div>
            {w.pending.length > 0 && (
              <p className="flex justify-between gap-2 text-xs text-muted-foreground" data-testid="forecast">
                <span>Se tudo do checklist for marcado, fica</span>
                <span className="font-medium text-foreground">{formatCurrency(w.forecast)}</span>
              </p>
            )}
          </div>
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
        <section>
          <header className="mb-2 flex items-baseline justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-primary">Renda mensal</h2>
            <span className="text-sm font-semibold text-primary">{formatCurrency(sum(incomes))}</span>
          </header>
          <TransactionList
            transactions={incomes}
            onDelete={handleDelete}
            onDeleteGroup={handleDeleteGroup}
            onTogglePaid={handleTogglePaid}
            emptyText={term ? "Nada encontrado" : 'Nenhuma entrada. Toque em "Recebi" para anotar.'}
          />
        </section>

        <section>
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
