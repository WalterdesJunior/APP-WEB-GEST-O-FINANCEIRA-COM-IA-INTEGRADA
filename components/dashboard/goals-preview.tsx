"use client"

import { Target } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import type { Goal } from "@/lib/types"
import { formatCurrency } from "@/lib/store"
import Link from "next/link"

interface GoalsPreviewProps {
  goals: Goal[]
}

export function GoalsPreview({ goals }: GoalsPreviewProps) {
  const topGoals = goals.slice(0, 3)

  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base font-medium">Minhas Metas</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/metas" className="text-primary hover:text-primary/80">
            Ver todas
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {topGoals.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Nenhuma meta criada ainda
            </p>
          )}
          {topGoals.map((goal) => {
            const progress = Math.min(
              goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0,
              100
            )

            return (
              <div key={goal.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <Target className="h-4 w-4 text-primary" />
                    </div>
                    <span className="truncate text-sm font-medium text-foreground">
                      {goal.name}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {progress.toFixed(0)}%
                  </span>
                </div>
                <Progress value={progress} className="h-2" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{formatCurrency(goal.currentAmount)}</span>
                  <span>{formatCurrency(goal.targetAmount)}</span>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
