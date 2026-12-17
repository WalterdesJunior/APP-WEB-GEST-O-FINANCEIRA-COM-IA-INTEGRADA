"use client"

import { useMemo, useState } from "react"
import { ArrowDownLeft, ArrowUpRight } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { categoryLabels, type CategoryType, type TransactionType } from "@/lib/types"
import { formatCurrency } from "@/lib/store"
import type { InstallmentOptions, NewTransaction } from "@/lib/finance-context"
import { useMonth } from "@/lib/month-context"
import {
  addMonthsToDate,
  defaultDateForMonth,
  monthOf,
  monthShortLabel,
  splitInstallments,
} from "@/lib/month"
import { cn } from "@/lib/utils"

const INCOME_CATEGORIES: CategoryType[] = ["salario", "comissao", "extra", "investimentos", "outros"]
const EXPENSE_CATEGORIES: CategoryType[] = [
  "alimentacao",
  "transporte",
  "moradia",
  "lazer",
  "saude",
  "educacao",
  "outros",
]

const MAX_REPEAT = 72
const SELECTED =
  "border-primary bg-primary/15 text-primary hover:bg-primary/20 hover:text-primary dark:border-primary dark:bg-primary/15 dark:hover:bg-primary/20"

/** Aceita "1.234,56", "1234,56" e "1234.56". */
function parseAmount(text: string): number {
  const t = text.trim()
  const normalized = t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t
  return Number.parseFloat(normalized)
}

interface TransactionFormProps {
  onSubmit: (data: NewTransaction, installments?: InstallmentOptions) => void
}

