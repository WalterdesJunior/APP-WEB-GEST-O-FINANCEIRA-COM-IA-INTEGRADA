import Link from "next/link"
import { Wallet } from "lucide-react"

interface AuthCardProps {
  title: string
  description?: string
  children: React.ReactNode
  footer?: React.ReactNode
}

export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex items-center justify-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary">
            <Wallet className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <p className="text-lg font-semibold text-foreground">FinControl</p>
            <p className="text-xs text-muted-foreground">Controle Financeiro Inteligente</p>
          </div>
        </Link>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-lg">
          <h1 className="text-xl font-semibold text-foreground">{title}</h1>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
          <div className="mt-6">{children}</div>
        </div>

        {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
      </div>
    </div>
  )
}

export function translateAuthError(message: string): string {
  const m = message.toLowerCase()
  if (m.includes("invalid login credentials")) return "E-mail ou senha incorretos."
  if (m.includes("email not confirmed")) return "Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada."
  if (m.includes("user already registered")) return "Ja existe uma conta com este e-mail."
  if (m.includes("password should be at least")) return "A senha deve ter pelo menos 6 caracteres."
  if (m.includes("rate limit") || m.includes("too many")) return "Muitas tentativas. Aguarde alguns minutos e tente novamente."
  if (m.includes("unable to validate email") || m.includes("invalid email")) return "E-mail invalido."
  if (m.includes("same password") || m.includes("different from the old")) return "A nova senha deve ser diferente da anterior."
  if (m.includes("failed to fetch") || m.includes("network")) return "Sem conexao com o servidor. Verifique sua internet."
  return message
}
