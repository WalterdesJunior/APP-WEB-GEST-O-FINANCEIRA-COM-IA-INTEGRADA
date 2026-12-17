"use client"

import Link from "next/link"
import { ChevronRight, LogOut, Settings, User, Users } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/lib/auth-context"
import { cn } from "@/lib/utils"

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?"
}

/** Avatar com menu do usuario (perfil, configuracoes, sair). */
export function UserMenu({ variant }: { variant: "sidebar" | "header" }) {
  const { enabled, user, displayName, signOut } = useAuth()
  if (!enabled || !user) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "flex items-center gap-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
          variant === "sidebar"
            ? "w-full rounded-xl border border-white/[0.07] bg-[#0d1416]/90 px-4 py-3.5 hover:bg-[#121b1d]"
            : "h-10 w-10 justify-center rounded-lg"
        )}
      >
        {variant === "sidebar" ? (
          <>
            <Users className="h-6 w-6 shrink-0 text-sidebar-primary" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-white">{displayName}</span>
              <span className="block truncate text-xs text-[#a9b4b6]">Família em foco</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#a9b4b6]" />
          </>
        ) : (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
            {initials(displayName)}
          </span>
        )}
        <span className="sr-only">Menu da conta</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={variant === "sidebar" ? "start" : "end"} className="w-56">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate text-sm font-medium">{displayName}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/configuracoes">
            <User className="h-4 w-4" />
            Minha conta
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/configuracoes">
            <Settings className="h-4 w-4" />
            Configuracoes
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => void signOut()}>
          <LogOut className="h-4 w-4" />
          Sair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
