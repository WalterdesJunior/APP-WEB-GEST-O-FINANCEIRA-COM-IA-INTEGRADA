"use client"

import { ArrowDownLeft, ArrowUpRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { categoryLabels, type Transaction } from "@/lib/types"
import { formatCurrency, formatDate } from "@/lib/store"
import { installmentLabel } from "@/components/transactions/transaction-list"
import { cn } from "@/lib/utils"
import Link from "next/link"

interface RecentTransactionsProps {
  transactions: Transaction[]
  title?: string
}

export function RecentTransactions({
  transactions,
  title = "Transacoes Recentes",
}: RecentTransactionsProps) {
  const recentTransactions = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5)

  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base font-medium">{title}</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/transacoes" className="text-primary hover:text-primary/80">
            Ver todas
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {recentTransactions.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Nada lancado neste mes
            </p>
          )}
          {recentTransactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex items-center justify-between gap-3 rounded-lg bg-secondary/50 p-3 transition-colors hover:bg-secondary"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                    transaction.type === "income"
                      ? "bg-primary/20 text-primary"
                      : "bg-destructive/20 text-destructive"
                  )}
                >
                  {transaction.type === "income" ? (
                    <ArrowDownLeft className="h-5 w-5" />
                  ) : (
                    <ArrowUpRight className="h-5 w-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {transaction.description}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {categoryLabels[transaction.category] ?? transaction.category} •{" "}
                    {formatDate(transaction.date)}
                    {installmentLabel(transaction) && ` • ${installmentLabel(transaction)}`}
                  </p>
                </div>
              </div>
              <p
                className={cn(
                  "shrink-0 text-sm font-semibold",
                  transaction.type === "income" ? "text-primary" : "text-destructive"
                )}
              >
                {transaction.type === "income" ? "+" : "-"}
                {formatCurrency(transaction.amount)}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
