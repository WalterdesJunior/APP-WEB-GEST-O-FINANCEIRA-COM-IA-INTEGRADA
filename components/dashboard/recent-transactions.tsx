"use client"

import { ArrowDown, ArrowUp, CalendarCheck, Check, MoreVertical, Pencil, Rows3, Undo2 } from "lucide-react"
import Link from "next/link"
import { DashCard, DashCardHeader } from "@/components/dashboard/dash-card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { categoryLabels, type Transaction } from "@/lib/types"
import { formatCurrency, todayISO } from "@/lib/store"
import { installmentLabel, isPaid } from "@/components/transactions/transaction-list"
import { cn } from "@/lib/utils"

interface RecentTransactionsProps {
  transactions: Transaction[]
  title?: string
  onEdit?: (t: Transaction) => void
  onTogglePaid?: (t: Transaction) => void
  limit?: number
}

const ddmm = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`

export function RecentTransactions({
  transactions,
  title = "Lançamentos",
  onEdit,
  onTogglePaid,
  limit = 4,
}: RecentTransactionsProps) {
  const rows = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit)
  const today = todayISO()

  return (
    <DashCard className="h-full">
      <div className="flex h-full flex-col gap-2 p-5">
        <DashCardHeader icon={Rows3} title={title} href="/transacoes" className="mb-1" />
        {rows.length === 0 && (
          <p className="flex flex-1 items-center justify-center py-10 text-sm text-[#b4bfc1]">
            Nada lançado neste mês
          </p>
        )}
        <ul className="divide-y divide-white/[0.07]" data-testid="recent-list">
          {rows.map((t) => {
            const income = t.type === "income"
            const paid = isPaid(t)
            const tag = installmentLabel(t)
            return (
              <li key={t.id} className="flex items-center gap-3 py-3 sm:gap-4">
                <span
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
                    income ? "bg-[#103133]" : "bg-[#3a1419]"
                  )}
                >
                  {income ? (
                    <ArrowDown className="h-5 w-5 text-[#2cc4b5]" strokeWidth={2.4} />
                  ) : (
                    <ArrowUp className="h-5 w-5 text-[#ff5b6a]" strokeWidth={2.4} />
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => onEdit?.(t)}
                  disabled={!onEdit}
                  className="min-w-0 flex-1 text-left"
                  aria-label={onEdit ? `Editar ${t.description}` : undefined}
                >
                  <span className="block truncate text-[15px] font-semibold text-white">{t.description}</span>
                  <span className="block truncate text-[13px] text-[#b4bfc1]">
                    <span className="sm:hidden">{ddmm(t.date)}{!paid && (income ? " · a receber" : " · a pagar")} • </span>
                    {categoryLabels[t.category] ?? t.category}
                    {tag && ` • ${tag}`}
                  </span>
                </button>
                <span className="hidden w-14 shrink-0 text-right sm:block">
                  <span className="block text-[15px] text-[#dbe3e4]">{ddmm(t.date)}</span>
                  {!paid && (
                    <span
                      className={cn(
                        "block text-[11px] font-medium",
                        !income && t.date < today ? "text-[#ff6b78]" : "text-[#f5b04a]"
                      )}
                    >
                      {!income && t.date < today ? "atrasada" : income ? "a receber" : "a pagar"}
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    "shrink-0 whitespace-nowrap text-right text-[15px] font-semibold sm:w-32 sm:text-base",
                    income ? "text-[#2cc4b5]" : "text-[#ff5b6a]",
                    !paid && "opacity-70"
                  )}
                >
                  {income ? "+" : "-"}
                  {formatCurrency(t.amount)}
                </span>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className="-mr-2 flex h-9 w-7 shrink-0 items-center justify-center rounded-md text-[#c9d3d4] outline-none hover:bg-white/5 hover:text-white focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label={`Opções de ${t.description}`}
                  >
                    <MoreVertical className="h-5 w-5" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    {onTogglePaid && (
                      <DropdownMenuItem onSelect={() => onTogglePaid(t)}>
                        {paid ? <Undo2 className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                        {paid
                          ? "Desmarcar (tirar da carteira)"
                          : income
                          ? "Marcar como recebido"
                          : "Marcar como pago"}
                      </DropdownMenuItem>
                    )}
                    {onEdit && (
                      <DropdownMenuItem onSelect={() => onEdit(t)}>
                        <Pencil className="h-4 w-4" />
                        Editar ou excluir
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/transacoes">
                        <CalendarCheck className="h-4 w-4" />
                        Abrir Controle do mês
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            )
          })}
        </ul>
      </div>
    </DashCard>
  )
}
