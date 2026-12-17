"use client"

import { useMemo } from "react"
import { BalanceCard } from "@/components/dashboard/balance-card"
import { ExpenseChart } from "@/components/dashboard/expense-chart"
import { MonthlyChart } from "@/components/dashboard/monthly-chart"
import { RecentTransactions } from "@/components/dashboard/recent-transactions"
import { GoalsPreview } from "@/components/dashboard/goals-preview"
import { InsightsPreview } from "@/components/dashboard/insights-preview"
import { PageHeader } from "@/components/layout/page-header"
import { MonthPicker } from "@/components/month/month-picker"
import { TransactionForm } from "@/components/transactions/transaction-form"
import { useFinance } from "@/lib/finance-context"
import { useMonth } from "@/lib/month-context"
import { monthLabel, monthOf } from "@/lib/month"
import {
  calculateBalance,
  calculateTotalIncome,
  calculateTotalExpenses,
  formatCurrency,
  generateInsights,
  getExpensesByCategory,
  getMonthlySummary,
} from "@/lib/store"

export default function DashboardPage() {
  const { transactions, goals, addTransaction } = useFinance()
  const { month } = useMonth()

  const summary = useMemo(() => {
    const monthTx = transactions.filter((t) => monthOf(t.date) === month)
    // Tudo o que entrou e saiu ate o fim do mes escolhido
    const untilMonth = transactions.filter((t) => monthOf(t.date) <= month)
    return {
      monthTx,
      balance: calculateBalance(monthTx),
      income: calculateTotalIncome(monthTx),
      expenses: calculateTotalExpenses(monthTx),
      accumulated: calculateBalance(untilMonth),
      byCategory: getExpensesByCategory(monthTx),
      monthly: getMonthlySummary(transactions, 6, month),
      insights: generateInsights(monthTx, goals),
    }
  }, [transactions, goals, month])

  const name = monthLabel(month).split(" ")[0]

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <PageHeader
        title="Dashboard"
        description="Resumo do mes: o que entrou, o que saiu e quanto sobrou."
        action={<TransactionForm onSubmit={addTransaction} />}
      />

      <MonthPicker className="mb-4" />

      <div className="grid gap-4 md:gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <BalanceCard
            title={`Sobrou em ${name}`}
            balance={summary.balance}
            income={summary.income}
            expenses={summary.expenses}
            footnote={`Acumulado ate ${name}: ${formatCurrency(summary.accumulated)}`}
          />
        </div>
        <div className="lg:col-span-1">
          <InsightsPreview insights={summary.insights} />
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:mt-6 md:gap-6 xl:grid-cols-2">
        <ExpenseChart data={summary.byCategory} />
        <MonthlyChart data={summary.monthly} />
      </div>

      <div className="mt-4 grid gap-4 md:mt-6 md:gap-6 xl:grid-cols-2">
        <RecentTransactions transactions={summary.monthTx} title={`Lancamentos de ${name}`} />
        <GoalsPreview goals={goals} />
      </div>
    </div>
  )
}
