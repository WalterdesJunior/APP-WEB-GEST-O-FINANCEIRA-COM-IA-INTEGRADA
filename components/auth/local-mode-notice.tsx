import Link from "next/link"

/** Exibido nas telas de login quando o Supabase ainda nao foi configurado. */
export function LocalModeNotice() {
  return (
    <div className="space-y-3 text-sm text-muted-foreground">
      <p>
        O banco de dados ainda não foi configurado, por isso o cadastro de usuários está
        desativado. O app está funcionando em <strong className="text-foreground">modo local</strong>{" "}
        (dados salvos apenas neste navegador).
      </p>
      <p>
        Para ativar contas de usuário e sincronizar PC e celular, siga o passo a passo do arquivo{" "}
        <code className="rounded bg-secondary px-1 py-0.5 text-foreground">README.md</code>.
      </p>
      <Link href="/" className="inline-block font-medium text-primary hover:underline">
        Continuar em modo local
      </Link>
    </div>
  )
}
