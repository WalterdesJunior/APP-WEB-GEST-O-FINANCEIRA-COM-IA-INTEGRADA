import { AppSidebar } from "@/components/app-sidebar"
import { BalanceCard } from "@/components/dashboard/balance-card"
import { ExpenseChart } from "@/components/dashboard/expense-chart"
import { MonthlyChart } from "@/components/dashboard/monthly-chart"
import { RecentTransactions } from "@/components/dashboard/recent-transactions"
import { GoalsPreview } from "@/components/dashboard/goals-preview"
import { InsightsPreview } from "@/components/dashboard/insights-preview"
import {
  mockTransactions,
  mockGoals,
  mockInsights,
  calculateBalance,
  calculateTotalIncome,
  calculateTotalExpenses,
  getExpensesByCategory,
} from "@/lib/store"

export default function DashboardPage() {
  const balance = calculateBalance(mockTransactions)
  const income = calculateTotalIncome(mockTransactions)
  const expenses = calculateTotalExpenses(mockTransactions)
  const expensesByCategory = getExpensesByCategory(mockTransactions)

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <header className="mb-8">
            <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground">
              Bem-vindo de volta! Aqui esta o resumo das suas financas.
            </p>
          </header>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <BalanceCard
                balance={balance}
                income={income}
                expenses={expenses}
              />
            </div>
            <div className="lg:col-span-1">
              <InsightsPreview insights={mockInsights} />
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <ExpenseChart data={expensesByCategory} />
            <MonthlyChart />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <RecentTransactions transactions={mockTransactions} />
            <GoalsPreview goals={mockGoals} />
          </div>
        </div>
      </main>
    </div>
  )
}
