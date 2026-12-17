import type { LucideIcon } from "lucide-react"
import { DashCard } from "@/components/dashboard/dash-card"
import { cn } from "@/lib/utils"

export const TONES = {
  neutral: "bg-[#13393a]/90 text-[#5ee0d2]",
  gold: "bg-[#2b2210] text-[#f5b04a]",
  income: "bg-[#103133] text-[#2cc4b5]",
  expense: "bg-[#3a1419] text-[#ff5b6a]",
}

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: string
  note?: string
  tone?: keyof typeof TONES
  valueClass?: string
  testId?: string
  noteTestId?: string
  /** 0-100: barra de progresso embaixo */
  progress?: number
  progressClass?: string
  className?: string
}

/** Card de numero do resumo do mes. */
export function StatCard({
  icon: Icon,
  label,
  value,
  note,
  tone = "neutral",
  valueClass,
  testId,
  noteTestId,
  progress,
  progressClass,
  className,
}: StatCardProps) {
  const bar =
    tone === "expense" ? "bg-gradient-to-r from-[#a8303c] to-[#f25462]" : "bg-gradient-to-r from-[#1a9a90] to-[#2cc4b5]"
  return (
    <DashCard className={cn("min-w-0", className)}>
      <div className="flex h-full flex-col p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", TONES[tone])}>
            <Icon className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <p className="text-sm font-medium text-[#c9d3d4] sm:text-[15px]">{label}</p>
        </div>
        <p
          className={cn("mt-3 truncate text-[22px] font-bold tracking-tight sm:text-[28px]", valueClass)}
          data-testid={testId}
        >
          {value}
        </p>
        {progress !== undefined && (
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#1b2629]">
            <div
              className={cn("h-full rounded-full", progressClass ?? bar)}
              style={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
            />
          </div>
        )}
        {note && (
          <p className="mt-2 text-xs leading-relaxed text-[#b4bfc1] sm:text-[13px]" data-testid={noteTestId}>
            {note}
          </p>
        )}
      </div>
    </DashCard>
  )
}

