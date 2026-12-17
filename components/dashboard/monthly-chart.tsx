"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { formatCurrency } from "@/lib/store"

// Cores validadas para daltonismo no fundo escuro (verde = renda, vermelho = despesas)
const INCOME_COLOR = "#00b870"
const EXPENSE_COLOR = "#e23439"

export interface MonthBar {
  /** "AAAA-MM" */
  key: string
  /** "dez/26" */
  label: string
  income: number
  expenses: number
}

interface MonthlyChartProps {
  data: MonthBar[]
  /** Mes destacado ("AAAA-MM") */
  selected?: string
  /** Tocar numa barra abre aquele mes */
  onSelect?: (month: string) => void
}

const compact = (value: number) =>
  value >= 1000 ? `${(value / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}k` : `${value}`

/** Renda x despesas por mes (como o grafico da planilha). */
export function MonthlyChart({ data, selected, onSelect }: MonthlyChartProps) {
  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-base font-medium">Renda x Despesas por mes</CardTitle>
        <div className="flex gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: INCOME_COLOR }} />
            Renda
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: EXPENSE_COLOR }} />
            Despesas
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[220px]" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ left: -12, right: 4, top: 4 }}
              barGap={2}
              barCategoryGap="22%"
              onClick={(state) => {
                const key = data[Number(state?.activeTooltipIndex)]?.key
                if (key && onSelect) onSelect(key)
              }}
            >
              <XAxis
                dataKey="label"
                interval={0}
                axisLine={false}
                tickLine={false}
                tick={({ x, y, payload, index }) => (
                  <text
                    x={x}
                    y={Number(y) + 12}
                    textAnchor="middle"
                    fontSize={12}
                    fontWeight={data[index]?.key === selected ? 700 : 400}
                    fill={data[index]?.key === selected ? "oklch(0.95 0 0)" : "oklch(0.65 0 0)"}
                  >
                    {payload.value}
                  </text>
                )}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                width={44}
                tick={{ fill: "oklch(0.65 0 0)", fontSize: 11 }}
                tickFormatter={compact}
              />
              <Tooltip
                cursor={{ fill: "oklch(1 0 0 / 0.05)" }}
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null
                  const row = payload[0].payload as MonthBar
                  const saldo = row.income - row.expenses
                  return (
                    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-lg">
                      <p className="font-medium text-popover-foreground">{label}</p>
                      <p className="text-popover-foreground">Renda: {formatCurrency(row.income)}</p>
                      <p className="text-popover-foreground">Despesas: {formatCurrency(row.expenses)}</p>
                      <p className="font-medium text-popover-foreground">Saldo: {formatCurrency(saldo)}</p>
                    </div>
                  )
                }}
              />
              <Bar dataKey="income" name="Renda" radius={[4, 4, 0, 0]} maxBarSize={28} className="cursor-pointer">
                {data.map((d) => (
                  <Cell key={d.key} fill={INCOME_COLOR} fillOpacity={!selected || d.key === selected ? 1 : 0.45} />
                ))}
              </Bar>
              <Bar dataKey="expenses" name="Despesas" radius={[4, 4, 0, 0]} maxBarSize={28} className="cursor-pointer">
                {data.map((d) => (
                  <Cell key={d.key} fill={EXPENSE_COLOR} fillOpacity={!selected || d.key === selected ? 1 : 0.45} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Mesmos dados em tabela, para leitores de tela */}
        <table className="sr-only">
          <caption>Renda e despesas por mes</caption>
          <thead>
            <tr>
              <th>Mes</th>
              <th>Renda</th>
              <th>Despesas</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.key}>
                <td>{d.label}</td>
                <td>{formatCurrency(d.income)}</td>
                <td>{formatCurrency(d.expenses)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {onSelect && (
          <p className="mt-2 text-center text-xs text-muted-foreground">Toque num mes para ver os detalhes</p>
        )}
      </CardContent>
    </Card>
  )
}
