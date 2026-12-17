"use client"

import { BarChart3 } from "lucide-react"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { DashCard, DashCardHeader } from "@/components/dashboard/dash-card"
import { formatCurrency } from "@/lib/store"
import { useIsMobile } from "@/components/ui/use-mobile"

// Cores validadas para daltonismo no fundo escuro (verde-azulado = renda, vermelho = despesas)
const INCOME_COLOR = "#22b3a5"
const EXPENSE_COLOR = "#ef4b5a"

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

function Legend() {
  return (
    <div className="ml-auto hidden items-center gap-5 text-sm text-[#c9d3d4] sm:flex">
      <span className="flex items-center gap-2">
        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: INCOME_COLOR }} />
        Renda
      </span>
      <span className="flex items-center gap-2">
        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: EXPENSE_COLOR }} />
        Despesas
      </span>
    </div>
  )
}

/** Renda x despesas por mes (como o grafico da planilha). */
export function MonthlyChart({ data, selected, onSelect }: MonthlyChartProps) {
  // No celular o nome do mes fica curto ("nov") para caber
  const narrow = useIsMobile()
  return (
    <DashCard className="h-full">
      <div className="flex h-full flex-col gap-3 p-5">
        <DashCardHeader icon={BarChart3} title="Renda x Despesas por mês" right={<Legend />} />
        <div className="flex gap-5 text-sm text-[#c9d3d4] sm:hidden">
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: INCOME_COLOR }} />
            Renda
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: EXPENSE_COLOR }} />
            Despesas
          </span>
        </div>

        <div className="h-[200px] min-h-[200px] flex-1" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ left: -14, right: 0, top: 8, bottom: 0 }}
              barGap={6}
              barCategoryGap="26%"
              onClick={(state) => {
                const key = data[Number(state?.activeTooltipIndex)]?.key
                if (key && onSelect) onSelect(key)
              }}
            >
              <defs>
                <linearGradient id="bar-income" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2cc4b5" />
                  <stop offset="100%" stopColor="#167f78" />
                </linearGradient>
                <linearGradient id="bar-expense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f25462" />
                  <stop offset="100%" stopColor="#a8303c" />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#ffffff" strokeOpacity={0.05} />
              <XAxis
                dataKey="label"
                interval={0}
                axisLine={false}
                tickLine={false}
                height={34}
                tick={({ x, y, payload, index }) => {
                  const active = data[index]?.key === selected
                  return (
                    <g transform={`translate(${x},${Number(y) + 14})`}>
                      {active && (
                        <rect x={narrow ? -21 : -29} y={-12} width={narrow ? 42 : 58} height={26} rx={8} fill="#1b2629" />
                      )}
                      <text
                        textAnchor="middle"
                        dy={5}
                        fontSize={narrow ? 12 : 14}
                        fontWeight={active ? 700 : 400}
                        fill={active ? "#ffffff" : "#b4bfc1"}
                      >
                        {narrow ? String(payload.value).slice(0, 3) : payload.value}
                      </text>
                    </g>
                  )
                }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                width={46}
                tick={{ fill: "#b4bfc1", fontSize: 13 }}
                tickFormatter={compact}
              />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.04)", radius: 8 }}
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null
                  const row = payload[0].payload as MonthBar
                  const saldo = row.income - row.expenses
                  return (
                    <div className="rounded-lg border border-white/10 bg-popover px-3 py-2 text-sm shadow-lg">
                      <p className="font-medium text-white">{label}</p>
                      <p className="text-[#dbe3e4]">Renda: {formatCurrency(row.income)}</p>
                      <p className="text-[#dbe3e4]">Despesas: {formatCurrency(row.expenses)}</p>
                      <p className="font-medium text-white">Saldo: {formatCurrency(saldo)}</p>
                    </div>
                  )
                }}
              />
              <Bar dataKey="income" name="Renda" fill="url(#bar-income)" radius={[4, 4, 0, 0]} maxBarSize={24} className="cursor-pointer" />
              <Bar dataKey="expenses" name="Despesas" fill="url(#bar-expense)" radius={[4, 4, 0, 0]} maxBarSize={24} className="cursor-pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Mesmos dados em tabela, para leitores de tela */}
        <div className="sr-only">
        <table>
          <caption>Renda e despesas por mês</caption>
          <thead>
            <tr>
              <th>Mês</th>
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
        </div>
      </div>
    </DashCard>
  )
}
