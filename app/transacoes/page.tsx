"use client"

import { useState } from "react"
import { Search, Filter } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/layout/page-header"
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
import type { TransactionType } from "@/lib/types"
import { useFinance } from "@/lib/finance-context"
import {
  calculateTotalIncome,
  calculateTotalExpenses,
  formatCurrency,
} from "@/lib/store"

export default function TransacoesPage() {
  const { transactions, addTransaction, deleteTransaction } = useFinance()
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<"all" | TransactionType>("all")

  const handleDeleteTransaction = (id: string) => {
    const removed = transactions.find((t) => t.id === id)
    deleteTransaction(id)
    if (removed) {
      toast("Transacao excluida", {
        description: removed.description,
        action: {
          label: "Desfazer",
          onClick: () => {
            const { id: _id, createdAt: _c, ...rest } = removed
            addTransaction(rest)
          },
        },
      })
    }
  }

  const filteredTransactions = transactions.filter((t) => {
    const matchesSearch = t.description
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
    const matchesType = filterType === "all" || t.type === filterType
    return matchesSearch && matchesType
  })

  const totalIncome = calculateTotalIncome(transactions)
  const totalExpenses = calculateTotalExpenses(transactions)

  return (
        <div className="mx-auto max-w-5xl p-4 sm:p-6 lg:p-8">
          <PageHeader
            title="Transacoes"
            description="Gerencie suas entradas e saidas"
            action={<TransactionForm onSubmit={addTransaction} />}
          />

          <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4">
            <Card className="gap-2 border-border bg-card py-4 sm:gap-4 sm:py-6">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground sm:text-sm">
                  Total de Entradas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="truncate text-lg font-bold text-primary sm:text-2xl">
                  {formatCurrency(totalIncome)}
                </p>
              </CardContent>
            </Card>
            <Card className="gap-2 border-border bg-card py-4 sm:gap-4 sm:py-6">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground sm:text-sm">
                  Total de Saidas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="truncate text-lg font-bold text-destructive sm:text-2xl">
                  {formatCurrency(totalExpenses)}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="mb-6 flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar transacoes..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select
              value={filterType}
              onValueChange={(value) =>
                setFilterType(value as "all" | TransactionType)
              }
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
            onDelete={handleDeleteTransaction}
          />
        </div>
  )
}
