"use client"

import { toast } from "sonner"
import { PageHeader } from "@/components/layout/page-header"
import { GoalForm } from "@/components/goals/goal-form"
import { GoalCard } from "@/components/goals/goal-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useFinance } from "@/lib/finance-context"
import { formatCurrency } from "@/lib/store"
import { Target, TrendingUp, Trophy } from "lucide-react"

export default function MetasPage() {
  const { goals, addGoal, depositToGoal, deleteGoal } = useFinance()

  const handleDeleteGoal = (id: string) => {
    const goal = goals.find((g) => g.id === id)
    if (!goal) return
    if (!window.confirm(`Excluir a meta "${goal.name}"?`)) return
    void deleteGoal(id)
    toast("Meta excluida", { description: goal.name })
  }

  const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0)
  const totalCurrent = goals.reduce((sum, goal) => sum + goal.currentAmount, 0)
  const completedGoals = goals.filter(
    (goal) => goal.currentAmount >= goal.targetAmount
  ).length

  return (
        <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          <PageHeader
            title="Metas Financeiras"
            description="Acompanhe e alcance seus objetivos"
            action={<GoalForm onSubmit={addGoal} />}
          />

          <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 md:mb-8 md:grid-cols-3">
            <Card className="col-span-2 gap-2 border-border bg-card py-4 sm:gap-4 sm:py-6 md:col-span-1">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total em Metas
                </CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="truncate text-xl font-bold sm:text-2xl text-foreground">
                  {formatCurrency(totalTarget)}
                </p>
              </CardContent>
            </Card>

            <Card className="gap-2 border-border bg-card py-4 sm:gap-4 sm:py-6">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Acumulado
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="truncate text-xl font-bold sm:text-2xl text-primary">
                  {formatCurrency(totalCurrent)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {totalTarget > 0 ? ((totalCurrent / totalTarget) * 100).toFixed(1) : "0.0"}% do total
                </p>
              </CardContent>
            </Card>

            <Card className="gap-2 border-border bg-card py-4 sm:gap-4 sm:py-6">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Metas Concluidas
                </CardTitle>
                <Trophy className="h-4 w-4 text-chart-3" />
              </CardHeader>
              <CardContent>
                <p className="truncate text-xl font-bold sm:text-2xl text-chart-3">
                  {completedGoals}/{goals.length}
                </p>
              </CardContent>
            </Card>
          </div>

          {goals.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-16">
              <Target className="h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-lg font-medium text-foreground">
                Nenhuma meta criada
              </p>
              <p className="text-sm text-muted-foreground">
                Crie sua primeira meta para comecar a acompanhar
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 md:gap-6 xl:grid-cols-3">
              {goals.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  onUpdate={depositToGoal}
                  onDelete={handleDeleteGoal}
                />
              ))}
            </div>
          )}
        </div>
  )
}
