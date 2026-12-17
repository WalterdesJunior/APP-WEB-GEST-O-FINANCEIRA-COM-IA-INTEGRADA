"use client"

import { PieChart as PieIcon } from "lucide-react"
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"
import { DashCard, DashCardHeader } from "@/components/dashboard/dash-card"
import { categoryLabels, type CategoryType } from "@/lib/types"
import { formatCurrency } from "@/lib/store"

interface ExpenseChartProps {
  data: Record<string, number>
}

// Cores por posicao (maior gasto primeiro), validadas para daltonismo no fundo escuro
const SLOTS = ["#1fae9f", "#338ced", "#e76624", "#9887ef", "#e24d8b", "#d28e05"]
const REST_COLOR = "#6b7a7d"

export function ExpenseChart({ data }: ExpenseChartProps) {
  const sorted = Object.entries(data)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1])
  // Mais de 6 categorias: as menores viram "Demais categorias"
  const shown = sorted.length > 6 ? sorted.slice(0, 5) : sorted
  const rest = sorted.slice(shown.length).reduce((s, [, v]) => s + v, 0)
  const chartData = shown.map(([category, amount], i) => ({
    name: categoryLabels[category as CategoryType] || category,
    value: amount,
    color: SLOTS[i],
    category,
  }))
  if (rest > 0) chartData.push({ name: "Demais categorias", value: rest, color: REST_COLOR, category: "_rest" })

  const total = chartData.reduce((sum, item) => sum + item.value, 0)

  return (
    <DashCard className="@container h-full">
      <div className="flex h-full flex-col gap-4 p-5">
        <DashCardHeader icon={PieIcon} title="Gastos por Categoria" href="/transacoes" linkLabel="Ver detalhes" />

        {chartData.length === 0 ? (
          <p className="flex flex-1 items-center justify-center py-10 text-sm text-[#b4bfc1]">
            Nenhum gasto anotado neste mês
          </p>
        ) : (
          <div className="flex flex-1 flex-col items-center gap-6 @[520px]:flex-row @[520px]:gap-8">
            <div className="h-[170px] w-[170px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={78}
                    paddingAngle={chartData.length > 1 ? 1.5 : 0}
                    dataKey="value"
                    stroke="#0b1214"
                    strokeWidth={2}
                    startAngle={90}
                    endAngle={-270}
                  >
                    {chartData.map((item) => (
                      <Cell key={item.category} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null
                      const d = payload[0].payload as (typeof chartData)[number]
                      return (
                        <div className="rounded-lg border border-white/10 bg-popover px-3 py-2 shadow-lg">
                          <p className="text-sm font-medium text-white">{d.name}</p>
                          <p className="text-sm text-[#b4bfc1]">{formatCurrency(d.value)}</p>
                        </div>
                      )
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <ul className="w-full min-w-0 flex-1 space-y-2.5">
              {chartData.map((item) => (
                <li key={item.category} className="flex items-center gap-3 text-sm">
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="min-w-0 flex-1 truncate text-[#dbe3e4]">{item.name}</span>
                  <span className="whitespace-nowrap font-medium text-white">{formatCurrency(item.value)}</span>
                  <span className="w-9 text-right text-xs text-[#b4bfc1]">
                    {Math.round((item.value / total) * 100)}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </DashCard>
  )
}
