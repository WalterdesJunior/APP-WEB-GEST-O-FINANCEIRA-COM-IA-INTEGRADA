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
import { mockGoals, mockTransactions } from "./store"
import { useAuth } from "./auth-context"
import { getSupabaseBrowserClient } from "./supabase/client"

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

export type NewTransaction = Omit<Transaction, "id" | "createdAt">
export type NewGoal = Omit<Goal, "id" | "createdAt">

interface FinanceContextValue extends FinanceData {
  /** true depois que os dados foram carregados */
  ready: boolean
  /** "cloud" = banco de dados (Supabase); "local" = apenas neste navegador */
  mode: "cloud" | "local"
  addTransaction: (data: NewTransaction) => Promise<void>
  deleteTransaction: (id: string) => Promise<void>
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
})

const toTransactionRow = (t: Transaction) => ({
  id: t.id,
  description: t.description,
  amount: t.amount,
  type: t.type,
  category: t.category,
  date: t.date,
  created_at: t.createdAt,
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
      .select("id, description, amount, type, category, date, created_at")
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
      .insert(data.transactions.map((t) => ({ ...toTransactionRow(t), user_id: userId })))
    if (error) throw error
  }
  if (data.goals.length > 0) {
    const { error } = await supabase
      .from("goals")
      .insert(data.goals.map((g) => ({ ...toGoalRow(g), user_id: userId })))
    if (error) throw error
  }
}

function reportError(error: unknown) {
  console.error(error)
  const message = error instanceof Error ? error.message : "Tente novamente."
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
    async (t: NewTransaction) => {
      const before = dataRef.current
      const tx: Transaction = { ...t, id: newId(), createdAt: new Date().toISOString() }
      setData((d) => ({ ...d, transactions: [tx, ...d.transactions] }))
      await runCloud((s) => s.from("transactions").insert(toTransactionRow(tx)), before)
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
