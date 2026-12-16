"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Settings, Wallet } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/lib/auth-context"
import { UserMenu } from "./user-menu"

/** Cabecalho fixo no topo, exibido apenas no celular. */
export function MobileHeader({ className }: { className?: string }) {
  const pathname = usePathname()
  const { user } = useAuth()

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-border bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur supports-[backdrop-filter]:bg-background/75",
        className
      )}
    >
      <div className="flex h-14 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Wallet className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-semibold text-foreground">FinControl</span>
        </Link>
        {user ? (
          <UserMenu variant="header" />
        ) : (
        <Link
          href="/configuracoes"
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-lg transition-colors",
            pathname === "/configuracoes"
              ? "bg-secondary text-primary"
              : "text-muted-foreground hover:bg-secondary hover:text-foreground"
          )}
        >
          <Settings className="h-5 w-5" />
          <span className="sr-only">Configuracoes</span>
        </Link>
        )}
      </div>
    </header>
  )
}
