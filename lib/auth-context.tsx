"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import type { User } from "@supabase/supabase-js"
import { getSupabaseBrowserClient } from "./supabase/client"
import { isSupabaseConfigured } from "./supabase/config"

interface AuthContextValue {
  /** false = modo local (sem Supabase configurado) */
  enabled: boolean
  user: User | null
  /** true enquanto a sessao ainda esta sendo verificada */
  loading: boolean
  displayName: string
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()
    if (!supabase) return

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null)
      setLoading(false)
    })

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient()
    if (!supabase) return
    await supabase.auth.signOut()
    window.location.href = "/login"
  }, [])

  const value = useMemo<AuthContextValue>(() => {
    const meta = (user?.user_metadata ?? {}) as { full_name?: string }
    return {
      enabled: isSupabaseConfigured,
      user,
      loading,
      displayName: meta.full_name || user?.email?.split("@")[0] || "",
      signOut,
    }
  }, [user, loading, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth deve ser usado dentro de <AuthProvider>")
  return ctx
}
