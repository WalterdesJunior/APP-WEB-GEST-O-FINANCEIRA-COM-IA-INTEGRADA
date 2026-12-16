"use client"

import { useState } from "react"
import { Target, Calendar, Plus, Trash2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import type { Goal } from "@/lib/types"
import { formatCurrency, parseLocalDate } from "@/lib/store"
import { cn } from "@/lib/utils"

interface GoalCardProps {
  goal: Goal
  onUpdate: (id: string, amount: number) => void
  onDelete: (id: string) => void
}

export function GoalCard({ goal, onUpdate, onDelete }: GoalCardProps) {
  const [depositAmount, setDepositAmount] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)

  const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0
  const remaining = goal.targetAmount - goal.currentAmount
  const deadline = parseLocalDate(goal.deadline)
  const today = new Date()
  const daysRemaining = Math.ceil(
    (deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  )

  const handleDeposit = (e?: React.FormEvent) => {
    e?.preventDefault()
    const value = parseFloat(depositAmount)
    if (!value || value <= 0) return
    onUpdate(goal.id, value)
    setDepositAmount("")
    setDialogOpen(false)
  }

  return (
    <Card className="border-border bg-card overflow-hidden">
      <div
        className={cn(
          "h-1",
          progress >= 100
            ? "bg-primary"
            : progress >= 50
              ? "bg-chart-3"
              : "bg-chart-2"
        )}
        style={{ width: `${Math.min(progress, 100)}%` }}
      />
      <CardContent className="p-4 sm:p-6">
        <div className="flex items-start justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <Target className="h-6 w-6 text-primary" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate font-semibold text-foreground">{goal.name}</h3>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                <span>
                  {daysRemaining > 0
                    ? `${daysRemaining} dias restantes`
                    : "Prazo encerrado"}
                </span>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(goal.id)}
          >
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">Excluir meta</span>
          </Button>
        </div>

        <div className="mt-6">
          <div className="mb-2 flex justify-between text-sm">
            <span className="text-muted-foreground">Progresso</span>
            <span className="font-medium text-foreground">
              {progress.toFixed(0)}%
            </span>
          </div>
          <Progress
            value={Math.min(progress, 100)}
            className="h-3"
          />
        </div>

        <div className="mt-4 flex justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Atual</p>
            <p className="text-lg font-semibold text-primary">
              {formatCurrency(goal.currentAmount)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Meta</p>
            <p className="text-lg font-semibold text-foreground">
              {formatCurrency(goal.targetAmount)}
            </p>
          </div>
        </div>

        {remaining > 0 && (
          <div className="mt-4 rounded-lg bg-secondary/50 p-3">
            <p className="text-xs text-muted-foreground">Faltam</p>
            <p className="text-sm font-medium text-foreground">
              {formatCurrency(remaining)}
            </p>
          </div>
        )}

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="mt-4 w-full gap-2" variant="outline">
              <Plus className="h-4 w-4" />
              Depositar
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Adicionar ao {goal.name}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleDeposit} className="space-y-4">
              <Input
                type="number"
                inputMode="decimal"
                autoFocus
                step="0.01"
                min="0.01"
                placeholder="Valor a depositar"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setDialogOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" className="flex-1">
                  Depositar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
