"use client"

import { toast } from "sonner"
import type { Transaction } from "@/lib/types"
import { useFinance } from "@/lib/finance-context"
import { isPaid } from "./transaction-list"

/** Excluir (com "Desfazer") e marcar/desmarcar como pago, iguais em todas as telas. */
export function useTransactionActions() {
  const { transactions, deleteTransaction, deleteInstallmentGroup, restoreTransactions, setPaid } =
    useFinance()

  const undoToast = (title: string, description: string, removed: Transaction[]) => {
    toast(title, {
      description,
      action: { label: "Desfazer", onClick: () => restoreTransactions(removed) },
    })
  }

  const handleDelete = (t: Transaction) => {
    deleteTransaction(t.id)
    undoToast("Lançamento excluído", t.description, [t])
  }

  const handleDeleteGroup = (t: Transaction) => {
    if (!t.installmentGroup) return handleDelete(t)
    const removed = transactions.filter((x) => x.installmentGroup === t.installmentGroup)
    deleteInstallmentGroup(t.installmentGroup)
    undoToast(`${removed.length} lançamentos excluídos`, t.description, removed)
  }

  const handleTogglePaid = (t: Transaction) => {
    const nowPaid = !isPaid(t)
    setPaid(t.id, nowPaid)
    toast.success(
      nowPaid
        ? t.type === "income"
          ? `${t.description}: entrou na carteira`
          : `${t.description}: pago, saiu da carteira`
        : `${t.description}: desmarcado`,
      { action: { label: "Desfazer", onClick: () => setPaid(t.id, !nowPaid) } }
    )
  }

  return { handleDelete, handleDeleteGroup, handleTogglePaid }
}
