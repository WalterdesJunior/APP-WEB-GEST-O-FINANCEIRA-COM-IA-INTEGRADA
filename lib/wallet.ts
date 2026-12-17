import type { Transaction } from "./types"
import { monthOf } from "./month"

const signed = (t: Transaction) => (t.type === "income" ? t.amount : -t.amount)
const sum = (list: Transaction[]) => list.reduce((s, t) => s + signed(t), 0)
const isPaid = (t: Transaction) => t.paid !== false

export interface WalletSummary {
  /** O que ja estava na carteira no inicio do mes (so o que foi marcado nos meses anteriores) */
  carried: number
  /** Entradas do mes ja marcadas */
  receivedIn: number
  /** Saidas do mes ja marcadas */
  paidOut: number
  /** Na carteira agora: carried + receivedIn - paidOut */
  wallet: number
  /** Entradas do mes ainda nao marcadas */
  pendingIn: number
  /** Saidas do mes ainda nao marcadas */
  pendingOut: number
  /** Se tudo do mes for marcado: wallet + pendingIn - pendingOut */
  forecast: number
  /** Lancamentos do mes ainda nao marcados (o checklist) */
  pending: Transaction[]
}

/**
 * Carteira do mes: so conta o que foi marcado como pago/recebido.
 * O que fica desmarcado (data futura, conta a pagar) aparece no checklist e
 * entra na previsao, mas nao na carteira.
 */
export function walletFor(transactions: Transaction[], month: string): WalletSummary {
  const before = transactions.filter((t) => monthOf(t.date) < month && isPaid(t))
  const monthTx = transactions.filter((t) => monthOf(t.date) === month)
  const done = monthTx.filter(isPaid)
  const pending = monthTx.filter((t) => !isPaid(t))

  const carried = sum(before)
  const receivedIn = done.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0)
  const paidOut = done.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0)
  const pendingIn = pending.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0)
  const pendingOut = pending.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0)
  const wallet = carried + receivedIn - paidOut

  return {
    carried,
    receivedIn,
    paidOut,
    wallet,
    pendingIn,
    pendingOut,
    forecast: wallet + pendingIn - pendingOut,
    pending: pending.sort((a, b) => a.date.localeCompare(b.date)),
  }
}
