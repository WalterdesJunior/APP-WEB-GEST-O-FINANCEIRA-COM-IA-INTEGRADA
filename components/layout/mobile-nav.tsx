"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { isActivePath, navigation } from "./navigation"

/** Barra de navegacao inferior, no estilo de aplicativo, exibida apenas no celular. */
export function MobileNav({ className }: { className?: string }) {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Navegacao principal"
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur supports-[backdrop-filter]:bg-background/80",
        className
      )}
    >
      <ul className="grid h-16 grid-cols-5">
        {navigation.map((item) => {
          const isActive = isActivePath(pathname, item.href)
          return (
            <li key={item.name}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground active:text-foreground"
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                    isActive && "bg-primary/15"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                </span>
                {item.short}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
