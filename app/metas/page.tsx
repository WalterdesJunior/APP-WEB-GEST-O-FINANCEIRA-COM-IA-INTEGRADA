"use client"

import { useState } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { GoalForm } from "@/components/goals/goal-form"
import { GoalCard } from "@/components/goals/goal-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Goal } from "@/lib/types"
import { mockGoals, formatCurrency } from "@/lib/store"
import { Target, TrendingUp, Trophy } from "lucide-react"

export default function MetasPage() {
  const [goals, setGoals] = useState<Goal[]>(mockGoals)

  const handleAddGoal = (data: {
    name: string
    targetAmount: number
    currentAmount: number
    deadline: string
  }) => {
    const newGoal: Goal = {
      id: Date.now().toString(),
      ...data,
      createdAt: new Date().toISOString(),
    }
    setGoals([...goals, newGoal])
  }

  const handleUpdateGoal = (id: string, amount: number) => {
    setGoals(
      goals.map((goal) =>
        goal.id === id
          ? { ...goal, currentAmount: goal.currentAmount + amount }
          : goal
      )
    )
  }

  const handleDeleteGoal = (id: string) => {
    setGoals(goals.filter((goal) => goal.id !== id))
  }

  const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0)
  const totalCurrent = goals.reduce((sum, goal) => sum + goal.currentAmount, 0)
  const completedGoals = goals.filter(
    (goal) => goal.currentAmount >= goal.targetAmount
  ).length

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <header className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Metas Financeiras
              </h1>
              <p className="text-muted-foreground">
                Acompanhe e alcance seus objetivos
              </p>
            </div>
            <GoalForm onSubmit={handleAddGoal} />
          </header>

          <div className="mb-8 grid gap-4 md:grid-cols-3">
            <Card className="border-border bg-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total em Metas
                </CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-foreground">
                  {formatCurrency(totalTarget)}
                </p>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Acumulado
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-primary">
                  {formatCurrency(totalCurrent)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {((totalCurrent / totalTarget) * 100).toFixed(1)}% do total
                </p>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Metas Concluidas
                </CardTitle>
                <Trophy className="h-4 w-4 text-chart-3" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-chart-3">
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
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {goals.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  onUpdate={handleUpdateGoal}
                  onDelete={handleDeleteGoal}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
