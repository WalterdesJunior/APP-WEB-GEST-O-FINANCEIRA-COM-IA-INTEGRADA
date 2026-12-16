"use client"

import { useMemo } from "react"
import { BalanceCard } from "@/components/dashboard/balance-card"
import { ExpenseChart } from "@/components/dashboard/expense-chart"
import { MonthlyChart } from "@/components/dashboard/monthly-chart"
import { RecentTransactions } from "@/components/dashboard/recent-transactions"
import { GoalsPreview } from "@/components/dashboard/goals-preview"
import { InsightsPreview } from "@/components/dashboard/insights-preview"
import { PageHeader } from "@/components/layout/page-header"
import { TransactionForm } from "@/components/transactions/transaction-form"
import { useFinance } from "@/lib/finance-context"
import {
  calculateBalance,
  calculateTotalIncome,
  calculateTotalExpenses,
  generateInsights,
  getExpensesByCategory,
  getMonthlySummary,
} from "@/lib/store"

export default function DashboardPage() {
  const { transactions, goals, addTransaction } = useFinance()

  const summary = useMemo(
    () => ({
      balance: calculateBalance(transactions),
      income: calculateTotalIncome(transactions),
      expenses: calculateTotalExpenses(transactions),
      byCategory: getExpensesByCategory(transactions),
      monthly: getMonthlySummary(transactions),
      insights: generateInsights(transactions, goals),
    }),
    [transactions, goals]
  )

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <PageHeader
        title="Dashboard"
        description="Bem-vindo de volta! Aqui esta o resumo das suas financas."
        action={<TransactionForm onSubmit={addTransaction} />}
      />

      <div className="grid gap-4 md:gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <BalanceCard
            balance={summary.balance}
            income={summary.income}
            expenses={summary.expenses}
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
        <RecentTransactions transactions={transactions} />
        <GoalsPreview goals={goals} />
      </div>
    </div>
  )
}
