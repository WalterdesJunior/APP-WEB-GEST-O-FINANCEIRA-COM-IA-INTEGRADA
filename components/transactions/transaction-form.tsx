"use client"

import { useEffect, useMemo, useState } from "react"
import { ArrowDownLeft, ArrowDownToLine, ArrowUpRight } from "lucide-react"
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
import {
  categoryLabels,
  type CategoryType,
  type Transaction,
  type TransactionType,
} from "@/lib/types"
import { formatCurrency, todayISO } from "@/lib/store"
import { Checkbox } from "@/components/ui/checkbox"
import {
  useFinance,
  type InstallmentOptions,
  type NewTransaction,
  type TransactionChanges,
} from "@/lib/finance-context"
import { useMonth } from "@/lib/month-context"
import {
  addMonthsToDate,
  defaultDateForMonth,
  monthOf,
  monthDiff,
  monthShortLabel,
  shiftMonth,
  withDay,
  splitInstallments,
} from "@/lib/month"
import { cn } from "@/lib/utils"

const INCOME_CATEGORIES: CategoryType[] = ["salario", "comissao", "extra", "investimentos", "outros"]
const EXPENSE_CATEGORIES: CategoryType[] = [
  "cartao",
  "contas",
  "alimentacao",
  "transporte",
  "moradia",
  "lazer",
  "saude",
  "educacao",
  "outros",
]

const MAX_REPEAT = 72

type RepeatMode = "none" | "parcelado" | "mensal"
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
  /** Lancamento a editar: abre o formulario preenchido */
  editing?: Transaction | null
  /** Chamado ao fechar a edicao */
  onEditClose?: () => void
  /** Excluir so este lancamento */
  onDelete?: (transaction: Transaction) => void
  /** Excluir todos os meses / parcelas do grupo */
  onDeleteGroup?: (transaction: Transaction) => void
}

type EditScope = "one" | "following"

