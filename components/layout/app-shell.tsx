"use client"

import { usePathname } from "next/navigation"
import { Loader2 } from "lucide-react"
import { AppSidebar } from "@/components/app-sidebar"
import { useFinance } from "@/lib/finance-context"
import { MobileHeader } from "./mobile-header"
import { MobileNav } from "./mobile-nav"

const BARE_PATHS = ["/login", "/cadastro", "/recuperar-senha", "/auth"]

/**
 * Estrutura comum a todas as paginas:
 * - PC/tablet (>= 768px): barra lateral fixa a esquerda
 * - Celular: cabecalho no topo + barra de navegacao inferior
 * Telas de login/cadastro sao exibidas sem menu.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { ready } = useFinance()

  if (BARE_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return <>{children}</>
  }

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
