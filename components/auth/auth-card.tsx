import Link from "next/link"
import { Logo, Waves } from "@/components/layout/waves"

interface AuthCardProps {
  title: string
  description?: string
  children: React.ReactNode
  footer?: React.ReactNode
}

export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-background px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]">
      <Waves id="auth" className="inset-x-0 bottom-0 h-[70%] w-full opacity-70" />
      <div className="relative w-full max-w-sm">
        <Link href="/" className="mb-8 flex items-center justify-center gap-3">
          <Logo className="h-12 w-12" />
          <div>
            <p className="text-xl font-bold tracking-tight text-white">FinControl</p>
            <p className="text-[13px] text-[#a9b4b6]">Controle Financeiro</p>
          </div>
        </Link>

        <div className="rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#0d1517] to-[#0a1012] p-6 shadow-[0_16px_40px_-20px_rgba(0,0,0,0.8)] sm:p-7">
          <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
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
  if (m.includes("user already registered")) return "Já existe uma conta com este e-mail."
  if (m.includes("password should be at least") || m.includes("weak password") || m.includes("password should contain"))
    return "Senha fraca. Use no mínimo 8 caracteres, com letras e números."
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
