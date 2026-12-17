"use client"

import { useEffect, useState } from "react"
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useMonth } from "@/lib/month-context"
import { MONTH_SHORT, currentMonth, monthLabel } from "@/lib/month"
import { cn } from "@/lib/utils"

/** Seletor de mes no estilo "📅 Dezembro 2026 ⌄", com grade de meses. */
export function MonthPicker({ className }: { className?: string }) {
  const { month, setMonth, previous, next, isCurrent } = useMonth()
  const [open, setOpen] = useState(false)
  const [year, setYear] = useState(() => Number(month.slice(0, 4)))
  const today = currentMonth()

  // O ano mostrado acompanha o mes escolhido
  useEffect(() => setYear(Number(month.slice(0, 4))), [month])

  const choose = (m: string) => {
    setMonth(m)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={cn(
          "flex h-12 items-center gap-3 rounded-xl border border-white/[0.14] bg-[#0a1012] px-4 text-[15px] font-medium text-white outline-none transition-colors hover:border-white/25 hover:bg-[#0f1719] focus-visible:ring-2 focus-visible:ring-ring",
          className
        )}
        aria-label={`Mês: ${monthLabel(month)}. Trocar mês`}
      >
        <CalendarDays className="h-5 w-5 text-[#c9d3d4]" strokeWidth={1.8} />
        <span className="flex-1 whitespace-nowrap text-left" aria-live="polite" data-testid="selected-month">
          {monthLabel(month)}
        </span>
        <ChevronDown className="h-4 w-4 text-[#c9d3d4]" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[19rem] rounded-2xl border-white/10 bg-popover p-3">
        <div className="mb-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setYear((y) => y - 1)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-white/5 hover:text-foreground"
            aria-label="Ano anterior"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <p className="text-sm font-semibold">{year}</p>
          <button
            type="button"
            onClick={() => setYear((y) => y + 1)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-white/5 hover:text-foreground"
            aria-label="Próximo ano"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {MONTH_SHORT.map((label, i) => {
            const key = `${year}-${String(i + 1).padStart(2, "0")}`
            const selected = key === month
            return (
              <button
                key={key}
                type="button"
                onClick={() => choose(key)}
                aria-pressed={selected}
                className={cn(
                  "h-10 rounded-lg text-sm capitalize transition-colors",
                  selected
                    ? "bg-primary font-semibold text-primary-foreground"
                    : "text-foreground hover:bg-white/[0.06]",
                  !selected && key === today && "ring-1 ring-primary/60"
                )}
              >
                {label}
              </button>
            )
          })}
        </div>
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-3">
          <button
            type="button"
            onClick={previous}
            className="flex h-9 items-center gap-1 rounded-lg px-2 text-sm text-muted-foreground hover:bg-white/5 hover:text-foreground"
            aria-label="Mês anterior"
          >
            <ChevronLeft className="h-4 w-4" />
            Anterior
          </button>
          <button
            type="button"
            onClick={() => choose(today)}
            disabled={isCurrent}
            className="h-9 rounded-lg px-3 text-sm font-medium text-primary hover:bg-primary/10 disabled:opacity-40"
          >
            Mês atual
          </button>
          <button
            type="button"
            onClick={next}
            className="flex h-9 items-center gap-1 rounded-lg px-2 text-sm text-muted-foreground hover:bg-white/5 hover:text-foreground"
            aria-label="Próximo mês"
          >
            Próximo
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
