"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { toast } from "sonner"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { CategoryType, Goal, Transaction, TransactionType } from "./types"
import { mockGoals, mockTransactions, todayISO } from "./store"
import { useAuth } from "./auth-context"
import { getSupabaseBrowserClient } from "./supabase/client"
import { addMonthsToDate, splitInstallments } from "./month"

/**
 * Fonte unica dos dados financeiros do app.
 *
 * - Com Supabase configurado: os dados ficam no banco, vinculados ao usuario
 *   logado, e sao sincronizados em tempo real entre PC e celular.
 * - Sem Supabase (modo local): os dados ficam salvos apenas neste navegador.
 */

const LOCAL_STORAGE_KEY = "fincontrol:data:v1"

export interface FinanceData {
  transactions: Transaction[]
  goals: Goal[]
}

export type NewTransaction = Omit<
  Transaction,
  | "id"
  | "createdAt"
  | "installmentGroup"
  | "installmentNumber"
  | "installmentTotal"
  | "recurrence"
>

export interface InstallmentOptions {
  /** Quantidade de parcelas (2 a 72) */
  count: number
  /** "total": o valor informado e o total da compra; "parcela": e o valor de cada parcela */
  amountIs: "total" | "parcela"
  /** "parcela" = compra parcelada (padrao); "mensal" = conta fixa / renda todo mes */
  kind?: "parcela" | "mensal"
}
export type NewGoal = Omit<Goal, "id" | "createdAt">

/** Campos que podem ser alterados ao editar um lancamento */
export type TransactionChanges = Partial<
  Pick<Transaction, "description" | "amount" | "type" | "category" | "date" | "paid">
>

interface FinanceContextValue extends FinanceData {
  /** true depois que os dados foram carregados */
  ready: boolean
  /** "cloud" = banco de dados (Supabase); "local" = apenas neste navegador */
  mode: "cloud" | "local"
  /** Lanca uma transacao; com `installments`, cria uma parcela em cada mes a partir da data */
  addTransaction: (data: NewTransaction, installments?: InstallmentOptions) => Promise<void>
  deleteTransaction: (id: string) => Promise<void>
  /** Exclui todas as parcelas de uma compra parcelada */
  deleteInstallmentGroup: (groupId: string) => Promise<void>
  /** Edita lancamentos (cada um com suas mudancas) */
  updateTransactions: (updates: { id: string; changes: TransactionChanges }[]) => Promise<void>
  /** Marca como pago/recebido (o "OK" da planilha) */
  setPaid: (id: string, paid: boolean) => Promise<void>
  /** Devolve transacoes excluidas (botao "Desfazer") */
  restoreTransactions: (rows: Transaction[]) => Promise<void>
  addGoal: (data: NewGoal) => Promise<void>
  depositToGoal: (id: string, amount: number) => Promise<void>
  deleteGoal: (id: string) => Promise<void>
  importData: (data: FinanceData) => Promise<void>
  loadSampleData: () => Promise<void>
  clearAll: () => Promise<void>
  refresh: () => Promise<void>
}

const FinanceContext = createContext<FinanceContextValue | null>(null)

/** UUID v4 (crypto.randomUUID so existe em HTTPS/localhost). */
function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    try {
      return crypto.randomUUID()
    } catch {}
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16)
  })
}

const isUUID = (v: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)

export function isValidFinanceData(value: unknown): value is FinanceData {
  if (!value || typeof value !== "object") return false
  const v = value as Record<string, unknown>
  return Array.isArray(v.transactions) && Array.isArray(v.goals)
}

function sampleData(): FinanceData {
  return {
    transactions: mockTransactions.map((t) => ({ ...t, id: newId() })),
    goals: mockGoals.map((g) => ({ ...g, id: newId() })),
  }
}

/* ---------- Conversao entre o formato do banco e o do app ---------- */

