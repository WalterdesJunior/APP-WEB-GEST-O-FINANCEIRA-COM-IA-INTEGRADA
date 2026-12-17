"use client"

import { Check, ListChecks } from "lucide-react"
import { DashCard } from "@/components/dashboard/dash-card"
import type { Transaction } from "@/lib/types"
import { formatCurrency, parseLocalDate, todayISO } from "@/lib/store"
import { cn } from "@/lib/utils"

interface PendingChecklistProps {
  /** Lancamentos ainda nao marcados */
  items: Transaction[]
  onCheck: (transaction: Transaction) => void
}

/**
 * Checklist do mes: o que ainda nao entrou ou nao foi pago.
 * Ao marcar, o valor passa a contar na carteira.
 */
export function PendingChecklist({ items, onCheck }: PendingChecklistProps) {
  if (items.length === 0) return null
  const today = todayISO()

  return (
    <DashCard className="mb-5 border-[#f5b04a]/25" data-testid="checklist">
      <div className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <h2 className="flex items-center gap-3 text-[17px] font-semibold text-white">
            <ListChecks className="h-6 w-6 text-[#f5b04a]" />
            Para marcar ({items.length})
          </h2>
        </div>
        <p className="mt-1 text-[13px] text-[#b4bfc1]">
          Marque quando o dinheiro entrar ou quando pagar. Só o que está marcado conta na carteira.
        </p>
        <ul className="mt-3 divide-y divide-white/[0.07]">
          {items.map((t) => {
            const income = t.type === "income"
            const late = t.date < today
            const day = parseLocalDate(t.date).getDate()
            return (
              <li key={t.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={false}
                  aria-label={`Marcar ${t.description} como ${income ? "recebido" : "pago"}`}
                  onClick={() => onCheck(t)}
                  className="group flex w-full items-center gap-3 rounded-lg px-1 py-3 text-left transition-colors hover:bg-white/[0.03] sm:gap-4"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#5d6a6c] text-transparent transition-colors group-hover:border-[#2cc4b5] group-hover:text-[#2cc4b5]/60">
                    <Check className="h-4 w-4" strokeWidth={3} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold text-white">{t.description}</span>
                    <span className={cn("text-[13px]", late ? "text-[#ff6b78]" : "text-[#b4bfc1]")}>
                      Dia {day} · {late ? "atrasada" : income ? "a receber" : "a pagar"}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "shrink-0 whitespace-nowrap text-[15px] font-semibold",
                      income ? "text-[#2cc4b5]" : "text-[#ff5b6a]"
                    )}
                  >
                    {income ? "+" : "-"}
                    {formatCurrency(t.amount)}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </DashCard>
  )
}
