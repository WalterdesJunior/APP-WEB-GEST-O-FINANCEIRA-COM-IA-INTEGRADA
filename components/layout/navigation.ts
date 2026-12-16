import {
  ArrowLeftRight,
  LayoutDashboard,
  Lightbulb,
  MessageSquare,
  Target,
} from "lucide-react"

export const navigation = [
  { name: "Dashboard", short: "Inicio", href: "/", icon: LayoutDashboard },
  { name: "Transacoes", short: "Transacoes", href: "/transacoes", icon: ArrowLeftRight },
  { name: "Metas", short: "Metas", href: "/metas", icon: Target },
  { name: "Chat IA", short: "Chat IA", href: "/chat", icon: MessageSquare },
  { name: "Insights", short: "Insights", href: "/insights", icon: Lightbulb },
]

export function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href)
}
