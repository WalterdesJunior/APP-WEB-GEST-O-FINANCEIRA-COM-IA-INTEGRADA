"use client"

import { useMemo, useState } from "react"
import { Lightbulb, Sparkles, Trophy, TriangleAlert } from "lucide-react"
import { PageHeader } from "@/components/layout/page-header"
import { InsightCard } from "@/components/insights/insight-card"
import { StatCard } from "@/components/dashboard/stat-card"
import { DashCard } from "@/components/dashboard/dash-card"
import { useFinance } from "@/lib/finance-context"
import { generateInsights } from "@/lib/store"
import type { Insight } from "@/lib/types"
import { cn } from "@/lib/utils"

type Filter = "all" | Insight["type"]

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "warning", label: "Alertas" },
  { value: "tip", label: "Dicas" },
  { value: "achievement", label: "Conquistas" },
]

export default function InsightsPage() {
  const { transactions, goals } = useFinance()
  const insights = useMemo(() => generateInsights(transactions, goals), [transactions, goals])
  const [filter, setFilter] = useState<Filter>("all")

  const filtered = filter === "all" ? insights : insights.filter((i) => i.type === filter)
  const count = (t: Insight["type"]) => insights.filter((i) => i.type === t).length

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <PageHeader
        title="Insights de IA"
        description="Análises automáticas a partir dos seus lançamentos e metas."
      />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        <StatCard icon={Sparkles} label="Total de insights" value={String(insights.length)} />
        <StatCard
          icon={TriangleAlert}
          tone="gold"
          label="Alertas"
          value={String(count("warning"))}
          valueClass="text-[#f5b04a]"
        />
        <StatCard
          icon={Lightbulb}
          tone="income"
          label="Dicas"
          value={String(count("tip"))}
          valueClass="text-[#2cc4b5]"
        />
        <StatCard
          icon={Trophy}
          tone="gold"
          label="Conquistas"
          value={String(count("achievement"))}
          valueClass="text-[#f5b04a]"
        />
      </div>

      <div
        role="tablist"
        aria-label="Filtrar insights"
        className="mb-5 flex gap-1.5 overflow-x-auto rounded-xl border border-white/[0.07] bg-[#0b1214] p-1.5 sm:inline-flex"
      >
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            role="tab"
            aria-selected={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              "h-10 flex-1 whitespace-nowrap rounded-lg px-4 text-sm font-medium transition-colors sm:flex-none",
              filter === f.value
                ? "bg-gradient-to-r from-[#103534] to-[#0c2223] text-[#2cc4b5]"
                : "text-[#c9d3d4] hover:bg-white/[0.04] hover:text-white"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <DashCard>
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#12302f]">
              <Sparkles className="h-8 w-8 text-[#2cc4b5]" />
            </span>
            <p className="mt-4 text-lg font-semibold text-white">Nenhum insight aqui</p>
            <p className="text-sm text-[#b4bfc1]">Continue usando o app para receber análises personalizadas.</p>
          </div>
        </DashCard>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((insight) => (
            <InsightCard key={insight.id} insight={insight} />
          ))}
        </div>
      )}
    </div>
  )
}
