"use client"

import { useMemo, useState } from "react"
import { Search } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/layout/page-header"
import { MonthPicker } from "@/components/month/month-picker"
import { TransactionForm } from "@/components/transactions/transaction-form"
import { TransactionList, isPaid } from "@/components/transactions/transaction-list"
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
  // Carteira: o que sobrou dos meses anteriores passa para este mes
  const carried = useMemo(
    () =>
      transactions
        .filter((t) => monthOf(t.date) < month)
        .reduce((s, t) => s + (t.type === "income" ? t.amount : -t.amount), 0),
    [transactions, month]
  )
  const wallet = carried + balance
  const prevName = monthLabel(shiftMonth(month, -1)).split(" ")[0]
  const monthName = monthLabel(month).split(" ")[0]
  const toPay = allExpenses.filter((t) => !isPaid(t))
  const toReceive = allIncome.filter((t) => !isPaid(t))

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
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Veio de {prevName}</span>
              <span className={cn("font-medium", carried < 0 ? "text-destructive" : "text-foreground")}>
                {formatCurrency(carried)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">+ Saldo de {monthName}</span>
              <span className={cn("font-medium", balance < 0 ? "text-destructive" : "text-foreground")}>
                {formatCurrency(balance)}
              </span>
            </div>
            <div className="flex justify-between gap-2 text-base">
              <span className="font-semibold text-foreground">Na carteira no fim do mes</span>
              <span
                className={cn("font-bold", wallet < 0 ? "text-destructive" : "text-primary")}
                data-testid="wallet-total"
              >
                {formatCurrency(wallet)}
              </span>
            </div>
          </div>

          {(toPay.length > 0 || toReceive.length > 0) && (
            <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-3 text-xs sm:text-sm">
              {toPay.length > 0 && (
                <p data-testid="to-pay">
                  <span className="text-muted-foreground">Falta pagar: </span>
                  <span className="font-semibold text-amber-400">
                    {formatCurrency(sum(toPay))} ({toPay.length} {toPay.length === 1 ? "conta" : "contas"})
                  </span>
                </p>
              )}
              {toReceive.length > 0 && (
                <p>
                  <span className="text-muted-foreground">Falta receber: </span>
                  <span className="font-semibold text-foreground">{formatCurrency(sum(toReceive))}</span>
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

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
