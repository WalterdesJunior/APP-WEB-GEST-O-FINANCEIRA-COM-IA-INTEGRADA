"use client"

import { useRef, useState } from "react"
import {
  KeyRound,
  Cloud,
  Download,
  HardDrive,
  Loader2,
  LogOut,
  Smartphone,
  Trash2,
  Upload,
  Database,
} from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/layout/page-header"
import { useInstallPrompt } from "@/components/pwa/use-install-prompt"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useAuth } from "@/lib/auth-context"
import { isValidFinanceData, useFinance } from "@/lib/finance-context"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { todayISO } from "@/lib/store"
import { PASSWORD_HINT, PASSWORD_MIN_LENGTH, validatePassword } from "@/lib/password"
import { translateAuthError } from "@/components/auth/auth-card"

function AccountCard() {
  const { enabled, user, displayName, signOut } = useAuth()
  const [name, setName] = useState(displayName)
  const [saving, setSaving] = useState(false)

  if (!enabled) {
    return (
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <HardDrive className="h-4 w-4 text-warning" />
            Modo local (sem conta)
          </CardTitle>
          <CardDescription>
            O banco de dados ainda nao foi configurado. Seus dados estao salvos apenas neste
            navegador e nao aparecem em outros aparelhos. Para ativar cadastro de usuarios e
            sincronizacao entre PC e celular, configure o Supabase conforme o README do projeto.
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = getSupabaseBrowserClient()
    if (!supabase || !user) return
    setSaving(true)
    const { error } = await supabase.auth.updateUser({ data: { full_name: name.trim() } })
    if (!error) {
      await supabase.from("profiles").update({ full_name: name.trim() }).eq("id", user.id)
    }
    setSaving(false)
    if (error) toast.error("Nao foi possivel salvar", { description: error.message })
    else toast.success("Nome atualizado")
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Cloud className="h-4 w-4 text-primary" />
          Minha conta
        </CardTitle>
        <CardDescription>
          Seus dados ficam salvos na nuvem e sincronizados em todos os aparelhos em que voce
          entrar com esta conta.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" value={user?.email ?? ""} disabled />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <div className="flex gap-2">
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
              <Button type="submit" disabled={saving || !name.trim() || name === displayName}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Salvar
              </Button>
            </div>
          </div>
        </form>
        <Button variant="outline" className="w-full gap-2 sm:w-auto" onClick={() => void signOut()}>
          <LogOut className="h-4 w-4" />
          Sair da conta
        </Button>
      </CardContent>
    </Card>
  )
}

function PasswordCard() {
  const { enabled, user } = useAuth()
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!enabled || !user) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const passwordError = validatePassword(password)
    if (passwordError) return setError(passwordError)
    if (password !== confirm) return setError("As senhas nao conferem.")
    const supabase = getSupabaseBrowserClient()
    if (!supabase) return
    setSaving(true)
    const { error } = await supabase.auth.updateUser({ password })
    setSaving(false)
    if (error) return setError(translateAuthError(error.message))
    setPassword("")
    setConfirm("")
    toast.success("Senha alterada")
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <KeyRound className="h-4 w-4 text-primary" />
          Alterar senha
        </CardTitle>
        <CardDescription>{PASSWORD_HINT}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="new-password">Nova senha</Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                minLength={PASSWORD_MIN_LENGTH}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirmar nova senha</Label>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />
            </div>
          </div>
          {error && (
            <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full sm:w-auto" disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Salvar nova senha
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

function InstallCard() {
  const { canInstall, installed, isIOS, install } = useInstallPrompt()

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Smartphone className="h-4 w-4 text-primary" />
          Instalar no celular ou PC
        </CardTitle>
        <CardDescription>
          Instale o FinControl para abrir direto da tela inicial, em tela cheia, como um app.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-muted-foreground">
        {installed ? (
          <p className="text-primary">O app ja esta instalado neste aparelho.</p>
        ) : canInstall ? (
          <Button onClick={() => void install()} className="w-full gap-2 sm:w-auto">
            <Download className="h-4 w-4" />
            Instalar app
          </Button>
        ) : isIOS ? (
          <p>
            No iPhone/iPad: abra no <strong className="text-foreground">Safari</strong>, toque em{" "}
            <strong className="text-foreground">Compartilhar</strong> e depois em{" "}
            <strong className="text-foreground">Adicionar a Tela de Inicio</strong>.
          </p>
        ) : (
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong className="text-foreground">Android (Chrome):</strong> menu ⋮ &gt;{" "}
              <em>Instalar app</em> ou <em>Adicionar a tela inicial</em>.
            </li>
            <li>
              <strong className="text-foreground">PC (Chrome/Edge):</strong> clique no icone de
              instalar na barra de endereco.
            </li>
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

function DataCard() {
  const { transactions, goals, mode, importData, loadSampleData, clearAll } = useFinance()
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  const run = async (fn: () => Promise<void>, success: string) => {
    setBusy(true)
    try {
      await fn()
      toast.success(success)
    } catch {
      // erro ja informado pela camada de dados
    } finally {
      setBusy(false)
    }
  }

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ transactions, goals }, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `fincontrol-backup-${todayISO()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text())
      if (!isValidFinanceData(parsed)) throw new Error("formato")
      if (
        !window.confirm(
          `Importar ${parsed.transactions.length} transacoes e ${parsed.goals.length} metas? Os dados atuais serao substituidos.`
        )
      )
        return
      await run(() => importData(parsed), "Backup importado")
    } catch {
      toast.error("Arquivo invalido", { description: "Selecione um backup do FinControl (.json)." })
    } finally {
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Database className="h-4 w-4 text-primary" />
          Meus dados
        </CardTitle>
        <CardDescription>
          {transactions.length} transacoes e {goals.length} metas{" "}
          {mode === "cloud" ? "salvas na sua conta." : "salvas neste navegador."}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2 sm:grid-cols-2">
        <Button variant="outline" className="gap-2" onClick={handleExport} disabled={busy}>
          <Download className="h-4 w-4" />
          Exportar backup
        </Button>
        <Button
          variant="outline"
          className="gap-2"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
        >
          <Upload className="h-4 w-4" />
          Importar backup
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void handleImport(f)
          }}
        />
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" disabled={busy}>
              Carregar dados de exemplo
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Carregar dados de exemplo?</AlertDialogTitle>
              <AlertDialogDescription>
                Seus dados atuais serao substituidos por transacoes e metas de exemplo.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={() => void run(loadSampleData, "Dados de exemplo carregados")}>
                Carregar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="outline"
              className="gap-2 text-destructive hover:text-destructive"
              disabled={busy}
            >
              <Trash2 className="h-4 w-4" />
              Apagar todos os dados
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Apagar todos os dados?</AlertDialogTitle>
              <AlertDialogDescription>
                Todas as transacoes e metas serao excluidas
                {mode === "cloud" ? " da sua conta, em todos os aparelhos" : ""}. Esta acao nao
                pode ser desfeita. Faca um backup antes, se quiser.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-white hover:bg-destructive/90"
                onClick={() => void run(clearAll, "Dados apagados")}
              >
                Apagar tudo
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  )
}

export default function ConfiguracoesPage() {
  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6 lg:p-8">
      <PageHeader title="Configuracoes" description="Conta, dados e instalacao do app" />
      <div className="space-y-4 md:space-y-6">
        <AccountCard />
        <PasswordCard />
        <DataCard />
        <InstallCard />
      </div>
    </div>
  )
}
