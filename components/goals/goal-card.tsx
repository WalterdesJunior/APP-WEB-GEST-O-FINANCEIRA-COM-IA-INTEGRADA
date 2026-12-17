"use client"

import { useState } from "react"
import { Calendar, Plus, Trash2, Trophy } from "lucide-react"
import { DashCard, OUTLINE_BUTTON } from "@/components/dashboard/dash-card"
import { goalIcon } from "@/components/dashboard/goals-preview"
import { Button } from "@/components/ui/button"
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

  const pct = Math.min(Math.max(progress, 0), 100)
  const Icon = goalIcon(goal.name)
  const done = progress >= 100

  return (
    <DashCard className="h-full">
      <div className="flex h-full flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-4">
            <span
              className={cn(
                "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
                done ? "bg-[#2b2210]" : "bg-[#12302f]"
              )}
            >
              {done ? <Trophy className="h-6 w-6 text-[#f5b04a]" /> : <Icon className="h-6 w-6 text-[#2cc4b5]" />}
            </span>
            <div className="min-w-0">
              <h3 className="truncate text-[17px] font-semibold text-white">{goal.name}</h3>
              <p className="flex items-center gap-1.5 text-[13px] text-[#b4bfc1]">
                <Calendar className="h-3.5 w-3.5" />
                {done ? "Meta concluída!" : daysRemaining > 0 ? `${daysRemaining} dias restantes` : "Prazo encerrado"}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0 text-[#8e9a9c] hover:bg-white/5 hover:text-[#ff5b6a]"
            onClick={() => onDelete(goal.id)}
          >
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">Excluir meta</span>
          </Button>
        </div>

        <div className="mt-6 flex items-end justify-between">
          <p className="text-[28px] font-bold leading-none tracking-tight text-white">{Math.round(progress)}%</p>
          <p className="text-[13px] text-[#b4bfc1]">
            {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
          </p>
        </div>
        <div
          className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#1b2629]"
          role="progressbar"
          aria-valuenow={Math.round(pct)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progresso de ${goal.name}`}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#1a9a90] to-[#2cc4b5]"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-[#111a1c] px-3.5 py-3">
            <p className="text-xs text-[#b4bfc1]">Guardado</p>
            <p className="truncate text-base font-semibold text-[#2cc4b5]">{formatCurrency(goal.currentAmount)}</p>
          </div>
          <div className="rounded-xl bg-[#111a1c] px-3.5 py-3">
            <p className="text-xs text-[#b4bfc1]">{remaining > 0 ? "Faltam" : "Meta"}</p>
            <p className="truncate text-base font-semibold text-white">
              {formatCurrency(remaining > 0 ? remaining : goal.targetAmount)}
            </p>
          </div>
        </div>

        <div className="mt-auto pt-5">
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className={cn("w-full", OUTLINE_BUTTON)} variant="outline">
              <Plus className="h-4 w-4" />
              Depositar
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Guardar em {goal.name}</DialogTitle>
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
        </div>
      </div>
    </DashCard>
  )
}
