"use client"

import { useMemo, useState } from "react"
import { BalanceCard } from "@/components/dashboard/balance-card"
import { ExpenseChart } from "@/components/dashboard/expense-chart"
import { MonthlyChart, type MonthBar } from "@/components/dashboard/monthly-chart"
import { RecentTransactions } from "@/components/dashboard/recent-transactions"
import { GoalsPreview } from "@/components/dashboard/goals-preview"
import { InsightsPreview } from "@/components/dashboard/insights-preview"
import { PageHeader } from "@/components/layout/page-header"
import { MonthPicker } from "@/components/month/month-picker"
import { TransactionForm } from "@/components/transactions/transaction-form"
import { useTransactionActions } from "@/components/transactions/use-transaction-actions"
import { useFinance } from "@/lib/finance-context"
import { useMonth } from "@/lib/month-context"
import { walletFor } from "@/lib/wallet"
import { monthLabel, monthOf, monthShortLabel, shiftMonth } from "@/lib/month"
import type { Transaction } from "@/lib/types"
import {
  calculateTotalIncome,
  calculateTotalExpenses,
  generateInsights,
  getExpensesByCategory,
} from "@/lib/store"

export default function DashboardPage() {
  const { transactions, goals, addTransaction } = useFinance()
  const { month, setMonth } = useMonth()
  const { handleDelete, handleDeleteGroup, handleTogglePaid } = useTransactionActions()
  const [editing, setEditing] = useState<Transaction | null>(null)

  const summary = useMemo(() => {
    const monthTx = transactions.filter((t) => monthOf(t.date) === month)
    return {
      monthTx,
      income: calculateTotalIncome(monthTx),
      expenses: calculateTotalExpenses(monthTx),
      wallet: walletFor(transactions, month),
      byCategory: getExpensesByCategory(monthTx),
      // 2 meses antes e 3 depois do mes escolhido (mostra as contas ja anotadas)
      monthly: Array.from({ length: 6 }, (_, i): MonthBar => {
        const key = shiftMonth(month, i - 2)
        const tx = transactions.filter((t) => monthOf(t.date) === key)
        return {
          key,
          label: monthShortLabel(key),
          income: calculateTotalIncome(tx),
          expenses: calculateTotalExpenses(tx),
        }
      }),
      insights: generateInsights(monthTx, goals),
    }
  }, [transactions, goals, month])

  const name = monthLabel(month).split(" ")[0]

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <PageHeader
        title="Dashboard"
        description="Resumo do mês: acompanhe suas finanças de forma simples e inteligente."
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

      <div className="grid gap-5 min-[1400px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <BalanceCard
          wallet={summary.wallet}
          plannedIncome={summary.income}
          plannedExpenses={summary.expenses}
        />
        <InsightsPreview insights={summary.insights} />
      </div>

      <div className="mt-5 grid gap-5 min-[1400px]:grid-cols-[minmax(0,0.78fr)_minmax(0,1fr)]">
        <ExpenseChart data={summary.byCategory} />
        <MonthlyChart data={summary.monthly} selected={month} onSelect={setMonth} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <RecentTransactions
          transactions={summary.monthTx}
          title={`Lançamentos de ${name}`}
          onEdit={setEditing}
          onTogglePaid={handleTogglePaid}
        />
        <GoalsPreview goals={goals} />
      </div>
    </div>
  )
}
