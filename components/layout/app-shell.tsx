"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { AppSidebar } from "@/components/app-sidebar"
import { useAuth } from "@/lib/auth-context"
import { useFinance } from "@/lib/finance-context"
import { MobileHeader } from "./mobile-header"
import { MobileNav } from "./mobile-nav"

/** Paginas abertas a quem nao esta logado (exibidas sem menu). */
const PUBLIC_PATHS = ["/login", "/cadastro", "/recuperar-senha", "/auth"]
/** Paginas que quem ja esta logado nao precisa ver. */
const GUEST_ONLY = ["/login", "/cadastro"]

const matches = (pathname: string, paths: string[]) =>
  paths.some((p) => pathname === p || pathname.startsWith(`${p}/`))

function FullScreenLoader() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background text-muted-foreground">
      <Loader2 className="h-6 w-6 animate-spin" />
      <span className="sr-only">Carregando...</span>
    </div>
  )
}

/**
 * Estrutura comum a todas as paginas:
 * - PC/tablet (>= 768px): barra lateral fixa a esquerda
 * - Celular: cabecalho no topo + barra de navegacao inferior
 *
 * Tambem leva para /login quem nao esta logado (quando o banco esta configurado).
 * A protecao real dos dados e feita pelo banco (Row Level Security).
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { enabled, user, loading } = useAuth()
  const { ready } = useFinance()

  const isPublic = matches(pathname, PUBLIC_PATHS)
  const mustLogin = enabled && !loading && !user && !isPublic
  const mustLeave = enabled && !loading && !!user && matches(pathname, GUEST_ONLY)

  useEffect(() => {
    if (mustLogin) {
      const next = pathname !== "/" ? `?next=${encodeURIComponent(pathname)}` : ""
      router.replace(`/login${next}`)
    } else if (mustLeave) {
      router.replace("/")
    }
  }, [mustLogin, mustLeave, pathname, router])

  if (isPublic) {
    return mustLeave || (enabled && loading && matches(pathname, GUEST_ONLY)) ? (
      <FullScreenLoader />
    ) : (
      <>{children}</>
    )
  }

  if (enabled && (loading || !user)) return <FullScreenLoader />

  return (
    <div className="flex min-h-dvh bg-background">
      <AppSidebar className="sticky top-0 hidden md:flex" />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader className="md:hidden" />
        <main className="flex-1 pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
          {ready ? (
            children
          ) : (
            <div className="flex h-[60dvh] items-center justify-center text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="sr-only">Carregando seus dados...</span>
            </div>
          )}
        </main>
      </div>
      <MobileNav className="md:hidden" />
    </div>
  )
}
