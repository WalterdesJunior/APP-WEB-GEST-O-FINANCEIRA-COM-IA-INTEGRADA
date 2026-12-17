"use client"

import { useMemo, useState } from "react"
import { ArrowDown, ArrowUp, PieChart, Search, WalletCards, type LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/layout/page-header"
import { MonthPicker } from "@/components/month/month-picker"
import { TransactionForm } from "@/components/transactions/transaction-form"
import { TransactionList, isPaid } from "@/components/transactions/transaction-list"
import { PendingChecklist } from "@/components/transactions/pending-checklist"
import { walletFor } from "@/lib/wallet"
import { Input } from "@/components/ui/input"
import { DashCard } from "@/components/dashboard/dash-card"
import { StatCard, TONES } from "@/components/dashboard/stat-card"
import type { Transaction } from "@/lib/types"
import { useFinance } from "@/lib/finance-context"
import { useMonth } from "@/lib/month-context"
import { monthLabel, monthOf, shiftMonth } from "@/lib/month"
import { formatCurrency } from "@/lib/store"
import { cn } from "@/lib/utils"

const sum = (list: Transaction[]) => list.reduce((s, t) => s + t.amount, 0)


function SectionHeader({
  icon: Icon,
  tone,
  title,
  total,
}: {
  icon: LucideIcon
  tone: "income" | "expense"
  title: string
  total: string
}) {
  return (
    <header className="mb-3 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-3 text-[17px] font-semibold text-white">
        <span className={cn("flex h-9 w-9 items-center justify-center rounded-full", TONES[tone])}>
          <Icon className="h-[18px] w-[18px]" strokeWidth={2.4} />
        </span>
        {title}
      </h2>
      <span
        className={cn(
          "whitespace-nowrap text-base font-bold",
          tone === "income" ? "text-[#2cc4b5]" : "text-[#ff5b6a]"
        )}
      >
        {total}
      </span>
    </header>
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
    <div className="mx-auto max-w-[1360px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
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

      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4" data-testid="month-summary">
        <StatCard
          className="col-span-2 xl:col-span-1"
          icon={WalletCards}
          label="Na carteira"
          value={formatCurrency(w.wallet)}
          valueClass={w.wallet < 0 ? "text-[#ff6b78]" : "text-white"}
          testId="wallet-total"
          note={`Veio de ${prevName}: ${formatCurrency(w.carried)}. Só conta o que você já marcou.`}
        />
        <StatCard
          icon={ArrowDown}
          tone="income"
          label="Já entrou"
          value={formatCurrency(w.receivedIn)}
          valueClass="text-[#2cc4b5]"
          testId="month-income"
          note={`de ${formatCurrency(totalIncome)} previsto`}
          progress={totalIncome > 0 ? (w.receivedIn / totalIncome) * 100 : 0}
        />
        <StatCard
          icon={ArrowUp}
          tone="expense"
          label="Já saiu"
          value={formatCurrency(w.paidOut)}
          valueClass="text-[#ff5b6a]"
          testId="month-expenses"
          note={`de ${formatCurrency(totalExpenses)} previsto`}
          progress={totalExpenses > 0 ? (w.paidOut / totalExpenses) * 100 : 0}
        />
        <StatCard
          className="col-span-2 xl:col-span-1"
          icon={PieChart}
          label="Renda gasta (previsto)"
          value={spentPct === null ? "—" : `${spentPct.toFixed(0)}%`}
          valueClass={spentPct !== null && spentPct > 100 ? "text-[#ff6b78]" : "text-white"}
          testId="spent-pct"
          note={
            w.pending.length > 0
              ? `Se tudo for marcado, fica com ${formatCurrency(w.forecast)}`
              : `Tudo marcado! Fecha o mês com ${formatCurrency(w.forecast)}`
          }
          noteTestId="forecast"
          progress={spentPct ?? 0}
          progressClass={
            spentPct !== null && spentPct > 100
              ? "bg-[#ef4b5a]"
              : spentPct !== null && spentPct > 80
              ? "bg-[#f5b04a]"
              : undefined
          }
        />
      </div>

      <PendingChecklist items={w.pending} onCheck={handleCheck} />

      {!emptyMonth && (
        <div className="relative mb-5">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#8e9a9c]" />
          <Input
            placeholder="Buscar neste mês..."
            aria-label="Buscar neste mês"
            className="h-12 rounded-xl border-white/[0.08] bg-[#0b1214] pl-12 text-[15px] dark:bg-[#0b1214]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <DashCard className="min-w-0">
          <div className="p-4 sm:p-5">
            <SectionHeader
              icon={ArrowDown}
              tone="income"
              title="Renda do mês"
              total={formatCurrency(sum(incomes))}
            />
            <TransactionList
              transactions={incomes}
              onDelete={handleDelete}
              onDeleteGroup={handleDeleteGroup}
              onTogglePaid={handleTogglePaid}
              onEdit={setEditing}
              emptyText={term ? "Nada encontrado" : 'Nenhuma entrada. Toque em "Recebi" para anotar.'}
            />
          </div>
        </DashCard>

        <DashCard className="min-w-0">
          <div className="p-4 sm:p-5">
            <SectionHeader
              icon={ArrowUp}
              tone="expense"
              title="Despesas do mês"
              total={formatCurrency(sum(expenses))}
            />
            <TransactionList
              transactions={expenses}
              onDelete={handleDelete}
              onDeleteGroup={handleDeleteGroup}
              onTogglePaid={handleTogglePaid}
              onEdit={setEditing}
              emptyText={term ? "Nada encontrado" : 'Nenhuma conta. Toque em "Gastei" para anotar.'}
            />
          </div>
        </DashCard>
      </div>

      {emptyMonth && (
        <p className="mt-6 text-center text-sm text-[#b4bfc1]">
          Nada lançado em {monthLabel(month)} ainda.
        </p>
      )}
    </div>
  )
}
