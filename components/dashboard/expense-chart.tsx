"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"
import { categoryLabels, type CategoryType } from "@/lib/types"
import { formatCurrency } from "@/lib/store"

interface ExpenseChartProps {
  data: Record<string, number>
}

const COLORS = [
  "oklch(0.72 0.19 160)",
  "oklch(0.65 0.15 250)",
  "oklch(0.75 0.15 80)",
  "oklch(0.65 0.2 25)",
  "oklch(0.7 0.15 300)",
  "oklch(0.6 0.15 200)",
]

export function ExpenseChart({ data }: ExpenseChartProps) {
  const chartData = Object.entries(data).map(([category, amount]) => ({
    name: categoryLabels[category as CategoryType] || category,
    value: amount,
    category,
  }))

  const total = chartData.reduce((sum, item) => sum + item.value, 0)

  if (chartData.length === 0) {
    return (
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-base font-medium">Gastos por Categoria</CardTitle>
        </CardHeader>
        <CardContent className="flex h-[280px] items-center justify-center">
          <p className="text-sm text-muted-foreground">Nenhum gasto registrado</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-base font-medium">Gastos por Categoria</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center gap-6 sm:flex-row">
          <div className="h-[200px] w-[200px] shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {chartData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload
                      return (
                        <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-lg">
                          <p className="text-sm font-medium text-popover-foreground">
                            {data.name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {formatCurrency(data.value)}
                          </p>
                        </div>
                      )
                    }
                    return null
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="w-full flex-1 space-y-2">
            {[...chartData].sort((a, b) => b.value - a.value).slice(0, 6).map((item, index) => (
              <div key={item.category} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: COLORS[chartData.indexOf(item) % COLORS.length] }}
                  />
                  <span className="text-sm text-foreground">{item.name}</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-medium text-foreground">
                    {formatCurrency(item.value)}
                  </span>
                  <span className="ml-2 text-xs text-muted-foreground">
                    {((item.value / total) * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
