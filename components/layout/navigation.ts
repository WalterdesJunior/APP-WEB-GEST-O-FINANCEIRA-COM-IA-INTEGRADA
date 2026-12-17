import {
  CalendarCheck,
  House,
  Lightbulb,
  MessageSquare,
  Target,
} from "lucide-react"

export const navigation = [
  { name: "Dashboard", short: "Início", href: "/", icon: House },
  { name: "Controle do mês", short: "Mês", href: "/transacoes", icon: CalendarCheck },
  { name: "Metas", short: "Metas", href: "/metas", icon: Target },
  { name: "Chat IA", short: "Chat IA", href: "/chat", icon: MessageSquare },
  { name: "Insights", short: "Insights", href: "/insights", icon: Lightbulb },
]

export function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href)
}
