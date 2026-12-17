"use client"

import { useMemo, useState } from "react"
import { Search, Filter } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/layout/page-header"
import { MonthPicker } from "@/components/month/month-picker"
import { TransactionForm } from "@/components/transactions/transaction-form"
import { TransactionList } from "@/components/transactions/transaction-list"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Transaction, TransactionType } from "@/lib/types"
import { useFinance } from "@/lib/finance-context"
import { useMonth } from "@/lib/month-context"
import { monthLabel, monthOf } from "@/lib/month"
import { calculateTotalIncome, calculateTotalExpenses, formatCurrency } from "@/lib/store"
import { cn } from "@/lib/utils"

export default function TransacoesPage() {
  const {
    transactions,
    addTransaction,
    deleteTransaction,
    deleteInstallmentGroup,
    restoreTransactions,
  } = useFinance()
  const { month } = useMonth()
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<"all" | TransactionType>("all")

  const monthTransactions = useMemo(
    () => transactions.filter((t) => monthOf(t.date) === month),
    [transactions, month]
  )

  const undoToast = (title: string, description: string, removed: Transaction[]) => {
    toast(title, {
      description,
      action: { label: "Desfazer", onClick: () => restoreTransactions(removed) },
    })
  }

  const handleDelete = (t: Transaction) => {
    deleteTransaction(t.id)
    undoToast("Transacao excluida", t.description, [t])
  }

  const handleDeleteGroup = (t: Transaction) => {
    if (!t.installmentGroup) return handleDelete(t)
    const removed = transactions.filter((x) => x.installmentGroup === t.installmentGroup)
    deleteInstallmentGroup(t.installmentGroup)
    undoToast(`${removed.length} lancamentos excluidos`, t.description, removed)
  }

  const term = searchTerm.trim().toLowerCase()
  const filteredTransactions = monthTransactions.filter((t) => {
    const matchesSearch = !term || t.description.toLowerCase().includes(term)
    const matchesType = filterType === "all" || t.type === filterType
    return matchesSearch && matchesType
  })

  const totalIncome = calculateTotalIncome(monthTransactions)
  const totalExpenses = calculateTotalExpenses(monthTransactions)
  const left = totalIncome - totalExpenses

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-6 lg:p-8">
      <PageHeader
        title="Transacoes"
        description="O que entrou e o que saiu em cada mes"
        action={<TransactionForm onSubmit={addTransaction} />}
      />

      <MonthPicker className="mb-4" />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <Card className="gap-2 border-border bg-card py-4 sm:gap-4 sm:py-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground sm:text-sm">
              Entrou
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="truncate text-lg font-bold text-primary sm:text-2xl" data-testid="month-income">
              {formatCurrency(totalIncome)}
            </p>
          </CardContent>
        </Card>
        <Card className="gap-2 border-border bg-card py-4 sm:gap-4 sm:py-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground sm:text-sm">
              Saiu
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="truncate text-lg font-bold text-destructive sm:text-2xl" data-testid="month-expenses">
              {formatCurrency(totalExpenses)}
            </p>
          </CardContent>
        </Card>
        <Card className="col-span-2 gap-2 border-border bg-card py-4 sm:col-span-1 sm:gap-4 sm:py-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground sm:text-sm">
              {left >= 0 ? "Sobrou" : "Faltou"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p
              className={cn(
                "truncate text-lg font-bold sm:text-2xl",
                left >= 0 ? "text-foreground" : "text-destructive"
              )}
            >
              {formatCurrency(Math.abs(left))}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar neste mes..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select
          value={filterType}
          onValueChange={(value) => setFilterType(value as "all" | TransactionType)}
        >
          <SelectTrigger className="w-full sm:w-40">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Filtrar" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            <SelectItem value="income">Entradas</SelectItem>
            <SelectItem value="expense">Saidas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <TransactionList
        transactions={filteredTransactions}
        onDelete={handleDelete}
        onDeleteGroup={handleDeleteGroup}
        emptyText={
          monthTransactions.length === 0
            ? `Nada lancado em ${monthLabel(month)}`
            : "Nenhuma transacao encontrada"
        }
      />
    </div>
  )
}
