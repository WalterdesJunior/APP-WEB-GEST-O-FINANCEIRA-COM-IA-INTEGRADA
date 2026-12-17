import Link from "next/link"
import { ArrowRight, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

/** Card do painel (fundo escuro, borda sutil, cantos arredondados). */
export function DashCard({
  className,
  children,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#0d1517] to-[#0a1012] shadow-[0_1px_0_0_rgba(255,255,255,0.03)_inset,0_16px_40px_-20px_rgba(0,0,0,0.8)]",
        className
      )}
      {...props}
    >
      {children}
    </section>
  )
}

interface DashCardHeaderProps {
  icon: LucideIcon
  title: string
  iconClassName?: string
  href?: string
  linkLabel?: string
  /** Conteudo extra a direita (ex.: legenda do grafico) */
  right?: React.ReactNode
  className?: string
}

export function DashCardHeader({
  icon: Icon,
  title,
  iconClassName,
  href,
  linkLabel = "Ver todos",
  right,
  className,
}: DashCardHeaderProps) {
  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      <h2 className="flex min-w-0 items-center gap-3 text-[17px] font-semibold text-white">
        <Icon className={cn("h-6 w-6 shrink-0 text-primary", iconClassName)} strokeWidth={2} />
        <span className="leading-tight">{title}</span>
      </h2>
      {right}
      {href && (
        <Link
          href={href}
          className="flex shrink-0 items-center gap-1.5 rounded-md text-[15px] font-medium text-[#2cc4b5] transition-colors hover:text-[#5ee0d2]"
        >
          {linkLabel}
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  )
}

/** Botao principal (verde-azulado com brilho), igual ao "Recebi". */
export const PRIMARY_BUTTON =
  "h-12 gap-2.5 rounded-xl bg-gradient-to-b from-[#2bbfb1] to-[#1f9f94] px-5 text-[15px] font-semibold text-[#03211e] shadow-[0_8px_24px_-10px_rgba(44,196,181,0.7)] hover:from-[#33cbbc] hover:to-[#22aa9e]"

/** Botao secundario (contorno verde-azulado), igual ao "Gastei". */
export const OUTLINE_BUTTON =
  "h-11 gap-2 rounded-xl border-[#2bbfb1]/60 bg-[#0a1416] font-semibold text-white hover:border-[#2bbfb1] hover:bg-[#0f2224] hover:text-white dark:border-[#2bbfb1]/60 dark:bg-[#0a1416] dark:hover:bg-[#0f2224]"
