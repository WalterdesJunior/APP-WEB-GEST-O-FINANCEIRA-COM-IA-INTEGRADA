"use client"

import { toast } from "sonner"
import { CircleCheckBig, PiggyBank, Target } from "lucide-react"
import { PageHeader } from "@/components/layout/page-header"
import { GoalForm } from "@/components/goals/goal-form"
import { GoalCard } from "@/components/goals/goal-card"
import { StatCard } from "@/components/dashboard/stat-card"
import { DashCard } from "@/components/dashboard/dash-card"
import { useFinance } from "@/lib/finance-context"
import { formatCurrency } from "@/lib/store"

export default function MetasPage() {
  const { goals, addGoal, depositToGoal, deleteGoal } = useFinance()

  const handleDeleteGoal = (id: string) => {
    const goal = goals.find((g) => g.id === id)
    if (!goal) return
    if (!window.confirm(`Excluir a meta "${goal.name}"?`)) return
    void deleteGoal(id)
    toast("Meta excluída", { description: goal.name })
  }

  const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0)
  const totalCurrent = goals.reduce((sum, goal) => sum + goal.currentAmount, 0)
  const completedGoals = goals.filter((goal) => goal.currentAmount >= goal.targetAmount).length
  const pct = totalTarget > 0 ? (totalCurrent / totalTarget) * 100 : 0

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <PageHeader
        title="Metas"
        description="Acompanhe e alcance seus objetivos, um depósito de cada vez."
        action={<GoalForm onSubmit={addGoal} />}
      />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
        <StatCard
          className="col-span-2 md:col-span-1"
          icon={Target}
          label="Total das metas"
          value={formatCurrency(totalTarget)}
          note={`${goals.length} ${goals.length === 1 ? "meta criada" : "metas criadas"}`}
        />
        <StatCard
          className="col-span-2 md:col-span-1"
          icon={PiggyBank}
          tone="income"
          label="Já guardado"
          value={formatCurrency(totalCurrent)}
          valueClass="text-[#2cc4b5]"
          progress={pct}
          note={`${pct.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}% do total`}
        />
        <StatCard
          className="col-span-2 md:col-span-1"
          icon={CircleCheckBig}
          tone="gold"
          label="Concluídas"
          value={`${completedGoals}/${goals.length}`}
          valueClass="text-[#f5b04a]"
          note={completedGoals > 0 ? "Parabéns!" : "Continue firme!"}
        />
      </div>

      {goals.length === 0 ? (
        <DashCard>
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#12302f]">
              <Target className="h-8 w-8 text-[#2cc4b5]" />
            </span>
            <p className="mt-4 text-lg font-semibold text-white">Nenhuma meta criada</p>
            <p className="text-sm text-[#b4bfc1]">Crie sua primeira meta para começar a acompanhar.</p>
          </div>
        </DashCard>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} onUpdate={depositToGoal} onDelete={handleDeleteGoal} />
          ))}
        </div>
      )}
    </div>
  )
}