/** Botoes "Recebi" e "Gastei" + formulario de lancamento (a vista, parcelado ou todo mes) e de edicao. */
export function TransactionForm({
  onSubmit,
  editing,
  onEditClose,
  onDelete,
  onDeleteGroup,
}: TransactionFormProps) {
  const { month } = useMonth()
  const { transactions, updateTransactions } = useFinance()
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<TransactionType>("expense")
  const [description, setDescription] = useState("")
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState<CategoryType>("outros")
  const [date, setDate] = useState(() => defaultDateForMonth(month))
  const [mode, setMode] = useState<RepeatMode>("none")
  const [count, setCount] = useState("3")
  const [amountIs, setAmountIs] = useState<InstallmentOptions["amountIs"]>("total")
  // null = automatico (pago se a data ja chegou)
  const [paidChoice, setPaidChoice] = useState<boolean | null>(null)
  const [scope, setScope] = useState<EditScope>("one")
  const [confirmDelete, setConfirmDelete] = useState(false)
  const isEdit = !!editing

  // Lancamentos do mesmo grupo (todo mes / parcelado) deste mes em diante
  const following = useMemo(() => {
    if (!editing?.installmentGroup) return []
    return transactions
      .filter((t) => t.installmentGroup === editing.installmentGroup && t.date >= editing.date)
      .sort((a, b) => a.date.localeCompare(b.date))
  }, [editing, transactions])

  useEffect(() => {
    if (!editing) return
    setType(editing.type)
    setDescription(editing.description)
    setAmount(editing.amount.toFixed(2).replace(".", ","))
    setCategory(editing.category)
    setDate(editing.date)
    setMode("none")
    setPaidChoice(editing.paid !== false)
    setScope("one")
    setConfirmDelete(false)
    setOpen(true)
  }, [editing])

  const changeOpen = (o: boolean) => {
    setOpen(o)
    if (!o && isEdit) onEditClose?.()
  }

  const isIncome = type === "income"
  const repeat = mode !== "none"
  const paid = paidChoice ?? (!!date && date <= todayISO())

  const openWith = (t: TransactionType) => {
    setType(t)
    setDescription("")
    setAmount("")
    setCategory(t === "income" ? "salario" : "outros")
    setDate(defaultDateForMonth(month))
    setMode("none")
    setCount(t === "income" ? "12" : "3")
    setAmountIs("total")
    setPaidChoice(null)
    setOpen(true)
  }

  const changeType = (t: TransactionType) => {
    if (t === type) return
    setType(t)
    setCategory(t === "income" ? "salario" : "outros")
    setCount(t === "income" ? "12" : "3")
    if (t === "income" && mode === "parcelado") setMode("mensal")
  }

  const changeMode = (m: RepeatMode) => {
    setMode(m)
    if (m === "mensal") setCount("12")
    if (m === "parcelado") setCount("3")
  }

  const value = parseAmount(amount)
  const times = Math.floor(Number(count))
  const validTimes = Number.isFinite(times) && times >= 2 && times <= MAX_REPEAT
  // Todo mes: o valor informado e o de cada mes
  const effectiveAmountIs = mode === "parcelado" ? amountIs : "parcela"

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
    if (editing) return saveEdit(editing)
    if (repeat && !validTimes) return

    const data: NewTransaction = {
      description: description.trim(),
      amount: Math.round(value * 100) / 100,
      type,
      category,
      date,
      paid,
    }
    onSubmit(
      data,
      repeat
        ? {
            count: times,
            amountIs: effectiveAmountIs,
            kind: mode === "parcelado" ? "parcela" : "mensal",
          }
        : undefined
    )

    if (repeat && preview) {
      toast.success(
        mode === "mensal"
          ? `Lancado todo mes, de ${preview.first} ate ${preview.last}`
          : `Parcelado em ${times}x, de ${preview.first} ate ${preview.last}`
      )
    } else {
      toast.success(isIncome ? "Entrada adicionada" : "Gasto adicionado")
    }
    setOpen(false)
  }

  const saveEdit = (original: Transaction) => {
    const newAmount = Math.round(value * 100) / 100
    const common: TransactionChanges = {}
    if (description.trim() !== original.description) common.description = description.trim()
    if (newAmount !== original.amount) common.amount = newAmount
    if (type !== original.type) common.type = type
    if (category !== original.category) common.category = category

    const updates: { id: string; changes: TransactionChanges }[] = []
    const thisChanges: TransactionChanges = { ...common }
    if (date !== original.date) thisChanges.date = date
    if (paid !== (original.paid !== false)) thisChanges.paid = paid
    updates.push({ id: original.id, changes: thisChanges })

    if (scope === "following") {
      // Mesmo deslocamento de mes e o mesmo dia para os proximos
      const delta = monthDiff(monthOf(original.date), monthOf(date))
      const day = Number(date.slice(8, 10))
      const dateChanged = date !== original.date
      for (const t of following) {
        if (t.id === original.id) continue
        const changes: TransactionChanges = { ...common }
        if (dateChanged) changes.date = withDay(shiftMonth(monthOf(t.date), delta), day)
        updates.push({ id: t.id, changes })
      }
    }

    const changed = updates.some((u) => Object.keys(u.changes).length > 0)
    if (changed) {
      updateTransactions(updates)
      toast.success(
        scope === "following" && following.length > 1
          ? `Alterado neste e nos proximos ${following.length - 1} meses`
          : "Lancamento alterado"
      )
    }
    changeOpen(false)
  }

  const baseCategories = isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
  // Mantem a categoria atual na lista, mesmo que seja de outro tipo
  const categories = baseCategories.includes(category) ? baseCategories : [...baseCategories, category]

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:flex">
        <Button
          type="button"
          className="h-12 gap-2.5 rounded-xl bg-gradient-to-b from-[#2bbfb1] to-[#1f9f94] px-5 text-[15px] font-semibold text-[#03211e] shadow-[0_8px_24px_-10px_rgba(44,196,181,0.7)] hover:from-[#33cbbc] hover:to-[#22aa9e]"
          onClick={() => openWith("income")}
        >
          <ArrowDownToLine className="h-5 w-5" strokeWidth={2.2} />
          Recebi
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-12 gap-2.5 rounded-xl border-[#2bbfb1]/70 bg-[#0a1416] px-5 text-[15px] font-semibold text-white hover:border-[#2bbfb1] hover:bg-[#0f2224] hover:text-white dark:border-[#2bbfb1]/70 dark:bg-[#0a1416] dark:hover:bg-[#0f2224]"
          onClick={() => openWith("expense")}
        >
          <ArrowUpRight className="h-5 w-5" strokeWidth={2.2} />
          Gastei
        </Button>
      </div>

      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isEdit ? "Editar lancamento" : isIncome ? "Dinheiro que entrou" : "Novo gasto"}
            </DialogTitle>
            <DialogDescription>
              {isEdit
                ? "Mude o que precisar e toque em Salvar."
                : isIncome
                ? "Salario, comissao, um extra... Se recebe todo mes, marque \"Todo mes\"."
                : "Anote a conta e marque quando pagar. Parcelado ou todo mes: ja aparece nos proximos meses."}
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
                <Label htmlFor="date">{repeat && !isEdit ? "Primeiro mes" : "Data"}</Label>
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

            {isEdit && following.length > 1 && (
              <div className="space-y-2 rounded-lg border border-border p-3">
                <Label>Aplicar a mudanca em</Label>
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Aplicar em">
                  <Button
                    type="button"
                    role="radio"
                    aria-checked={scope === "one"}
                    size="sm"
                    variant="outline"
                    className={cn("h-auto min-h-8 whitespace-normal px-2 py-1.5", scope === "one" && SELECTED)}
                    onClick={() => setScope("one")}
                  >
                    So este mes
                  </Button>
                  <Button
                    type="button"
                    role="radio"
                    aria-checked={scope === "following"}
                    size="sm"
                    variant="outline"
                    className={cn("h-auto min-h-8 whitespace-normal px-2 py-1.5", scope === "following" && SELECTED)}
                    onClick={() => setScope("following")}
                  >
                    Este e os proximos ({following.length})
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  {scope === "following"
                    ? `Muda daqui ate ${monthShortLabel(monthOf(following[following.length - 1].date))}. Os meses anteriores ficam como estao.`
                    : "Os outros meses ficam como estao."}
                </p>
              </div>
            )}

            {!isEdit && (
            <div className="space-y-3 rounded-lg border border-border p-3">
              <div
                className={cn("grid gap-2", isIncome ? "grid-cols-2" : "grid-cols-3")}
                role="radiogroup"
                aria-label="Repeticao"
              >
                {(isIncome
                  ? ([
                      ["none", "So esta vez"],
                      ["mensal", "Todo mes"],
                    ] as const)
                  : ([
                      ["none", "A vista"],
                      ["parcelado", "Parcelado"],
                      ["mensal", "Todo mes"],
                    ] as const)
                ).map(([m, label]) => (
                  <Button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={mode === m}
                    size="sm"
                    variant="outline"
                    className={cn("px-2", mode === m && SELECTED)}
                    onClick={() => changeMode(m)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
              {mode === "mensal" && !isIncome && (
                <p className="text-xs text-muted-foreground">
                  Para contas que se repetem: consorcio, faculdade, aluguel, internet...
                </p>
              )}

              {repeat && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="count">
                      {mode === "mensal" ? "Por quantos meses?" : "Quantas parcelas?"}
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

                  {mode === "parcelado" && (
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
                      {mode === "mensal" ? (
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
            )}

            <label
              htmlFor="paid"
              className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3"
            >
              <Checkbox
                id="paid"
                checked={paid}
                onCheckedChange={(c) => setPaidChoice(c === true)}
                className="mt-0.5"
              />
              <span className="text-sm">
                <span className="font-medium text-foreground">
                  {isIncome ? "Ja recebi" : "Ja paguei"}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {isEdit
                    ? "Vale so para este mes."
                    : repeat
                    ? `Vale para o primeiro mes. Os proximos ficam "a ${isIncome ? "receber" : "pagar"}" ate voce marcar.`
                    : `Deixe desmarcado para anotar e marcar depois, quando ${isIncome ? "receber" : "pagar"}.`}
                </span>
              </span>
            </label>

            {editing && onDelete && (
              <div className="rounded-lg border border-destructive/40 p-3">
                {!confirmDelete ? (
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => setConfirmDelete(true)}
                  >
                    Excluir este lancamento
                  </Button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-center text-sm text-foreground">Excluir &quot;{editing.description}&quot;?</p>
                    <div className={cn("grid gap-2", editing.installmentGroup ? "grid-cols-2" : "grid-cols-1")}>
                      <Button
                        type="button"
                        variant={editing.installmentGroup ? "outline" : "destructive"}
                        onClick={() => {
                          onDelete(editing)
                          changeOpen(false)
                        }}
                      >
                        {editing.installmentGroup ? "So este mes" : "Sim, excluir"}
                      </Button>
                      {editing.installmentGroup && onDeleteGroup && (
                        <Button
                          type="button"
                          variant="destructive"
                          onClick={() => {
                            onDeleteGroup(editing)
                            changeOpen(false)
                          }}
                        >
                          Todos os meses
                        </Button>
                      )}
                    </div>
                    <Button type="button" variant="ghost" size="sm" className="w-full" onClick={() => setConfirmDelete(false)}>
                      Nao excluir
                    </Button>
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => changeOpen(false)}>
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
