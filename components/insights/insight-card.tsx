"use client"

import { DashCard } from "@/components/dashboard/dash-card"
import { insightIcon } from "@/components/dashboard/insights-preview"
import type { Insight } from "@/lib/types"
import { cn } from "@/lib/utils"

const LABELS: Record<Insight["type"], { text: string; className: string }> = {
  warning: { text: "Alerta", className: "bg-[#2b2210] text-[#f5b04a]" },
  tip: { text: "Dica", className: "bg-[#12302f] text-[#2cc4b5]" },
  achievement: { text: "Conquista", className: "bg-[#2b2210] text-[#f5b04a]" },
}

export function InsightCard({ insight }: { insight: Insight }) {
  const { icon: Icon, tone } = insightIcon(insight)
  const label = LABELS[insight.type]

  return (
    <DashCard className="h-full">
      <div className="flex items-start gap-4 p-5">
        <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl", tone)}>
          <Icon className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <span className={cn("inline-block rounded-md px-2 py-0.5 text-xs font-semibold", label.className)}>
            {label.text}
          </span>
          <h3 className="mt-2 text-[16px] font-semibold leading-snug text-white">{insight.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-[#b4bfc1]">{insight.description}</p>
        </div>
      </div>
    </DashCard>
  )
}
