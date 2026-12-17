"use client"

import Link from "next/link"
import {
  ChevronRight,
  CreditCard,
  Lightbulb,
  PiggyBank,
  Sparkles,
  Target,
  Trophy,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react"
import { DashCard, DashCardHeader } from "@/components/dashboard/dash-card"
import type { Insight } from "@/lib/types"
import { cn } from "@/lib/utils"

interface InsightsPreviewProps {
  insights: Insight[]
}

export function insightIcon(insight: Insight): { icon: LucideIcon; tone: string } {
  if (insight.type === "achievement") return { icon: Trophy, tone: "bg-[#2b2210] text-[#f5b04a]" }
  if (insight.id.startsWith("goal-plan")) return { icon: Target, tone: "bg-[#12302f] text-[#2cc4b5]" }
  if (insight.id === "top-category") return { icon: CreditCard, tone: "bg-[#12302f] text-[#2cc4b5]" }
  if (insight.id.includes("savings") || insight.id === "negative-balance")
    return { icon: PiggyBank, tone: "bg-[#12302f] text-[#2cc4b5]" }
  if (insight.type === "warning") return { icon: TriangleAlert, tone: "bg-[#2b2210] text-[#f5b04a]" }
  return { icon: Lightbulb, tone: "bg-[#12302f] text-[#2cc4b5]" }
}

export function InsightsPreview({ insights }: InsightsPreviewProps) {
  const top = insights.slice(0, 3)

  return (
    <DashCard className="h-full">
      <div className="flex h-full flex-col gap-4 p-5">
        <DashCardHeader icon={Sparkles} title="Insights de IA" href="/insights" />
        <ul className="flex flex-1 flex-col gap-2.5">
          {top.map((insight) => {
            const { icon: Icon, tone } = insightIcon(insight)
            return (
              <li key={insight.id}>
                <Link
                  href="/insights"
                  className="flex items-center gap-4 rounded-xl bg-[#111a1c] px-3.5 py-3 transition-colors hover:bg-[#152124]"
                >
                  <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl", tone)}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-[15px] font-medium leading-snug text-white sm:line-clamp-1">{insight.title}</span>
                    <span className="mt-0.5 line-clamp-2 text-[13px] text-[#b4bfc1] sm:line-clamp-1">
                      {insight.description}
                    </span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[#c9d3d4]" />
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </DashCard>
  )
}
