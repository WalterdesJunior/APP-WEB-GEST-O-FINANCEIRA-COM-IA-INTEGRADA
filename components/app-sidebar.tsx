"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronRight, Settings, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { isActivePath, navigation } from "@/components/layout/navigation"
import { UserMenu } from "@/components/layout/user-menu"
import { Logo, Waves } from "@/components/layout/waves"
import { useAuth } from "@/lib/auth-context"

const itemClass = (active: boolean) =>
  cn(
    "relative flex items-center gap-3.5 rounded-xl px-4 py-3 text-[15px] font-medium transition-colors",
    active
      ? "bg-gradient-to-r from-[#103534] to-[#0c2223] text-sidebar-primary before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-sidebar-primary"
      : "text-[#c9d3d4] hover:bg-white/[0.04] hover:text-white"
  )

/** Barra lateral exibida em telas medias e grandes (tablet/PC). */
export function AppSidebar({ className }: { className?: string }) {
  const pathname = usePathname()
  const { enabled, user } = useAuth()

  return (
    <aside
      className={cn(
        "relative h-dvh w-[272px] shrink-0 flex-col overflow-hidden border-r border-sidebar-border bg-sidebar",
        className
      )}
    >
      <Waves id="side" className="inset-x-0 bottom-0 h-[min(72%,640px)] w-full" />

      <Link href="/" className="relative flex items-center gap-3 px-6 pb-8 pt-7">
        <Logo className="h-12 w-12" />
        <div>
          <p className="text-xl font-bold leading-tight tracking-tight text-white">FinControl</p>
          <p className="text-[13px] text-[#a9b4b6]">Controle Financeiro</p>
        </div>
      </Link>

      <nav className="relative flex-1 px-4" aria-label="Navegação principal">
        <ul className="flex flex-col gap-1.5">
          {navigation.map((item) => {
            const isActive = isActivePath(pathname, item.href)
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={itemClass(isActive)}
                >
                  <item.icon className="h-[22px] w-[22px]" strokeWidth={1.8} />
                  {item.name}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="relative mx-4 border-t border-white/[0.08] pb-6 pt-4">
        <Link
          href="/configuracoes"
          aria-current={pathname === "/configuracoes" ? "page" : undefined}
          className={itemClass(pathname === "/configuracoes")}
        >
          <Settings className="h-[22px] w-[22px]" strokeWidth={1.8} />
          Configurações
        </Link>
        <div className="mt-4">
          {enabled && user ? (
            <UserMenu variant="sidebar" />
          ) : (
            <Link
              href="/configuracoes"
              className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#0d1416]/90 px-4 py-3.5 transition-colors hover:bg-[#121b1d]"
            >
              <Users className="h-6 w-6 text-sidebar-primary" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-white">Família em foco</span>
                <span className="block text-xs text-[#a9b4b6]">Controle compartilhado</span>
              </span>
              <ChevronRight className="h-4 w-4 text-[#a9b4b6]" />
            </Link>
          )}
        </div>
      </div>
    </aside>
  )
}
