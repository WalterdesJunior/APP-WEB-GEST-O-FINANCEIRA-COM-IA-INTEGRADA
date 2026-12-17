"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useMonth } from "@/lib/month-context"
import { monthLabel } from "@/lib/month"
import { cn } from "@/lib/utils"

/** Seletor de mes: ◀ Dezembro 2026 ▶ */
export function MonthPicker({ className }: { className?: string }) {
  const { month, previous, next, goToToday, isCurrent } = useMonth()

  return (
    <div className={cn("flex items-center justify-between gap-2", className)}>
      <div className="flex flex-1 items-center justify-between rounded-lg border border-border bg-card p-1 sm:flex-none">
        <Button variant="ghost" size="icon" onClick={previous} aria-label="Mes anterior">
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <p
          className="min-w-40 text-center text-base font-semibold text-foreground"
          aria-live="polite"
          data-testid="selected-month"
        >
          {monthLabel(month)}
        </p>
        <Button variant="ghost" size="icon" onClick={next} aria-label="Proximo mes">
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>
      {!isCurrent && (
        <Button variant="outline" size="sm" onClick={goToToday}>
          Mes atual
        </Button>
      )}
    </div>
  )
}