/** Botoes "Recebi" e "Gastei" + formulario de lancamento (a vista, parcelado ou todo mes). */
export function TransactionForm({ onSubmit }: TransactionFormProps) {
  const { month } = useMonth()
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<TransactionType>("expense")
  const [description, setDescription] = useState("")
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState<CategoryType>("outros")
  const [date, setDate] = useState(() => defaultDateForMonth(month))
  const [repeat, setRepeat] = useState(false)
  const [count, setCount] = useState("3")
  const [amountIs, setAmountIs] = useState<InstallmentOptions["amountIs"]>("total")

  const isIncome = type === "income"

  const openWith = (t: TransactionType) => {
    setType(t)
    setDescription("")
    setAmount("")
    setCategory(t === "income" ? "salario" : "outros")
    setDate(defaultDateForMonth(month))
    setRepeat(false)
    setCount(t === "income" ? "12" : "3")
    setAmountIs("total")
    setOpen(true)
  }

  const changeType = (t: TransactionType) => {
    if (t === type) return
    setType(t)
    setCategory(t === "income" ? "salario" : "outros")
    setCount(t === "income" ? "12" : "3")
  }

  const value = parseAmount(amount)
  const times = Math.floor(Number(count))
  const validTimes = Number.isFinite(times) && times >= 2 && times <= MAX_REPEAT
  // Renda que se repete: o valor informado e o de cada mes
  const effectiveAmountIs = isIncome ? "parcela" : amountIs

  const preview = useMemo(() => {
    if (!repeat || !validTimes || !(value > 0) || !date) return null
    const amounts =
      effectiveAmountIs === "total"
        ? splitInstallments(value, times)
        : Array.from({ length: times }, () => value)
    const total = amounts.reduce((s, a) => s + a, 0)
    const first = monthShortLabel(monthOf(date))
    const last = monthShortLabel(monthOf(addMonthsToDate(date, times - 1)))
    const differs = amounts[0] !== amounts[amounts.length - 1]
    return { amounts, total, first, last, differs }
  }, [repeat, validTimes, value, date, effectiveAmountIs, times])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!description.trim() || !(value > 0) || !date) return
    if (repeat && !validTimes) return

    const data: NewTransaction = {
      description: description.trim(),
      amount: Math.round(value * 100) / 100,
      type,
      category,
      date,
    }
    onSubmit(data, repeat ? { count: times, amountIs: effectiveAmountIs } : undefined)

    if (repeat && preview) {
      toast.success(
        isIncome
          ? `Lancado todo mes, de ${preview.first} ate ${preview.last}`
          : `Parcelado em ${times}x, de ${preview.first} ate ${preview.last}`
      )
    } else {
      toast.success(isIncome ? "Entrada adicionada" : "Gasto adicionado")
    }
    setOpen(false)
  }

  const categories = isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          onClick={() => openWith("income")}
        >
          <ArrowDownLeft className="h-4 w-4" />
          Recebi
        </Button>
        <Button
          type="button"
          variant="destructive"
          className="gap-2"
          onClick={() => openWith("expense")}
        >
          <ArrowUpRight className="h-4 w-4" />
          Gastei
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{isIncome ? "Dinheiro que entrou" : "Novo gasto"}</DialogTitle>
            <DialogDescription>
              {isIncome
                ? "Salario, comissao, um extra... Se recebe todo mes, marque \"Todo mes\"."
                : "Comprou parcelado? Marque \"Parcelado\" e as parcelas aparecem nos proximos meses."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Tipo">
              <Button
                type="button"
                role="radio"
                aria-checked={isIncome}
                variant="outline"
                className={cn(isIncome && SELECTED)}
                onClick={() => changeType("income")}
              >
                Recebi
              </Button>
              <Button
                type="button"
                role="radio"
                aria-checked={!isIncome}
                variant="outline"
                className={cn(
                  !isIncome &&
                    "border-destructive bg-destructive/15 text-destructive hover:bg-destructive/20 hover:text-destructive dark:border-destructive dark:bg-destructive/15 dark:hover:bg-destructive/20"
                )}
                onClick={() => changeType("expense")}
              >
                Gastei
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descricao</Label>
              <Input
                id="description"
                placeholder={isIncome ? "Ex: Salario, comissao" : "Ex: Mercado, cartao, conta de luz"}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={200}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="amount">Valor (R$)</Label>
                <Input
                  id="amount"
                  type="text"
                  inputMode="decimal"
                  placeholder="0,00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ""))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">{repeat ? "Primeiro mes" : "Data"}</Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Categoria</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as CategoryType)}>
                <SelectTrigger id="category" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {categoryLabels[cat]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3 rounded-lg border border-border p-3">
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Repeticao">
                <Button
                  type="button"
                  role="radio"
                  aria-checked={!repeat}
                  size="sm"
                  variant="outline"
                  className={cn(!repeat && SELECTED)}
                  onClick={() => setRepeat(false)}
                >
                  {isIncome ? "So esta vez" : "A vista"}
                </Button>
                <Button
                  type="button"
                  role="radio"
                  aria-checked={repeat}
                  size="sm"
                  variant="outline"
                  className={cn(repeat && SELECTED)}
                  onClick={() => setRepeat(true)}
                >
                  {isIncome ? "Todo mes" : "Parcelado"}
                </Button>
              </div>

              {repeat && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="count">
                      {isIncome ? "Por quantos meses?" : "Quantas parcelas?"}
                    </Label>
                    <Input
                      id="count"
                      type="number"
                      inputMode="numeric"
                      min={2}
                      max={MAX_REPEAT}
                      value={count}
                      onChange={(e) => setCount(e.target.value)}
                      required
                    />
                    {!validTimes && count !== "" && (
                      <p className="text-xs text-destructive">Use de 2 a {MAX_REPEAT}.</p>
                    )}
                  </div>

                  {!isIncome && (
                    <div className="space-y-2">
                      <Label>O valor que digitei e</Label>
                      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="O valor e">
                        <Button
                          type="button"
                          role="radio"
                          aria-checked={amountIs === "total"}
                          size="sm"
                          variant="outline"
                  className={cn((amountIs === "total") && SELECTED)}
                          onClick={() => setAmountIs("total")}
                        >
                          O total da compra
                        </Button>
                        <Button
                          type="button"
                          role="radio"
                          aria-checked={amountIs === "parcela"}
                          size="sm"
                          variant="outline"
                  className={cn((amountIs === "parcela") && SELECTED)}
                          onClick={() => setAmountIs("parcela")}
                        >
                          O valor da parcela
                        </Button>
                      </div>
                    </div>
                  )}

                  {preview && (
                    <p className="rounded-md bg-secondary/60 p-2 text-sm text-foreground" data-testid="installment-preview">
                      {isIncome ? (
                        <>
                          {formatCurrency(preview.amounts[0])} por mes, de{" "}
                          <strong>{preview.first}</strong> ate <strong>{preview.last}</strong>
                        </>
                      ) : (
                        <>
                          {times}x de {formatCurrency(preview.amounts[0])}
                          {preview.differs && ` (ultimas de ${formatCurrency(preview.amounts[preview.amounts.length - 1])})`}
                          {" "}= {formatCurrency(preview.total)}
                          <br />
                          De <strong>{preview.first}</strong> ate <strong>{preview.last}</strong>
                        </>
                      )}
                    </p>
                  )}
                </>
              )}
            </div>

            <div className="flex gap-2 pt-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="flex-1">
                Salvar
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
