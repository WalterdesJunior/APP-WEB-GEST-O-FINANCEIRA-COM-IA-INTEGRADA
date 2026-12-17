"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { AuthCard, translateAuthError } from "@/components/auth/auth-card"
import { LocalModeNotice } from "@/components/auth/local-mode-notice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { PASSWORD_HINT, PASSWORD_MIN_LENGTH, validatePassword } from "@/lib/password"

function NewPasswordForm() {
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const supabase = getSupabaseBrowserClient()
  if (!supabase) return <LocalModeNotice />

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const passwordError = validatePassword(password)
    if (passwordError) return setError(passwordError)
    if (password !== confirm) return setError("As senhas nao conferem.")
    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)
    if (error) return setError(translateAuthError(error.message))
    window.location.href = "/"
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="password">Nova senha</Label>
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
        <Label htmlFor="confirm">Confirmar nova senha</Label>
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
        </p>
      )}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Salvar nova senha
      </Button>
    </form>
  )
}

export default function NovaSenhaPage() {
  return (
    <AuthCard title="Criar nova senha">
      <NewPasswordForm />
    </AuthCard>
  )
}
