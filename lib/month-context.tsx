"use client"

import { createContext, useCallback, useContext, useMemo, useState } from "react"
import { currentMonth, shiftMonth } from "./month"

interface MonthContextValue {
  /** Mes que esta sendo visto, no formato "AAAA-MM" */
  month: string
  setMonth: (month: string) => void
  previous: () => void
  next: () => void
  goToToday: () => void
  isCurrent: boolean
}

const MonthContext = createContext<MonthContextValue | null>(null)

/** Guarda o mes escolhido para que o painel e as transacoes mostrem o mesmo mes. */
export function MonthProvider({ children }: { children: React.ReactNode }) {
  const [month, setMonth] = useState(currentMonth)

  const previous = useCallback(() => setMonth((m) => shiftMonth(m, -1)), [])
  const next = useCallback(() => setMonth((m) => shiftMonth(m, 1)), [])
  const goToToday = useCallback(() => setMonth(currentMonth()), [])

  const value = useMemo(
    () => ({ month, setMonth, previous, next, goToToday, isCurrent: month === currentMonth() }),
    [month, previous, next, goToToday]
  )

  return <MonthContext.Provider value={value}>{children}</MonthContext.Provider>
}

export function useMonth() {
  const ctx = useContext(MonthContext)
  if (!ctx) throw new Error("useMonth deve ser usado dentro de MonthProvider")
  return ctx
}
