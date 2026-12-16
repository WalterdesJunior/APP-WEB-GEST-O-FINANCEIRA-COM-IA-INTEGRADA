"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Settings, Wallet } from "lucide-react"
import { cn } from "@/lib/utils"
import { isActivePath, navigation } from "@/components/layout/navigation"
import { UserMenu } from "@/components/layout/user-menu"

/** Barra lateral exibida em telas medias e grandes (tablet/PC). */
export function AppSidebar({ className }: { className?: string }) {
  const pathname = usePathname()

  return (
    <aside
      className={cn(
        "h-dvh w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar",
        className
      )}
    >
      <Link href="/" className="flex items-center gap-3 px-6 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
          <Wallet className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <p className="text-lg font-semibold text-sidebar-foreground">FinControl</p>
          <p className="text-xs text-muted-foreground">Controle Financeiro</p>
        </div>
      </Link>

      <nav className="flex-1 px-3 py-4" aria-label="Navegacao principal">
        <ul className="flex flex-col gap-1">
          {navigation.map((item) => {
            const isActive = isActivePath(pathname, item.href)
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-primary"
                      : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="space-y-1 border-t border-sidebar-border p-4">
        <UserMenu variant="sidebar" />
        <Link
          href="/configuracoes"
          aria-current={pathname === "/configuracoes" ? "page" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
            pathname === "/configuracoes"
              ? "bg-sidebar-accent text-sidebar-primary"
              : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
          )}
        >
          <Settings className="h-5 w-5" />
          Configuracoes
        </Link>
      </div>
    </aside>
  )
}
