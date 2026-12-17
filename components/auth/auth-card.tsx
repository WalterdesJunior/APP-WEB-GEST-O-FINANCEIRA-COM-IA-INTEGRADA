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
  if (m.includes("signups not allowed") || m.includes("signup is disabled") || m.includes("signups are disabled"))
    return "Novos cadastros estao fechados. Peca acesso ao administrador do app."
  if (m.includes("user already registered")) return "Ja existe uma conta com este e-mail."
  if (m.includes("password should be at least") || m.includes("weak password") || m.includes("password should contain"))
    return "Senha fraca. Use no minimo 8 caracteres, com letras e numeros."
  if (m.includes("pwned") || m.includes("leaked") || m.includes("known to be weak"))
    return "Esta senha apareceu em vazamentos de dados. Escolha outra."
  if (m.includes("rate limit") || m.includes("too many")) return "Muitas tentativas. Aguarde alguns minutos e tente novamente."
  if (
    m.includes("unable to validate email") ||
    m.includes("invalid email") ||
    (m.includes("email address") && m.includes("invalid"))
  )
    return "E-mail invalido. Confira se foi digitado corretamente."
  if (m.includes("same password") || m.includes("different from the old")) return "A nova senha deve ser diferente da anterior."
  if (m.includes("failed to fetch") || m.includes("network")) return "Sem conexao com o servidor. Verifique sua internet."
  return message
}

/** Correcoes de erros comuns de digitacao no dominio do e-mail. */
const DOMAIN_FIXES: Record<string, string> = {
  "gmail.comm": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.cm": "gmail.com",
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gamil.com": "gmail.com",
  "hotmail.comm": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "hotmal.com": "hotmail.com",
  "hotmail.co": "hotmail.com",
  "outlook.comm": "outlook.com",
  "outlook.con": "outlook.com",
  "yahoo.comm": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "icloud.comm": "icloud.com",
  "icloud.con": "icloud.com",
}

/** Retorna o e-mail corrigido se o dominio parecer digitado errado; senao, null. */
export function suggestEmailFix(email: string): string | null {
  const [user, domain] = email.trim().toLowerCase().split("@")
  if (!user || !domain) return null
  const fixed = DOMAIN_FIXES[domain]
  return fixed ? `${user}@${fixed}` : null
}