interface TransactionRow {
  id: string
  description: string
  amount: number | string
  type: TransactionType
  category: CategoryType
  date: string
  created_at: string
  installment_group?: string | null
  installment_number?: number | null
  installment_total?: number | null
  recurrence?: string | null
  paid?: boolean | null
}

interface GoalRow {
  id: string
  name: string
  target_amount: number | string
  current_amount: number | string
  deadline: string
  created_at: string
}

const fromTransactionRow = (r: TransactionRow): Transaction => ({
  id: r.id,
  description: r.description,
  amount: Number(r.amount),
  type: r.type,
  category: r.category,
  date: r.date,
  createdAt: r.created_at,
  installmentGroup: r.installment_group ?? null,
  installmentNumber: r.installment_number ?? null,
  installmentTotal: r.installment_total ?? null,
  recurrence: r.recurrence === "mensal" || r.recurrence === "parcela" ? r.recurrence : null,
  paid: r.paid ?? true,
})

const toTransactionRow = (t: Transaction) => ({
  id: t.id,
  description: t.description,
  amount: t.amount,
  type: t.type,
  category: t.category,
  date: t.date,
  created_at: t.createdAt,
  // So envia os campos de parcela quando existem (compativel com bancos sem o script 003)
  ...(t.installmentGroup
    ? {
        installment_group: t.installmentGroup,
        installment_number: t.installmentNumber,
        installment_total: t.installmentTotal,
        ...(t.recurrence ? { recurrence: t.recurrence } : {}),
      }
    : {}),
  // "paid" so e enviado quando falta pagar (compativel com bancos sem o script 004)
  ...(t.paid === false ? { paid: false } : {}),
})

const fromGoalRow = (r: GoalRow): Goal => ({
  id: r.id,
  name: r.name,
  targetAmount: Number(r.target_amount),
  currentAmount: Number(r.current_amount),
  deadline: r.deadline,
  createdAt: r.created_at,
})

const toGoalRow = (g: Goal) => ({
  id: g.id,
  name: g.name,
  target_amount: g.targetAmount,
  current_amount: g.currentAmount,
  deadline: g.deadline,
  created_at: g.createdAt,
})

