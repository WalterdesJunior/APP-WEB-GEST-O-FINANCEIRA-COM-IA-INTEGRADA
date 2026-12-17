"use client"

import { useState } from "react"
import Link from "next/link"
import { Loader2, MailCheck } from "lucide-react"
import { AuthCard, suggestEmailFix, translateAuthError } from "@/components/auth/auth-card"
import { LocalModeNotice } from "@/components/auth/local-mode-notice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { PASSWORD_HINT, PASSWORD_MIN_LENGTH, validatePassword } from "@/lib/password"

function SignUpForm() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const supabase = getSupabaseBrowserClient()
  if (!supabase) return <LocalModeNotice />

  if (sentTo) {
    return (
      <div className="space-y-3 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/15">
          <MailCheck className="h-6 w-6 text-primary" />
        </div>
        <p className="text-sm text-muted-foreground">
          Enviamos um link de confirmacao para{" "}
          <strong className="text-foreground">{sentTo}</strong>. Abra o e-mail e toque no link
          para ativar sua conta.
        </p>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const fix = suggestEmailFix(email)
    if (fix) return setError(`Você quis dizer ${fix}? Corrija o e-mail e tente novamente.`)
    const passwordError = validatePassword(password)
    if (passwordError) return setError(passwordError)
    if (password !== confirm) return setError("As senhas não conferem.")

    setLoading(true)
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: name.trim() },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })
    setLoading(false)

    if (error) return setError(translateAuthError(error.message))
    // Supabase devolve usuario sem identidades quando o e-mail ja existe
    if (data.user && data.user.identities?.length === 0) {
      return setError("Já existe uma conta com este e-mail.")
    }
    if (data.session) {
      // confirmacao de e-mail desativada: ja entra direto
      window.location.href = "/"
      return
    }
    setSentTo(email.trim())
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nome</Label>
        <Input
          id="name"
          autoComplete="name"
          placeholder="Seu nome"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">E-mail</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="voce@exemplo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Senha</Label>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          minLength={PASSWORD_MIN_LENGTH}
          aria-describedby="password-hint"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <p id="password-hint" className="text-xs text-muted-foreground">
          {PASSWORD_HINT}
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirm">Confirmar senha</Label>
        <Input
          id="confirm"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
        />
      </div>
      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
          {suggestEmailFix(email) && (
            <button
              type="button"
              className="mt-2 block font-medium text-primary underline"
              onClick={() => {
                setEmail(suggestEmailFix(email) ?? email)
                setError(null)
              }}
            >
              Usar {suggestEmailFix(email)}
            </button>
          )}
        </p>
      )}
      <Button type="submit" className="h-11 w-full rounded-xl text-[15px]" disabled={loading}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Criar conta
      </Button>
    </form>
  )
}

export default function CadastroPage() {
  return (
    <AuthCard
      title="Criar conta"
      description="Seus dados ficam salvos com seguranca e sincronizados entre PC e celular."
      footer={
        <>
          Já tem conta?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Entrar
          </Link>
        </>
      }
    >
      <SignUpForm />
    </AuthCard>
  )
}
