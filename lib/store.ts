import type { Transaction, Goal, Insight } from "./types"

// Mock data inicial
export const mockTransactions: Transaction[] = [
  {
    id: "1",
    description: "Salario",
    amount: 5000,
    type: "income",
    category: "salario",
    date: "2026-03-01",
    createdAt: "2026-03-01T08:00:00",
  },
  {
    id: "2",
    description: "Supermercado",
    amount: 450,
    type: "expense",
    category: "alimentacao",
    date: "2026-03-05",
    createdAt: "2026-03-05T14:30:00",
  },
  {
    id: "3",
    description: "Uber",
    amount: 85,
    type: "expense",
    category: "transporte",
    date: "2026-03-08",
    createdAt: "2026-03-08T19:15:00",
  },
  {
    id: "4",
    description: "Academia",
    amount: 120,
    type: "expense",
    category: "saude",
    date: "2026-03-10",
    createdAt: "2026-03-10T07:00:00",
  },
  {
    id: "5",
    description: "Netflix",
    amount: 55,
    type: "expense",
    category: "lazer",
    date: "2026-03-12",
    createdAt: "2026-03-12T20:00:00",
  },
  {
    id: "6",
    description: "Aluguel",
    amount: 1500,
    type: "expense",
    category: "moradia",
    date: "2026-03-15",
    createdAt: "2026-03-15T09:00:00",
  },
  {
    id: "7",
    description: "Freelance",
    amount: 800,
    type: "income",
    category: "outros",
    date: "2026-03-18",
    createdAt: "2026-03-18T16:45:00",
  },
  {
    id: "8",
    description: "Curso Online",
    amount: 200,
    type: "expense",
    category: "educacao",
    date: "2026-03-20",
    createdAt: "2026-03-20T11:30:00",
  },
  {
    id: "9",
    description: "Restaurante",
    amount: 180,
    type: "expense",
    category: "alimentacao",
    date: "2026-03-22",
    createdAt: "2026-03-22T21:00:00",
  },
  {
    id: "10",
    description: "Gasolina",
    amount: 250,
    type: "expense",
    category: "transporte",
    date: "2026-03-25",
    createdAt: "2026-03-25T18:00:00",
  },
]

export const mockGoals: Goal[] = [
  {
    id: "1",
    name: "Reserva de Emergencia",
    targetAmount: 15000,
    currentAmount: 8500,
    deadline: "2026-12-31",
    createdAt: "2026-01-01T00:00:00",
  },
  {
    id: "2",
    name: "Viagem",
    targetAmount: 5000,
    currentAmount: 2200,
    deadline: "2026-07-15",
    createdAt: "2026-02-01T00:00:00",
  },
  {
    id: "3",
    name: "Notebook Novo",
    targetAmount: 4000,
    currentAmount: 1000,
    deadline: "2026-06-01",
    createdAt: "2026-03-01T00:00:00",
  },
]

export const mockInsights: Insight[] = [
  {
    id: "1",
    type: "warning",
    title: "Gastos com alimentacao acima da media",
    description:
      "Voce gastou 15% a mais com alimentacao este mes comparado com a media dos ultimos 3 meses.",
    createdAt: "2026-03-28T10:00:00",
  },
  {
    id: "2",
    type: "tip",
    title: "Oportunidade de economia",
    description:
      "Considere revisar suas assinaturas de streaming. Voce esta pagando por 3 servicos que podem ser redundantes.",
    createdAt: "2026-03-27T14:00:00",
  },
  {
    id: "3",
    type: "achievement",
    title: "Meta parcial atingida!",
    description:
      "Parabens! Voce atingiu 50% da sua meta de Reserva de Emergencia.",
    createdAt: "2026-03-20T09:00:00",
  },
]

// Funcoes utilitarias para calculos
export function calculateTotalIncome(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0)
}

export function calculateTotalExpenses(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0)
}

export function calculateBalance(transactions: Transaction[]): number {
  return calculateTotalIncome(transactions) - calculateTotalExpenses(transactions)
}

export function getExpensesByCategory(
  transactions: Transaction[]
): Record<string, number> {
  return transactions
    .filter((t) => t.type === "expense")
    .reduce(
      (acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount
        return acc
      },
      {} as Record<string, number>
    )
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
  })
}