async function fetchCloudData(supabase: SupabaseClient): Promise<FinanceData> {
  const [tx, goals] = await Promise.all([
    supabase
      .from("transactions")
      .select("*")
      .order("date", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("goals")
      .select("id, name, target_amount, current_amount, deadline, created_at")
      .order("created_at", { ascending: true }),
  ])
  if (tx.error) throw tx.error
  if (goals.error) throw goals.error
  return {
    transactions: (tx.data as TransactionRow[]).map(fromTransactionRow),
    goals: (goals.data as GoalRow[]).map(fromGoalRow),
  }
}

/** Substitui todos os dados do usuario no banco. */
async function replaceCloudData(supabase: SupabaseClient, userId: string, data: FinanceData) {
  const delTx = await supabase.from("transactions").delete().eq("user_id", userId)
  if (delTx.error) throw delTx.error
  const delGoals = await supabase.from("goals").delete().eq("user_id", userId)
  if (delGoals.error) throw delGoals.error

  if (data.transactions.length > 0) {
    const { error } = await supabase
      .from("transactions")
      .insert(
        data.transactions.map((t) => ({ ...toTransactionRow(t), user_id: userId })),
        { defaultToNull: false }
      )
    if (error) throw error
  }
  if (data.goals.length > 0) {
    const { error } = await supabase
      .from("goals")
      .insert(
        data.goals.map((g) => ({ ...toGoalRow(g), user_id: userId })),
        { defaultToNull: false }
      )
    if (error) throw error
  }
}

function reportError(error: unknown) {
  console.error(error)
  const message =
    error && typeof error === "object" && "message" in error && typeof error.message === "string"
      ? error.message
      : "Tente novamente."
  // Coluna que ainda nao existe no banco: falta rodar um script do Supabase
  const missing = /'(paid|recurrence|installment_\w+)' column|column "?(paid|recurrence|installment_\w+)"? (of relation "?\w+"? )?does not exist/i.exec(
    message
  )
  if (missing) {
    const script = /installment/.test(missing[0]) ? "003_parcelas.sql" : "004_pago.sql"
    toast.error("Falta atualizar o banco de dados", {
      description: `Rode o script ${script} no Supabase (SQL Editor) e tente de novo. Detalhe: ${message}`,
      duration: 15000,
    })
    return
  }
  toast.error("Nao foi possivel salvar no servidor", { description: message })
}

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const { enabled: cloudEnabled, user, loading: authLoading } = useAuth()
  const supabase = getSupabaseBrowserClient()
  const cloud = cloudEnabled && !!supabase && !!user
  const userId = user?.id ?? null

  const [data, setData] = useState<FinanceData>({ transactions: [], goals: [] })
  const [ready, setReady] = useState(false)
  const dataRef = useRef(data)
  dataRef.current = data

  /* ---------- Carregamento ---------- */

  const refresh = useCallback(async () => {
    if (cloud && supabase) {
      try {
        setData(await fetchCloudData(supabase))
      } catch (e) {
        console.error(e)
        toast.error("Nao foi possivel carregar seus dados", {
          description: "Verifique sua conexao com a internet.",
        })
      }
    }
  }, [cloud, supabase])

  useEffect(() => {
    if (authLoading) return
    setReady(false)

    if (cloudEnabled) {
      if (!cloud) {
        // deslogado: nada para mostrar (o AppShell leva para /login)
        setData({ transactions: [], goals: [] })
        setReady(true)
        return
      }
      refresh().finally(() => setReady(true))
      return
    }

    // Modo local
    try {
      const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY)
      const parsed = raw ? JSON.parse(raw) : null
      setData(isValidFinanceData(parsed) ? parsed : sampleData())
    } catch {
      setData(sampleData())
    }
    setReady(true)
  }, [authLoading, cloudEnabled, cloud, userId, refresh])

  /* ---------- Sincronizacao ---------- */

  // Modo local: salva no navegador a cada alteracao
  useEffect(() => {
    if (cloudEnabled || !ready) return
    try {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data))
    } catch {}
  }, [data, ready, cloudEnabled])

  // Modo nuvem: recarrega quando outro aparelho altera os dados
  useEffect(() => {
    if (!cloud || !supabase || !userId) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const scheduleRefresh = () => {
      clearTimeout(timer)
      timer = setTimeout(() => void refresh(), 400)
    }
    const channel = supabase
      .channel(`finance-${userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "transactions", filter: `user_id=eq.${userId}` },
        scheduleRefresh
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "goals", filter: `user_id=eq.${userId}` },
        scheduleRefresh
      )
      .subscribe()

    // Ao voltar para o app (ex.: desbloquear o celular), busca dados novos
    const onVisible = () => {
      if (document.visibilityState === "visible") scheduleRefresh()
    }
    document.addEventListener("visibilitychange", onVisible)

    return () => {
      clearTimeout(timer)
      document.removeEventListener("visibilitychange", onVisible)
      supabase.removeChannel(channel)
    }
  }, [cloud, supabase, userId, refresh])

  // Modo local: mantem abas diferentes do navegador sincronizadas
  useEffect(() => {
    if (cloudEnabled) return
    const onStorage = (e: StorageEvent) => {
      if (e.key !== LOCAL_STORAGE_KEY || !e.newValue) return
      try {
        const parsed = JSON.parse(e.newValue)
        if (isValidFinanceData(parsed)) setData(parsed)
      } catch {}
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [cloudEnabled])

  /* ---------- Operacoes (atualizacao otimista + gravacao no banco) ---------- */

  const runCloud = useCallback(
    async (op: (s: SupabaseClient) => PromiseLike<{ error: unknown }>, rollback: FinanceData) => {
      if (!cloud || !supabase) return
      try {
        const { error } = await op(supabase)
        if (error) throw error
      } catch (e) {
        setData(rollback)
        reportError(e)
      }
    },
    [cloud, supabase]
  )

  const addTransaction = useCallback(
    async (t: NewTransaction, installments?: InstallmentOptions) => {
      const before = dataRef.current
      const createdAt = new Date().toISOString()
      let rows: Transaction[]

      if (installments && installments.count >= 2) {
        const count = Math.min(Math.floor(installments.count), 72)
        const amounts =
          installments.amountIs === "total"
            ? splitInstallments(t.amount, count)
            : Array.from({ length: count }, () => t.amount)
        const group = newId()
        const today = todayISO()
        rows = amounts.map((amount, i) => {
          const date = addMonthsToDate(t.date, i)
          return {
            ...t,
            amount,
            id: newId(),
            date,
            createdAt,
            installmentGroup: group,
            installmentNumber: i + 1,
            installmentTotal: count,
            recurrence: installments.kind ?? "parcela",
            // Meses que ainda nao chegaram ficam "a pagar" / "a receber"
            paid: i === 0 || date <= today ? t.paid !== false : false,
          }
        })
      } else {
        rows = [{ ...t, id: newId(), createdAt, paid: t.paid !== false }]
      }

      setData((d) => ({ ...d, transactions: [...rows, ...d.transactions] }))
      await runCloud((s) => s.from("transactions").insert(rows.map(toTransactionRow), { defaultToNull: false }), before)
    },
    [runCloud]
  )

  const deleteTransaction = useCallback(
    async (id: string) => {
      const before = dataRef.current
      setData((d) => ({ ...d, transactions: d.transactions.filter((t) => t.id !== id) }))
      await runCloud((s) => s.from("transactions").delete().eq("id", id), before)
    },
    [runCloud]
  )

  const updateTransactions = useCallback(
    async (updates: { id: string; changes: TransactionChanges }[]) => {
      const list = updates.filter((u) => Object.keys(u.changes).length > 0)
      if (list.length === 0) return
      const before = dataRef.current
      const byId = new Map(list.map((u) => [u.id, u.changes]))
      setData((d) => ({
        ...d,
        transactions: d.transactions.map((t) => {
          const c = byId.get(t.id)
          return c ? { ...t, ...c } : t
        }),
      }))
      // Mesmas mudancas em varios lancamentos viram um unico pedido ao banco
      const groups = new Map<string, { row: Record<string, unknown>; ids: string[] }>()
      for (const u of list) {
        const row: Record<string, unknown> = {}
        const c = u.changes
        if (c.description !== undefined) row.description = c.description
        if (c.amount !== undefined) row.amount = c.amount
        if (c.type !== undefined) row.type = c.type
        if (c.category !== undefined) row.category = c.category
        if (c.date !== undefined) row.date = c.date
        if (c.paid !== undefined) row.paid = c.paid
        const key = JSON.stringify(row)
        const g = groups.get(key) ?? { row, ids: [] }
        g.ids.push(u.id)
        groups.set(key, g)
      }
      await runCloud(async (s) => {
        for (const { row, ids } of groups.values()) {
          const res = await s.from("transactions").update(row).in("id", ids)
          if (res.error) return res
        }
        return { error: null }
      }, before)
    },
    [runCloud]
  )

  const setPaid = useCallback(
    async (id: string, paid: boolean) => {
      const before = dataRef.current
      setData((d) => ({
        ...d,
        transactions: d.transactions.map((t) => (t.id === id ? { ...t, paid } : t)),
      }))
      await runCloud((s) => s.from("transactions").update({ paid }).eq("id", id), before)
    },
    [runCloud]
  )

  const restoreTransactions = useCallback(
    async (rows: Transaction[]) => {
      if (rows.length === 0) return
      const before = dataRef.current
      const ids = new Set(before.transactions.map((t) => t.id))
      const missing = rows.filter((t) => !ids.has(t.id))
      if (missing.length === 0) return
      setData((d) => ({ ...d, transactions: [...missing, ...d.transactions] }))
      await runCloud((s) => s.from("transactions").insert(missing.map(toTransactionRow), { defaultToNull: false }), before)
    },
    [runCloud]
  )

  const deleteInstallmentGroup = useCallback(
    async (groupId: string) => {
      const before = dataRef.current
      setData((d) => ({
        ...d,
        transactions: d.transactions.filter((t) => t.installmentGroup !== groupId),
      }))
      await runCloud(
        (s) => s.from("transactions").delete().eq("installment_group", groupId),
        before
      )
    },
    [runCloud]
  )

  const addGoal = useCallback(
    async (g: NewGoal) => {
      const before = dataRef.current
      const goal: Goal = { ...g, id: newId(), createdAt: new Date().toISOString() }
      setData((d) => ({ ...d, goals: [...d.goals, goal] }))
      await runCloud((s) => s.from("goals").insert(toGoalRow(goal)), before)
    },
    [runCloud]
  )

  const depositToGoal = useCallback(
    async (id: string, amount: number) => {
      const before = dataRef.current
      setData((d) => ({
        ...d,
        goals: d.goals.map((g) =>
          g.id === id ? { ...g, currentAmount: g.currentAmount + amount } : g
        ),
      }))
      await runCloud((s) => s.rpc("deposit_to_goal", { goal_id: id, value: amount }), before)
    },
    [runCloud]
  )

  const deleteGoal = useCallback(
    async (id: string) => {
      const before = dataRef.current
      setData((d) => ({ ...d, goals: d.goals.filter((g) => g.id !== id) }))
      await runCloud((s) => s.from("goals").delete().eq("id", id), before)
    },
    [runCloud]
  )

  const replaceAll = useCallback(
    async (incoming: FinanceData) => {
      // Garante IDs validos (backups antigos podiam ter IDs como "1", "2"...)
      const normalized: FinanceData = {
        transactions: incoming.transactions.map((t) => ({
          ...t,
          id: isUUID(t.id) ? t.id : newId(),
          amount: Number(t.amount),
          createdAt: t.createdAt || new Date().toISOString(),
        })),
        goals: incoming.goals.map((g) => ({
          ...g,
          id: isUUID(g.id) ? g.id : newId(),
          targetAmount: Number(g.targetAmount),
          currentAmount: Number(g.currentAmount) || 0,
          createdAt: g.createdAt || new Date().toISOString(),
        })),
      }
      const before = dataRef.current
      setData(normalized)
      if (cloud && supabase && userId) {
        try {
          await replaceCloudData(supabase, userId, normalized)
        } catch (e) {
          setData(before)
          reportError(e)
          throw e
        }
      }
    },
    [cloud, supabase, userId]
  )

  const importData = useCallback((d: FinanceData) => replaceAll(d), [replaceAll])
  const loadSampleData = useCallback(() => replaceAll(sampleData()), [replaceAll])
  const clearAll = useCallback(
    () => replaceAll({ transactions: [], goals: [] }),
    [replaceAll]
  )

  const value = useMemo<FinanceContextValue>(
    () => ({
      ...data,
      ready,
      mode: cloudEnabled ? "cloud" : "local",
      addTransaction,
      deleteTransaction,
      deleteInstallmentGroup,
      restoreTransactions,
      updateTransactions,
      setPaid,
      addGoal,
      depositToGoal,
      deleteGoal,
      importData,
      loadSampleData,
      clearAll,
      refresh,
    }),
    [
      data,
      ready,
      cloudEnabled,
      addTransaction,
      deleteTransaction,
      deleteInstallmentGroup,
      restoreTransactions,
      updateTransactions,
      setPaid,
      addGoal,
      depositToGoal,
      deleteGoal,
      importData,
      loadSampleData,
      clearAll,
      refresh,
    ]
  )

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}

export function useFinance() {
  const ctx = useContext(FinanceContext)
  if (!ctx) throw new Error("useFinance deve ser usado dentro de <FinanceProvider>")
  return ctx
}
