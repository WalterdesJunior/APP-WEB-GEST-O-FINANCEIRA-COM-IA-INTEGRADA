"use client"

import {
  Car,
  GraduationCap,
  House,
  Laptop,
  Plane,
  Shield,
  Smartphone,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react"
import { DashCard, DashCardHeader } from "@/components/dashboard/dash-card"
import type { Goal } from "@/lib/types"
import { formatCurrency } from "@/lib/store"

interface GoalsPreviewProps {
  goals: Goal[]
}

const ICONS: [RegExp, LucideIcon][] = [
  [/casa|apart|reforma|reserva|emerg/i, House],
  [/carro|moto|veic|viagem|ferias|férias/i, Car],
  [/aviao|avião|passagem|intercambio/i, Plane],
  [/notebook|computador|\bpc\b|laptop/i, Laptop],
  [/celular|iphone|telefone/i, Smartphone],
  [/faculdade|curso|estudo|escola/i, GraduationCap],
  [/seguro|protec/i, Shield],
]

export const goalIcon = (name: string) => ICONS.find(([re]) => re.test(name))?.[1] ?? Target

export function GoalsPreview({ goals }: GoalsPreviewProps) {
  const top = goals.slice(0, 3)

  return (
    <DashCard className="h-full">
      <div className="flex h-full flex-col gap-4 p-5">
        <DashCardHeader
          icon={Trophy}
          iconClassName="text-[#f5b04a]"
          title="Minhas Metas"
          href="/metas"
          linkLabel="Ver todas"
        />
        {top.length === 0 && (
          <p className="flex flex-1 items-center justify-center py-10 text-sm text-[#b4bfc1]">
            Nenhuma meta criada ainda
          </p>
        )}
        <ul className="flex flex-col gap-4">
          {top.map((goal) => {
            const pct = Math.min(goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0, 100)
            const Icon = goalIcon(goal.name)
            return (
              <li key={goal.id} className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#12302f]">
                  <Icon className="h-6 w-6 text-[#2cc4b5]" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-[15px] font-medium text-white">{goal.name}</p>
                    <p className="text-sm font-medium text-white">{Math.round(pct)}%</p>
                  </div>
                  <div
                    className="mt-2 h-2 overflow-hidden rounded-full bg-[#1b2629]"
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
                  <p className="mt-1.5 text-[13px] text-[#b4bfc1]">
                    {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </DashCard>
  )
}
