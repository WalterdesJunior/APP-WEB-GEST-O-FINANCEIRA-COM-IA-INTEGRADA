"use client"

import { TrendingUp, TrendingDown, Wallet, Eye, EyeOff } from "lucide-react"
import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { formatCurrency } from "@/lib/store"
import { cn } from "@/lib/utils"

interface BalanceCardProps {
  balance: number
  income: number
  expenses: number
  /** Titulo do card (ex.: "Sobrou em Dezembro") */
  title?: string
  /** Linha extra abaixo do saldo (ex.: saldo acumulado) */
  footnote?: string
  incomeLabel?: string
  expensesLabel?: string
}

export function BalanceCard({
  balance,
  income,
  expenses,
  title = "Saldo Total",
  footnote,
  incomeLabel = "Entradas",
  expensesLabel = "Saidas",
}: BalanceCardProps) {
  const [showBalance, setShowBalance] = useState(true)

  return (
    <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-card to-secondary">
      <CardContent className="p-4 sm:p-6">
        <div className="flex items-start justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <div className="mt-2 flex items-center gap-2 sm:gap-3">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-foreground">
                {showBalance ? formatCurrency(balance) : "R$ ••••••"}
              </h2>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
                onClick={() => setShowBalance(!showBalance)}
              >
                {showBalance ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
                <span className="sr-only">
                  {showBalance ? "Ocultar saldo" : "Mostrar saldo"}
                </span>
              </Button>
            </div>
            <p
              className={cn(
                "mt-1 text-sm font-medium",
                balance >= 0 ? "text-primary" : "text-destructive"
              )}
            >
              {balance >= 0 ? "Saldo positivo" : "Saldo negativo"}
            </p>
            {footnote && (
              <p className="mt-1 text-xs text-muted-foreground">
                {showBalance ? footnote : "••••"}
              </p>
            )}
          </div>
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 sm:flex">
            <Wallet className="h-6 w-6 text-primary" />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-6 sm:gap-4">
          <div className="flex min-w-0 items-center gap-2 rounded-lg bg-primary/10 p-2.5 sm:gap-3 sm:p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full sm:h-10 sm:w-10 bg-primary/20">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs text-muted-foreground">{incomeLabel}</p>
              <p className="truncate text-sm font-semibold text-primary">
                {showBalance ? formatCurrency(income) : "••••"}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-2 rounded-lg bg-destructive/10 p-2.5 sm:gap-3 sm:p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full sm:h-10 sm:w-10 bg-destructive/20">
              <TrendingDown className="h-5 w-5 text-destructive" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs text-muted-foreground">{expensesLabel}</p>
              <p className="truncate text-sm font-semibold text-destructive">
                {showBalance ? formatCurrency(expenses) : "••••"}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
