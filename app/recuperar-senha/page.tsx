"use client"

import { useState } from "react"
import Link from "next/link"
import { Loader2 } from "lucide-react"
import { AuthCard, translateAuthError } from "@/components/auth/auth-card"
import { LocalModeNotice } from "@/components/auth/local-mode-notice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"

function RecoverForm() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  const supabase = getSupabaseBrowserClient()
  if (!supabase) return <LocalModeNotice />

  if (sent) {
    return (
      <p className="text-sm text-muted-foreground">
        Se existir uma conta com <strong className="text-foreground">{email}</strong>, você
        recebera um e-mail com o link para criar uma nova senha.
      </p>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/auth/nova-senha`,
    })
    setLoading(false)
    if (error) return setError(translateAuthError(error.message))
    setSent(true)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">E-mail</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" className="h-11 w-full rounded-xl text-[15px]" disabled={loading}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Enviar link
      </Button>
    </form>
  )
}

export default function RecuperarSenhaPage() {
  return (
    <AuthCard
      title="Recuperar senha"
      description="Informe seu e-mail para receber o link de redefinicao."
      footer={
        <Link href="/login" className="font-medium text-primary hover:underline">
          Voltar para o login
        </Link>
      }
    >
      <RecoverForm />
    </AuthCard>
  )
}
