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
}

export function BalanceCard({ balance, income, expenses }: BalanceCardProps) {
  const [showBalance, setShowBalance] = useState(true)

  return (
    <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-card to-secondary">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Saldo Total</p>
            <div className="mt-2 flex items-center gap-3">
              <h2 className="text-4xl font-bold tracking-tight text-foreground">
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
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <Wallet className="h-6 w-6 text-primary" />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="flex items-center gap-3 rounded-lg bg-primary/10 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Entradas</p>
              <p className="text-sm font-semibold text-primary">
                {showBalance ? formatCurrency(income) : "••••"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/20">
              <TrendingDown className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Saidas</p>
              <p className="text-sm font-semibold text-destructive">
                {showBalance ? formatCurrency(expenses) : "••••"}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
